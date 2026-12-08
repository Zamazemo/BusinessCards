import { json, requireShop } from "@/lib/auth";
import { sql } from "@/lib/db";
import { ensureSampleData } from "@/lib/seed";
import type { Client, Message } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const shop = await requireShop(request);
  if (shop instanceof Response) return shop;

  await ensureSampleData(shop.shopId);
  const messages = await sql<Message>(
    `select m.id, m.client_id, m.kind, m.title, m.body, m.status,
            m.scheduled_for::text, m.sent_at::text, m.created_at::text,
            c.name as client_name
     from messages m
     left join clients c on c.id = m.client_id and c.owner_id = m.owner_id
     where m.owner_id = $1
     order by coalesce(m.sent_at, m.scheduled_for, m.created_at) desc`,
    [shop.shopId],
  );
  return json({ messages });
}

export async function POST(request: Request) {
  const shop = await requireShop(request, true);
  if (shop instanceof Response) return shop;

  const body = (await request.json()) as { action?: "run_birthdays" | "send_reminders" };

  if (body.action === "run_birthdays") {
    const today = new Date();
    const month = today.getUTCMonth() + 1;
    const day = today.getUTCDate();

    const birthdayClients = await sql<Client>(
      `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text
       from clients
       where owner_id = $1
         and birthday is not null
         and extract(month from birthday) = $2
         and extract(day from birthday) = $3`,
      [shop.shopId, month, day],
    );

    const created: Message[] = [];
    for (const client of birthdayClients) {
      const rows = await sql<Message>(
        `insert into messages (client_id, kind, title, body, status, sent_at, owner_id)
         values ($1, 'birthday', $2, $3, 'sent', now(), $4)
         returning id, client_id, kind, title, body, status, scheduled_for::text, sent_at::text, created_at::text`,
        [
          client.id,
          "كل سنة وأنت طيب!",
          `مستنيينك في المحل يا ${client.name}، وعندك خصم 20% بمناسبة عيد ميلادك`,
          shop.shopId,
        ],
      );
      created.push(rows[0]);
    }

    return json({ created, count: created.length });
  }

  if (body.action === "send_reminders") {
    const due = await sql<Message>(
      `select id, client_id, kind, title, body, status,
              scheduled_for::text, sent_at::text, created_at::text
       from messages
       where owner_id = $1
         and kind = 'reminder'
         and status = 'queued'
         and (scheduled_for is null or scheduled_for <= now())
       order by scheduled_for asc nulls first`,
      [shop.shopId],
    );

    const sent: Message[] = [];
    for (const message of due) {
      const rows = await sql<Message>(
        `update messages
         set status = 'sent', sent_at = now()
         where id = $1 and owner_id = $2
         returning id, client_id, kind, title, body, status, scheduled_for::text, sent_at::text, created_at::text`,
        [message.id, shop.shopId],
      );
      if (message.client_id) {
        await sql(
          `update bookings
           set reminded = true
           where client_id = $1
             and owner_id = $2
             and status = 'confirmed'
             and slot_at > now()`,
          [message.client_id, shop.shopId],
        );
      }
      sent.push(rows[0]);
    }

    return json({ sent, count: sent.length });
  }

  return json({ error: "إجراء غير معروف" }, { status: 400 });
}
