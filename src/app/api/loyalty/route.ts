import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { ensureSampleData } from "@/lib/seed";
import type { Client } from "@/lib/types";
import { LOYALTY_GOAL } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await ensureSampleData();
  const { searchParams } = new URL(request.url);
  const phone = searchParams.get("phone")?.trim().replace(/\s+/g, "") ?? "";

  if (!phone) {
    return NextResponse.json({ error: "رقم الموبايل مطلوب" }, { status: 400 });
  }

  const client = (
    await sql<Client>(
      `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text
       from clients where phone = $1`,
      [phone],
    )
  )[0];

  if (!client) {
    return NextResponse.json({ error: "مفيش كارت مرتبط بالرقم ده" }, { status: 404 });
  }

  return NextResponse.json({
    client,
    goal: LOYALTY_GOAL,
    freeCutReady: client.loyalty_stamps >= LOYALTY_GOAL,
  });
}

export async function POST(request: Request) {
  const body = (await request.json()) as { phone?: string; stamp?: boolean };
  const phone = body.phone?.trim().replace(/\s+/g, "") ?? "";

  if (!phone) {
    return NextResponse.json({ error: "رقم الموبايل مطلوب" }, { status: 400 });
  }

  const client = (
    await sql<Client>(
      `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text
       from clients where phone = $1`,
      [phone],
    )
  )[0];

  if (!client) {
    return NextResponse.json({ error: "مفيش كارت مرتبط بالرقم ده" }, { status: 404 });
  }

  if (!body.stamp) {
    return NextResponse.json({ client, goal: LOYALTY_GOAL });
  }

  const nextStamps = client.loyalty_stamps >= LOYALTY_GOAL - 1 ? 0 : client.loyalty_stamps + 1;
  const updated = (
    await sql<Client>(
      `update clients
       set loyalty_stamps = $1
       where id = $2
       returning id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text`,
      [nextStamps, client.id],
    )
  )[0];

  if (nextStamps === 0) {
    await sql(
      `insert into messages (client_id, kind, title, body, status, sent_at)
       values ($1, 'loyalty', $2, $3, 'sent', now())`,
      [
        updated.id,
        "حلاقة مجانية FREE CUT",
        `${updated.name} كمّل ${LOYALTY_GOAL} زيارات — يستحق حلاقة مجانية`,
      ],
    );
  }

  return NextResponse.json({
    client: updated,
    goal: LOYALTY_GOAL,
    freeCutReady: nextStamps === 0 && client.loyalty_stamps >= LOYALTY_GOAL - 1,
  });
}
