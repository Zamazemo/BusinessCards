import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { ensureSampleData } from "@/lib/seed";
import type { Client, Message } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSampleData();
  const messages = await sql<Message>(
    `select m.id, m.client_id, m.kind, m.title, m.body, m.status,
            m.scheduled_for::text, m.sent_at::text, m.created_at::text,
            c.name as client_name
     from messages m
     left join clients c on c.id = m.client_id
     order by coalesce(m.sent_at, m.scheduled_for, m.created_at) desc`,
  );
  return NextResponse.json({ messages });
}

export async function POST(request: Request) {
  const body = (await request.json()) as { action?: "run_birthdays" | "send_reminders" };

  if (body.action === "run_birthdays") {
    const today = new Date();
    const month = today.getUTCMonth() + 1;
    const day = today.getUTCDate();

    const birthdayClients = await sql<Client>(
      `select id, name, phone, birthday::text, loyalty_stamps, notes, created_at::text
       from clients
       where birthday is not null
         and extract(month from birthday) = $1
         and extract(day from birthday) = $2`,
      [month, day],
    );

    const created: Message[] = [];
    for (const client of birthdayClients) {
      const rows = await sql<Message>(
        `insert into messages (client_id, kind, title, body, status, sent_at)
         values ($1, 'birthday', $2, $3, 'sent', now())
         returning id, client_id, kind, title, body, status, scheduled_for::text, sent_at::text, created_at::text`,
        [
          client.id,
          "كل سنة وأنت طيب!",
          `مستنيينك في المحل يا ${client.name}، وعندك خصم 20% بمناسبة عيد ميلادك`,
        ],
      );
      created.push(rows[0]);
    }

    return NextResponse.json({ created, count: created.length });
  }

  if (body.action === "send_reminders") {
    const due = await sql<Message>(
      `select id, client_id, kind, title, body, status,
              scheduled_for::text, sent_at::text, created_at::text
       from messages
       where kind = 'reminder'
         and status = 'queued'
         and (scheduled_for is null or scheduled_for <= now())
       order by scheduled_for asc nulls first`,
    );

    const sent: Message[] = [];
    for (const message of due) {
      const rows = await sql<Message>(
        `update messages
         set status = 'sent', sent_at = now()
         where id = $1
         returning id, client_id, kind, title, body, status, scheduled_for::text, sent_at::text, created_at::text`,
        [message.id],
      );
      if (message.client_id) {
        await sql(
          `update bookings
           set reminded = true
           where client_id = $1
             and status = 'confirmed'
             and slot_at > now()`,
          [message.client_id],
        );
      }
      sent.push(rows[0]);
    }

    return NextResponse.json({ sent, count: sent.length });
  }

  return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
}
