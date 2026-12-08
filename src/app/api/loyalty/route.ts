import { json, requireShop } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ensureSampleData } from "@/lib/seed";
import type { Client } from "@/lib/types";
import { LOYALTY_GOAL } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const shop = await requireShop(request);
  if (shop instanceof Response) return shop;

  await ensureSampleData(shop.shopId);
  const { searchParams } = new URL(request.url);
  const phone = searchParams.get("phone")?.trim().replace(/\s+/g, "") ?? "";

  if (!phone) {
    return json({ error: "رقم الموبايل مطلوب" }, { status: 400 });
  }

  const client = (
    await sql<Client>(
      `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text
       from clients where phone = $1 and owner_id = $2`,
      [phone, shop.shopId],
    )
  )[0];

  if (!client) {
    return json({ error: "مفيش كارت مرتبط بالرقم ده" }, { status: 404 });
  }

  return json({
    client,
    goal: LOYALTY_GOAL,
    freeCutReady: client.loyalty_stamps >= LOYALTY_GOAL,
  });
}

export async function POST(request: Request) {
  const shop = await requireShop(request, true);
  if (shop instanceof Response) return shop;

  const body = (await request.json()) as { phone?: string; stamp?: boolean };
  const phone = body.phone?.trim().replace(/\s+/g, "") ?? "";

  if (!phone) {
    return json({ error: "رقم الموبايل مطلوب" }, { status: 400 });
  }

  const client = (
    await sql<Client>(
      `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text
       from clients where phone = $1 and owner_id = $2`,
      [phone, shop.shopId],
    )
  )[0];

  if (!client) {
    return json({ error: "مفيش كارت مرتبط بالرقم ده" }, { status: 404 });
  }

  if (!body.stamp) {
    return json({ client, goal: LOYALTY_GOAL });
  }

  const nextStamps = client.loyalty_stamps >= LOYALTY_GOAL - 1 ? 0 : client.loyalty_stamps + 1;
  const updated = (
    await sql<Client>(
      `update clients
       set loyalty_stamps = $1
       where id = $2 and owner_id = $3
       returning id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text`,
      [nextStamps, client.id, shop.shopId],
    )
  )[0];

  if (!updated) {
    return json({ error: "مفيش كارت مرتبط بالرقم ده" }, { status: 404 });
  }

  if (nextStamps === 0) {
    await sql(
      `insert into messages (client_id, kind, title, body, status, sent_at, owner_id)
       values ($1, 'loyalty', $2, $3, 'sent', now(), $4)`,
      [
        updated.id,
        "حلاقة مجانية FREE CUT",
        `${updated.name} كمّل ${LOYALTY_GOAL} زيارات — يستحق حلاقة مجانية`,
        shop.shopId,
      ],
    );
  }

  return json({
    client: updated,
    goal: LOYALTY_GOAL,
    freeCutReady: nextStamps === 0 && client.loyalty_stamps >= LOYALTY_GOAL - 1,
  });
}
