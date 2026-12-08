import { json, requireShop } from "@/lib/auth";
import { ensureSampleData, samplePhones } from "@/lib/seed";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const shop = await requireShop(request, true);
  if (shop instanceof Response) return shop;

  await ensureSampleData(shop.shopId);
  const [clients, bookings, campaigns, messages] = await Promise.all([
    sql<{ count: string }>(
      "select count(*)::text as count from clients where owner_id = $1",
      [shop.shopId],
    ),
    sql<{ count: string }>(
      "select count(*)::text as count from bookings where owner_id = $1",
      [shop.shopId],
    ),
    sql<{ count: string }>(
      "select count(*)::text as count from campaigns where owner_id = $1",
      [shop.shopId],
    ),
    sql<{ count: string }>(
      "select count(*)::text as count from messages where owner_id = $1",
      [shop.shopId],
    ),
  ]);

  return json({
    ok: true,
    sample: true,
    demoPhone: samplePhones(shop.shopId)[0],
    counts: {
      clients: Number(clients[0]?.count ?? 0),
      bookings: Number(bookings[0]?.count ?? 0),
      campaigns: Number(campaigns[0]?.count ?? 0),
      messages: Number(messages[0]?.count ?? 0),
    },
  });
}
