import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { ensureSampleData } from "@/lib/seed";
import type { Client } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSampleData();
  const clients = await sql<Client>(
    `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text
     from clients
     order by created_at desc`,
  );
  return NextResponse.json({ clients });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: string;
    phone?: string;
    birthday?: string | null;
  };

  const name = body.name?.trim() ?? "";
  const phone = body.phone?.trim().replace(/\s+/g, "") ?? "";
  const birthday = body.birthday?.trim() || null;

  if (!name || !phone) {
    return NextResponse.json({ error: "الاسم ورقم الموبايل مطلوبان" }, { status: 400 });
  }

  const existing = await sql<Client>(
    `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text
     from clients where phone = $1`,
    [phone],
  );

  if (existing[0]) {
    const updated = await sql<Client>(
      `update clients
       set name = $1,
           birthday = coalesce($2::date, birthday)
       where phone = $3
       returning id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text`,
      [name, birthday, phone],
    );
    return NextResponse.json({ client: updated[0], created: false });
  }

  const created = await sql<Client>(
    `insert into clients (name, phone, birthday)
     values ($1, $2, $3::date)
     returning id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text`,
    [name, phone, birthday],
  );

  return NextResponse.json({ client: created[0], created: true }, { status: 201 });
}
