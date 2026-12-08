import { json, requireShop } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ensureSampleData } from "@/lib/seed";

export const dynamic = "force-dynamic";

const HOURS = [12, 13, 14, 15, 16, 17, 18, 19, 20];

export async function GET(request: Request) {
  const shop = await requireShop(request);
  if (shop instanceof Response) return shop;

  await ensureSampleData(shop.shopId);
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date")?.trim() ?? "";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return json({ error: "التاريخ مش مظبوط" }, { status: 400 });
  }

  const booked = await sql<{ slot_at: string }>(
    `select slot_at::text
     from bookings
     where owner_id = $1
       and status = 'confirmed'
       and slot_at::date = $2::date`,
    [shop.shopId, date],
  );

  const taken = new Set(
    booked.map((row) => {
      const d = new Date(row.slot_at);
      return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
    }),
  );

  const slots = HOURS.flatMap((hour) =>
    [0, 30].map((minute) => {
      const label = `${hour}:${String(minute).padStart(2, "0")}`;
      const iso = new Date(
        `${date}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`,
      );
      return {
        label,
        iso: iso.toISOString(),
        available: !taken.has(label) && iso.getTime() > Date.now(),
      };
    }),
  );

  return json({ slots });
}
