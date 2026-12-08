import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { ensureSampleData } from "@/lib/seed";

export const dynamic = "force-dynamic";

const HOURS = [12, 13, 14, 15, 16, 17, 18, 19, 20];

export async function GET(request: Request) {
  await ensureSampleData();
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date")?.trim() ?? "";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "تاريخ غير صالح" }, { status: 400 });
  }

  const booked = await sql<{ slot_at: string }>(
    `select slot_at::text
     from bookings
     where status = 'confirmed'
       and slot_at::date = $1::date`,
    [date],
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
      const iso = new Date(`${date}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`);
      return {
        label,
        iso: iso.toISOString(),
        available: !taken.has(label) && iso.getTime() > Date.now(),
      };
    }),
  );

  return NextResponse.json({ slots });
}
