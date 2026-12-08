import { NextResponse } from "next/server";
import { ensureSampleData } from "@/lib/seed";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST() {
  await ensureSampleData();
  const [clients, bookings, campaigns, messages] = await Promise.all([
    sql<{ count: string }>("select count(*)::text as count from clients"),
    sql<{ count: string }>("select count(*)::text as count from bookings"),
    sql<{ count: string }>("select count(*)::text as count from campaigns"),
    sql<{ count: string }>("select count(*)::text as count from messages"),
  ]);

  return NextResponse.json({
    ok: true,
    counts: {
      clients: Number(clients[0]?.count ?? 0),
      bookings: Number(bookings[0]?.count ?? 0),
      campaigns: Number(campaigns[0]?.count ?? 0),
      messages: Number(messages[0]?.count ?? 0),
    },
  });
}
