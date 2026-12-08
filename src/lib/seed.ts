import { sql } from "@/lib/db";

function shopTag(shopId: string): string {
  let hash = 0;
  for (let i = 0; i < shopId.length; i += 1) {
    hash = (hash * 31 + shopId.charCodeAt(i)) >>> 0;
  }
  return String(1000 + (hash % 9000));
}

export function samplePhones(shopId: string): string[] {
  const tag = shopTag(shopId);
  return [1, 2, 3, 4, 5].map((n) => `0100${tag}${String(n).padStart(2, "0")}`);
}

export async function ensureSampleData(shopId: string) {
  const existing = await sql<{ count: string }>(
    "select count(*)::text as count from clients where owner_id = $1",
    [shopId],
  );
  if (Number(existing[0]?.count ?? 0) > 0) return;

  const phones = samplePhones(shopId);
  const clients = [
    ["أحمد منصور", phones[0], "1996-03-18", 7],
    ["يوسف كريم", phones[1], "1992-12-08", 9],
    ["محمود سامي", phones[2], "2001-07-22", 3],
    ["عمر خالد", phones[3], "1988-12-09", 5],
    ["كريم نادر", phones[4], "1999-01-15", 9],
  ] as const;

  for (const [name, phone, birthday, stamps] of clients) {
    await sql(
      `insert into clients (name, phone, birthday, loyalty_stamps, owner_id, notes)
       values ($1, $2, $3::date, $4, $5, $6)
       on conflict (phone) do nothing`,
      [name, phone, birthday, stamps, shopId, "بيانات تجريبية"],
    );
  }

  const rows = await sql<{ id: string }>(
    "select id from clients where owner_id = $1 order by created_at asc",
    [shopId],
  );
  if (rows.length === 0) return;

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(18, 0, 0, 0);

  const laterToday = new Date();
  laterToday.setHours(laterToday.getHours() + 3, 0, 0, 0);

  await sql(
    `insert into bookings (client_id, service, slot_at, status, reminded, owner_id)
     values
       ($1, 'حلاقة كاملة', $2::timestamptz, 'confirmed', false, $5),
       ($3, 'قصة شعر', $4::timestamptz, 'confirmed', true, $5)`,
    [rows[0].id, tomorrow.toISOString(), rows[1].id, laterToday.toISOString(), shopId],
  );

  await sql(
    `insert into campaigns (title, body, discount_pct, occasion, audience_count, owner_id)
     values ($1, $2, $3, $4, $5, $6)`,
    [
      "عرض العيد",
      "خصم خاص بمناسبة العيد — احجز قبل ما الكراسي تتحجز!",
      15,
      "عيد",
      rows.length,
      shopId,
    ],
  );

  await sql(
    `insert into messages (client_id, kind, title, body, status, scheduled_for, sent_at, owner_id)
     values
       ($1, 'birthday', 'كل سنة وأنت طيب!', 'مستنيينك في المحل، وعندك خصم 20% بمناسبة عيد ميلادك', 'queued', now(), null, $4),
       ($2, 'reminder', 'موعد حلاقتك بكرة', 'موعد حلاقتك بكرة الساعة 6:00 مساءً — متنساش تيجي في معادك', 'queued', $3::timestamptz, null, $4)`,
    [rows[3].id, rows[0].id, tomorrow.toISOString(), shopId],
  );
}
