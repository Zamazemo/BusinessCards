import { json, requireShop } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ensureSampleData } from "@/lib/seed";
import type { Client } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const shop = await requireShop(request);
  if (shop instanceof Response) return shop;

  await ensureSampleData(shop.shopId);
  const clients = await sql<Client>(
    `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text
     from clients
     where owner_id = $1
     order by created_at desc`,
    [shop.shopId],
  );
  return json({ clients, sample: true });
}

export async function POST(request: Request) {
  const shop = await requireShop(request, true);
  if (shop instanceof Response) return shop;

  const body = (await request.json()) as {
    name?: string;
    phone?: string;
    birthday?: string | null;
  };

  const name = body.name?.trim() ?? "";
  const phone = body.phone?.trim().replace(/\s+/g, "") ?? "";
  const birthday = body.birthday?.trim() || null;

  if (!name || !phone) {
    return json({ error: "الاسم ورقم الموبايل مطلوبان" }, { status: 400 });
  }

  const existing = await sql<Client>(
    `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text
     from clients where phone = $1 and owner_id = $2`,
    [phone, shop.shopId],
  );

  if (existing[0]) {
    const updated = await sql<Client>(
      `update clients
       set name = $1,
           birthday = coalesce($2::date, birthday)
       where phone = $3 and owner_id = $4
       returning id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text`,
      [name, birthday, phone, shop.shopId],
    );
    return json({ client: updated[0], created: false });
  }

  try {
    const created = await sql<Client>(
      `insert into clients (name, phone, birthday, owner_id)
       values ($1, $2, $3::date, $4)
       returning id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text`,
      [name, phone, birthday, shop.shopId],
    );
    return json({ client: created[0], created: true }, { status: 201 });
  } catch {
    return json({ error: "الرقم مستخدم بالفعل" }, { status: 409 });
  }
}
