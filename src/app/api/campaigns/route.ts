import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { ensureSampleData } from "@/lib/seed";
import type { Campaign, Client } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSampleData();
  const campaigns = await sql<Campaign>(
    `select id, title, body, discount_pct, occasion, audience_count, created_at::text
     from campaigns
     order by created_at desc`,
  );
  return NextResponse.json({ campaigns });
}

export async function POST(request: Request) {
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
    return NextResponse.json({ error: "عنوان الرسالة والنص مطلوبان" }, { status: 400 });
  }

  const clients = await sql<Client>(
    `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text from clients`,
  );

  const campaign = (
    await sql<Campaign>(
      `insert into campaigns (title, body, discount_pct, occasion, audience_count)
       values ($1, $2, $3, $4, $5)
       returning id, title, body, discount_pct, occasion, audience_count, created_at::text`,
      [title, message, discountPct, occasion, clients.length],
    )
  )[0];

  for (const client of clients) {
    await sql(
      `insert into messages (client_id, kind, title, body, status, sent_at)
       values ($1, 'offer', $2, $3, 'sent', now())`,
      [
        client.id,
        title,
        `${message}${discountPct > 0 ? ` — خصم ${discountPct}%` : ""}`,
      ],
    );
  }

  return NextResponse.json({ campaign, sent: clients.length }, { status: 201 });
}
