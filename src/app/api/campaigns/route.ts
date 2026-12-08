import { json, requireShop } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ensureSampleData } from "@/lib/seed";
import type { Campaign, Client } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const shop = await requireShop(request);
  if (shop instanceof Response) return shop;

  await ensureSampleData(shop.shopId);
  const campaigns = await sql<Campaign>(
    `select id, title, body, discount_pct, occasion, audience_count, created_at::text
     from campaigns
     where owner_id = $1
     order by created_at desc`,
    [shop.shopId],
  );
  return json({ campaigns });
}

export async function POST(request: Request) {
  const shop = await requireShop(request, true);
  if (shop instanceof Response) return shop;

  const body = (await request.json()) as {
    title?: string;
    body?: string;
    discountPct?: number;
    occasion?: string;
  };

  const title = body.title?.trim() ?? "";
  const message = body.body?.trim() ?? "";
  const discountPct = Number(body.discountPct ?? 0);
  const occasion = body.occasion?.trim() || "مناسبة";

  if (!title || !message) {
    return json({ error: "عنوان الرسالة والنص مطلوبان" }, { status: 400 });
  }

  const clients = await sql<Client>(
    `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text
     from clients where owner_id = $1`,
    [shop.shopId],
  );

  const campaign = (
    await sql<Campaign>(
      `insert into campaigns (title, body, discount_pct, occasion, audience_count, owner_id)
       values ($1, $2, $3, $4, $5, $6)
       returning id, title, body, discount_pct, occasion, audience_count, created_at::text`,
      [title, message, discountPct, occasion, clients.length, shop.shopId],
    )
  )[0];

  for (const client of clients) {
    await sql(
      `insert into messages (client_id, kind, title, body, status, sent_at, owner_id)
       values ($1, 'offer', $2, $3, 'sent', now(), $4)`,
      [
        client.id,
        title,
        `${message}${discountPct > 0 ? ` — خصم ${discountPct}%` : ""}`,
        shop.shopId,
      ],
    );
  }

  return json({ campaign, sent: clients.length }, { status: 201 });
}
