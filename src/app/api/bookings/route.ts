import { json, requireShop } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ensureSampleData } from "@/lib/seed";
import type { Booking, Client } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const shop = await requireShop(request);
  if (shop instanceof Response) return shop;

  await ensureSampleData(shop.shopId);
  const bookings = await sql<Booking>(
    `select b.id, b.client_id, b.service, b.slot_at::text, b.status, b.reminded,
            b.created_at::text, c.name as client_name, c.phone as client_phone
     from bookings b
     join clients c on c.id = b.client_id and c.owner_id = b.owner_id
     where b.owner_id = $1
     order by b.slot_at asc`,
    [shop.shopId],
  );
  return json({ bookings });
}

export async function POST(request: Request) {
  const shop = await requireShop(request, true);
  if (shop instanceof Response) return shop;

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
    return json({ error: "أكمل بيانات الحجز" }, { status: 400 });
  }

  const slot = new Date(slotAt);
  if (Number.isNaN(slot.getTime())) {
    return json({ error: "ميعاد غير صالح" }, { status: 400 });
  }

  const conflict = await sql<{ id: string }>(
    `select id from bookings
     where slot_at = $1::timestamptz
       and status = 'confirmed'
       and owner_id = $2
     limit 1`,
    [slot.toISOString(), shop.shopId],
  );
  if (conflict[0]) {
    return json({ error: "الميعاد ده محجوز بالفعل" }, { status: 409 });
  }

  let client = (
    await sql<Client>(
      `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text
       from clients where phone = $1 and owner_id = $2`,
      [phone, shop.shopId],
    )
  )[0];

  if (!client) {
    try {
      client = (
        await sql<Client>(
          `insert into clients (name, phone, birthday, owner_id)
           values ($1, $2, $3::date, $4)
           returning id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text`,
          [name, phone, birthday, shop.shopId],
        )
      )[0];
    } catch {
      return json({ error: "الرقم مستخدم بالفعل" }, { status: 409 });
    }
  } else {
    client = (
      await sql<Client>(
        `update clients
         set name = $1,
             birthday = coalesce($2::date, birthday)
         where id = $3 and owner_id = $4
         returning id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text`,
        [name, birthday, client.id, shop.shopId],
      )
    )[0];
  }

  const booking = (
    await sql<Booking>(
      `insert into bookings (client_id, service, slot_at, owner_id)
       values ($1, $2, $3::timestamptz, $4)
       returning id, client_id, service, slot_at::text, status, reminded, created_at::text`,
      [client.id, service, slot.toISOString(), shop.shopId],
    )
  )[0];

  const reminderAt = new Date(slot.getTime() - 24 * 60 * 60 * 1000);
  await sql(
    `insert into messages (client_id, kind, title, body, status, scheduled_for, owner_id)
     values ($1, 'reminder', $2, $3, 'queued', $4::timestamptz, $5)`,
    [
      client.id,
      "تذكير بميعاد الحلاقة",
      `موعد ${service} بكرة الساعة ${slot.toLocaleTimeString("ar-EG", {
        hour: "numeric",
        minute: "2-digit",
      })} — متنساش تيجي`,
      reminderAt.toISOString(),
      shop.shopId,
    ],
  );

  return json({ booking, client }, { status: 201 });
}

export async function PATCH(request: Request) {
  const shop = await requireShop(request, true);
  if (shop instanceof Response) return shop;

  const body = (await request.json()) as {
    id?: string;
    status?: Booking["status"];
    completeVisit?: boolean;
  };

  if (!body.id) {
    return json({ error: "معرّف الحجز مطلوب" }, { status: 400 });
  }

  if (body.completeVisit) {
    const booking = (
      await sql<Booking>(
        `update bookings
         set status = 'completed'
         where id = $1 and owner_id = $2
         returning id, client_id, service, slot_at::text, status, reminded, created_at::text`,
        [body.id, shop.shopId],
      )
    )[0];

    if (!booking) {
      return json({ error: "الحجز غير موجود" }, { status: 404 });
    }

    const client = (
      await sql<Client>(
        `update clients
         set loyalty_stamps = case
           when loyalty_stamps >= 9 then 0
           else loyalty_stamps + 1
         end
         where id = $1 and owner_id = $2
         returning id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text`,
        [booking.client_id, shop.shopId],
      )
    )[0];

    if (!client) {
      return json({ error: "الزبون غير موجود" }, { status: 404 });
    }

    if (client.loyalty_stamps === 0) {
      await sql(
        `insert into messages (client_id, kind, title, body, status, sent_at, owner_id)
         values ($1, 'loyalty', $2, $3, 'sent', now(), $4)`,
        [
          client.id,
          "حلاقة مجانية",
          `${client.name} وصل لـ 10 نقاط ولاء — يستحق حلاقة مجانية في الزيارة الجاية`,
          shop.shopId,
        ],
      );
    }

    return json({ booking, client });
  }

  if (!body.status) {
    return json({ error: "الحالة مطلوبة" }, { status: 400 });
  }

  const booking = (
    await sql<Booking>(
      `update bookings
       set status = $1
       where id = $2 and owner_id = $3
       returning id, client_id, service, slot_at::text, status, reminded, created_at::text`,
      [body.status, body.id, shop.shopId],
    )
  )[0];

  if (!booking) {
    return json({ error: "الحجز غير موجود" }, { status: 404 });
  }

  return json({ booking });
}
