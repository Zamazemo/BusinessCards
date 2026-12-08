import { sql } from "@/lib/db";

export async function ensureSampleData() {
  const existing = await sql<{ count: string }>("select count(*)::text as count from clients");
  if (Number(existing[0]?.count ?? 0) > 0) return;

  const clients = [
    ["أحمد منصور", "01001234567", "1996-03-18", 7],
    ["يوسف كريم", "01009876543", "1992-12-08", 9],
    ["محمود سامي", "01112223334", "2001-07-22", 3],
    ["عمر خالد", "01223334445", "1988-12-09", 5],
    ["كريم نادر", "01556667778", "1999-01-15", 9],
  ] as const;

  for (const [name, phone, birthday, stamps] of clients) {
    await sql(
      `insert into clients (name, phone, birthday, loyalty_stamps)
       values ($1, $2, $3::date, $4)
       on conflict (phone) do nothing`,
      [name, phone, birthday, stamps],
    );
  }

  const rows = await sql<{ id: string; name: string }>(
    "select id, name from clients order by created_at asc",
  );
  if (rows.length === 0) return;

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(18, 0, 0, 0);

  const laterToday = new Date();
  laterToday.setHours(laterToday.getHours() + 3, 0, 0, 0);

  await sql(
    `insert into bookings (client_id, service, slot_at, status, reminded)
     values
       ($1, 'حلاقة كاملة', $2::timestamptz, 'confirmed', false),
       ($3, 'قصة شعر', $4::timestamptz, 'confirmed', true)`,
    [rows[0].id, tomorrow.toISOString(), rows[1].id, laterToday.toISOString()],
  );

  await sql(
    `insert into campaigns (title, body, discount_pct, occasion, audience_count)
     values ($1, $2, $3, $4, $5)`,
    [
      "عرض العيد",
      "خصم خاص بمناسبة العيد — احجز قبل ما الكراسي تتحجز!",
      15,
      "عيد",
      rows.length,
    ],
  );

  await sql(
    `insert into messages (client_id, kind, title, body, status, scheduled_for, sent_at)
     values
       ($1, 'birthday', 'كل سنة وأنت طيب!', 'مستنيينك في المحل، وعندك خصم 20% بمناسبة عيد ميلادك', 'queued', now(), null),
       ($2, 'reminder', 'موعد حلاقتك بكرة', 'موعد حلاقتك بكرة الساعة 6:00 مساءً — متنساش تيجي في معادك', 'queued', $3::timestamptz, null)`,
    [rows[3].id, rows[0].id, tomorrow.toISOString()],
  );
}
