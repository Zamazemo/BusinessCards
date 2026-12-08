import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { ensureSampleData } from "@/lib/seed";
import type { Booking, Client } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSampleData();
  const bookings = await sql<Booking>(
    `select b.id, b.client_id, b.service, b.slot_at::text, b.status, b.reminded,
            b.created_at::text, c.name as client_name, c.phone as client_phone
     from bookings b
     join clients c on c.id = b.client_id
     order by b.slot_at asc`,
  );
  return NextResponse.json({ bookings });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: string;
    phone?: string;
    birthday?: string | null;
    service?: string;
    slotAt?: string;
  };

  const name = body.name?.trim() ?? "";
  const phone = body.phone?.trim().replace(/\s+/g, "") ?? "";
  const birthday = body.birthday?.trim() || null;
  const service = body.service?.trim() ?? "";
  const slotAt = body.slotAt?.trim() ?? "";

  if (!name || !phone || !service || !slotAt) {
    return NextResponse.json({ error: "أكمل بيانات الحجز" }, { status: 400 });
  }

  const slot = new Date(slotAt);
  if (Number.isNaN(slot.getTime())) {
    return NextResponse.json({ error: "ميعاد غير صالح" }, { status: 400 });
  }

  const conflict = await sql<{ id: string }>(
    `select id from bookings
     where slot_at = $1::timestamptz
       and status = 'confirmed'
     limit 1`,
    [slot.toISOString()],
  );
  if (conflict[0]) {
    return NextResponse.json({ error: "الميعاد ده محجوز بالفعل" }, { status: 409 });
  }

  let client = (
    await sql<Client>(
      `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text
       from clients where phone = $1`,
      [phone],
    )
  )[0];

  if (!client) {
    client = (
      await sql<Client>(
        `insert into clients (name, phone, birthday)
         values ($1, $2, $3::date)
         returning id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text`,
        [name, phone, birthday],
      )
    )[0];
  } else {
    client = (
      await sql<Client>(
        `update clients
         set name = $1,
             birthday = coalesce($2::date, birthday)
         where id = $3
         returning id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text`,
        [name, birthday, client.id],
      )
    )[0];
  }

  const booking = (
    await sql<Booking>(
      `insert into bookings (client_id, service, slot_at)
       values ($1, $2, $3::timestamptz)
       returning id, client_id, service, slot_at::text, status, reminded, created_at::text`,
      [client.id, service, slot.toISOString()],
    )
  )[0];

  const reminderAt = new Date(slot.getTime() - 24 * 60 * 60 * 1000);
  await sql(
    `insert into messages (client_id, kind, title, body, status, scheduled_for)
     values ($1, 'reminder', $2, $3, 'queued', $4::timestamptz)`,
    [
      client.id,
      "تذكير بميعاد الحلاقة",
      `موعد ${service} بكرة الساعة ${slot.toLocaleTimeString("ar-EG", {
        hour: "numeric",
        minute: "2-digit",
      })} — متنساش تيجي`,
      reminderAt.toISOString(),
    ],
  );

  return NextResponse.json({ booking, client }, { status: 201 });
}

export async function PATCH(request: Request) {
  const body = (await request.json()) as {
    id?: string;
    status?: Booking["status"];
    completeVisit?: boolean;
  };

  if (!body.id) {
    return NextResponse.json({ error: "معرّف الحجز مطلوب" }, { status: 400 });
  }

  if (body.completeVisit) {
    const booking = (
      await sql<Booking>(
        `update bookings
         set status = 'completed'
         where id = $1
         returning id, client_id, service, slot_at::text, status, reminded, created_at::text`,
        [body.id],
      )
    )[0];

    if (!booking) {
      return NextResponse.json({ error: "الحجز غير موجود" }, { status: 404 });
    }

    const client = (
      await sql<Client>(
        `update clients
         set loyalty_stamps = case
           when loyalty_stamps >= 9 then 0
           else loyalty_stamps + 1
         end
         where id = $1
         returning id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text`,
        [booking.client_id],
      )
    )[0];

    if (client.loyalty_stamps === 0) {
      await sql(
        `insert into messages (client_id, kind, title, body, status, sent_at)
         values ($1, 'loyalty', $2, $3, 'sent', now())`,
        [
          client.id,
          "حلاقة مجانية",
          `${client.name} وصل لـ 10 نقاط ولاء — يستحق حلاقة مجانية في الزيارة الجاية`,
        ],
      );
    }

    return NextResponse.json({ booking, client });
  }

  if (!body.status) {
    return NextResponse.json({ error: "الحالة مطلوبة" }, { status: 400 });
  }

  const booking = (
    await sql<Booking>(
      `update bookings
       set status = $1
       where id = $2
       returning id, client_id, service, slot_at::text, status, reminded, created_at::text`,
      [body.status, body.id],
    )
  )[0];

  if (!booking) {
    return NextResponse.json({ error: "الحجز غير موجود" }, { status: 404 });
  }

  return NextResponse.json({ booking });
}
