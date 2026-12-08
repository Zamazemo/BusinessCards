"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import type { Booking, Campaign, Client, Message } from "@/lib/types";

type Tab = "overview" | "bookings" | "loyalty" | "birthdays" | "campaigns" | "reminders";

export function DashboardApp() {
  const [tab, setTab] = useState<Tab>("overview");
  const [clients, setClients] = useState<Client[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [unauthorized, setUnauthorized] = useState(false);
  const [viewerName, setViewerName] = useState("");
  const [simulated, setSimulated] = useState(false);
  const [campaignForm, setCampaignForm] = useState({
    title: "عرض خاص",
    body: "عرض لزباين الصالون بس — احجز قبل ما الكراسي تخلص",
    discountPct: 15,
    occasion: "مناسبة",
  });

  const refresh = useCallback(async () => {
    const [cRes, bRes, campRes, mRes, meRes] = await Promise.all([
      fetch("/api/clients"),
      fetch("/api/bookings"),
      fetch("/api/campaigns"),
      fetch("/api/messages"),
      fetch("/api/me"),
    ]);
    if ([cRes, bRes, campRes, mRes, meRes].some((res) => res.status === 401)) {
      setUnauthorized(true);
      return;
    }
    const [c, b, camp, m, me] = await Promise.all([
      cRes.json(),
      bRes.json(),
      campRes.json(),
      mRes.json(),
      meRes.json(),
    ]);
    setClients(c.clients ?? []);
    setBookings(b.bookings ?? []);
    setCampaigns(camp.campaigns ?? []);
    setMessages(m.messages ?? []);
    setViewerName(me.name ?? "");
    setSimulated(Boolean(me.simulated));
  }, []);

  useEffect(() => {
    void fetch("/api/bootstrap", { method: "POST" }).then((res) => {
      if (res.status === 401) {
        setUnauthorized(true);
        return;
      }
      return refresh();
    });
  }, [refresh]);

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash === "birthdays" || hash === "campaigns" || hash === "reminders") {
      setTab(hash);
    }
  }, []);

  const upcoming = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === "confirmed" && new Date(b.slot_at).getTime() >= Date.now() - 60 * 60 * 1000,
      ),
    [bookings],
  );

  const birthdaySoon = useMemo(() => {
    const now = new Date();
    return clients.filter((client) => {
      if (!client.birthday) return false;
      const b = new Date(client.birthday);
      return b.getUTCMonth() === now.getMonth() && Math.abs(b.getUTCDate() - now.getDate()) <= 1;
    });
  }, [clients]);

  async function completeVisit(id: string) {
    setBusy(true);
    setNotice("");
    const res = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, completeVisit: true }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setNotice(data.error || "التحديث ما تمّش");
      return;
    }
    setNotice(
      data.client?.loyalty_stamps === 0
        ? `${data.client.name} خلّص الكارت — قصة ببلاش جاهزة`
        : `اتختم لـ ${data.client.name} · ${data.client.loyalty_stamps}/10`,
    );
    await refresh();
  }

  async function runBirthdays() {
    setBusy(true);
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "run_birthdays" }),
    });
    const data = await res.json();
    setBusy(false);
    setNotice(`اتبعت ${data.count ?? 0} تهنئة عيد ميلاد (تجربة جوه التطبيق)`);
    await refresh();
  }

  async function sendReminders() {
    setBusy(true);
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "send_reminders" }),
    });
    const data = await res.json();
    setBusy(false);
    setNotice(`اتبعت ${data.count ?? 0} تذكير ميعاد`);
    await refresh();
  }

  async function sendCampaign(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const res = await fetch("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(campaignForm),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setNotice(data.error || "العرض ما اتبعتش");
      return;
    }
    setNotice(`العرض وصل لـ ${data.sent} زبون`);
    await refresh();
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "الملخص" },
    { id: "bookings", label: "الحجوزات" },
    { id: "loyalty", label: "النقط" },
    { id: "birthdays", label: "عيد الميلاد" },
    { id: "campaigns", label: "العروض" },
    { id: "reminders", label: "التذكير" },
  ];

  if (unauthorized) {
    return (
      <div className="panel rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-bold text-cream">ادخل على حسابك</h2>
        <p className="mt-3 text-cream-dim">بيانات الصالون ظاهرة بس لحسابك.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-flame/25 bg-flame/10 px-4 py-3 text-sm text-cream-dim">
        داتا تجريبية لصالونك
        {viewerName ? ` · ${viewerName}` : ""}
        {simulated ? " · هنا بنستخدم زائر تجريبي، مش دخول حقيقي" : ""}
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-11 shrink-0 rounded-md px-4 py-2 text-sm transition ${
              tab === item.id ? "bg-flame text-white" : "bg-panel-soft text-cream-dim hover:text-cream"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {notice ? (
        <div className="rounded-2xl border border-mint/30 bg-mint/10 px-4 py-3 text-sm text-mint">
          {notice}
        </div>
      ) : null}

      {tab === "overview" ? (
        <div className="grid gap-4 md:grid-cols-3">
          <Stat title="الزباين" value={String(clients.length)} hint="ناس بترجع" />
          <Stat title="حجوزات جاية" value={String(upcoming.length)} hint="من غير انتظار" />
          <Stat title="رسايل مستنية" value={String(messages.filter((m) => m.status === "queued").length)} hint="تذكير وتهنئة" />
          <div className="panel rounded-2xl p-5 md:col-span-3">
            <h3 className="text-xl font-bold">آخر الزباين</h3>
            <div className="mt-4 divide-y divide-cream/10">
              {clients.slice(0, 5).map((client) => (
                <div key={client.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="text-cream">{client.name}</p>
                    <p className="font-mono text-cream/45">{client.phone}</p>
                  </div>
                  <p className="font-mono text-flame">{client.loyalty_stamps}/10</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {tab === "bookings" ? (
        <div className="panel rounded-2xl p-5">
          <h3 className="text-xl font-bold">الحجوزات</h3>
          <div className="mt-4 space-y-3">
            {bookings.length === 0 ? (
              <p className="text-cream-dim">مفيش حجوزات لسه.</p>
            ) : (
              bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-col gap-3 rounded-2xl border border-cream/10 bg-ink-deep/40 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-cream">{booking.client_name}</p>
                    <p className="text-sm text-cream-dim">
                      {booking.service} ·{" "}
                      {new Date(booking.slot_at).toLocaleString("ar-EG", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="mt-1 font-mono text-xs text-cream/40">
                      {bookingStatusLabel(booking.status)}
                      {booking.reminded ? " · اتبعتله تذكير" : ""}
                    </p>
                  </div>
                  {booking.status === "confirmed" ? (
                    <button
                      type="button"
                      className="btn-primary w-full sm:w-auto"
                      disabled={busy}
                      onClick={() => completeVisit(booking.id)}
                    >
                      خلّصت الحلاقة + نقطة
                    </button>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}

      {tab === "loyalty" ? (
        <div className="panel rounded-2xl p-5">
          <h3 className="text-xl font-bold">كروت النقط</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {clients.map((client) => (
              <div key={client.id} className="rounded-2xl border border-cream/10 bg-ink-deep/40 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-cream">{client.name}</p>
                  <p className="font-mono text-flame">{client.loyalty_stamps}/10</p>
                </div>
                <div className="mt-3 h-2 rounded-full bg-ink">
                  <div
                    className="h-full rounded-full bg-flame"
                    style={{ width: `${(client.loyalty_stamps / 10) * 100}%` }}
                  />
                </div>
                {client.loyalty_stamps >= 10 ? (
                  <p className="mt-2 text-sm text-flame">يستاهل قصة ببلاش</p>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "birthdays" ? (
        <div id="birthdays" className="panel space-y-4 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold">تهنئة عيد الميلاد</h3>
              <p className="mt-1 text-sm text-cream-dim">
                كل سنة وإنت طيب وخصم 20% — البعت هنا تجربة جوه التطبيق.
              </p>
            </div>
            <button type="button" className="btn-primary w-full sm:w-auto" disabled={busy} onClick={runBirthdays}>
              ابعت لعيد ميلاد النهارده
            </button>
          </div>
          <div className="rounded-2xl border border-cream/10 bg-ink-deep/40 p-4">
            <p className="text-sm text-cream/70">عيد ميلادهم قريب</p>
            {birthdaySoon.length === 0 ? (
              <p className="mt-2 text-cream-dim">مفيش حد عيد ميلاده النهارده في الداتا التجريبية.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {birthdaySoon.map((client) => (
                  <li key={client.id} className="flex justify-between text-sm">
                    <span>{client.name}</span>
                    <span className="font-mono text-flame">{client.birthday}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <MessageList messages={messages.filter((m) => m.kind === "birthday")} />
        </div>
      ) : null}

      {tab === "campaigns" ? (
        <div id="campaigns" className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <form onSubmit={sendCampaign} className="panel space-y-4 rounded-2xl p-5">
            <h3 className="text-xl font-bold">عرض جديد</h3>
            <label className="block space-y-2 text-sm">
              <span>عنوان العرض</span>
              <input
                className="input-field"
                value={campaignForm.title}
                onChange={(e) => setCampaignForm((f) => ({ ...f, title: e.target.value }))}
                required
              />
            </label>
            <label className="block space-y-2 text-sm">
              <span>الكلام</span>
              <textarea
                className="input-field min-h-28"
                value={campaignForm.body}
                onChange={(e) => setCampaignForm((f) => ({ ...f, body: e.target.value }))}
                required
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-2 text-sm">
                <span>المناسبة</span>
                <input
                  className="input-field"
                  value={campaignForm.occasion}
                  onChange={(e) => setCampaignForm((f) => ({ ...f, occasion: e.target.value }))}
                />
              </label>
              <label className="block space-y-2 text-sm">
                <span>الخصم %</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="input-field"
                  value={campaignForm.discountPct}
                  onChange={(e) =>
                    setCampaignForm((f) => ({ ...f, discountPct: Number(e.target.value) }))
                  }
                />
              </label>
            </div>
            <button type="submit" className="btn-primary w-full sm:w-auto" disabled={busy}>
              ابعت لكل الزباين
            </button>
          </form>
          <div className="panel rounded-2xl p-5">
            <h3 className="text-xl font-bold">العروض اللي فاتت</h3>
            <div className="mt-4 space-y-3">
              {campaigns.map((campaign) => (
                <div key={campaign.id} className="rounded-2xl border border-cream/10 bg-ink-deep/40 p-4">
                  <p className="text-cream">{campaign.title}</p>
                  <p className="mt-1 text-sm text-cream-dim">{campaign.body}</p>
                  <p className="mt-2 font-mono text-xs text-flame">
                    {campaign.occasion} · -{campaign.discount_pct}% · {campaign.audience_count} زباين
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {tab === "reminders" ? (
        <div id="reminders" className="panel space-y-4 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold">تذكير الميعاد</h3>
              <p className="mt-1 text-sm text-cream-dim">
                رسالة «ميعاد حلاقتك بكرة» بتتجهز مع كل حجز.
              </p>
            </div>
            <button type="button" className="btn-primary w-full sm:w-auto" disabled={busy} onClick={sendReminders}>
              ابعت التذكير المستحق
            </button>
          </div>
          <MessageList messages={messages.filter((m) => m.kind === "reminder" || m.kind === "loyalty")} />
        </div>
      ) : null}
    </div>
  );
}

function Stat({ title, value, hint }: { title: string; value: string; hint: string }) {
  return (
    <div className="panel rounded-2xl p-5">
      <p className="text-sm text-cream/55">{title}</p>
      <p className="mt-2 font-mono text-3xl font-semibold text-flame">{value}</p>
      <p className="mt-2 text-sm text-cream-dim">{hint}</p>
    </div>
  );
}

function MessageList({ messages }: { messages: Message[] }) {
  if (messages.length === 0) {
    return <p className="text-cream-dim">مفيش رسايل هنا لسه.</p>;
  }
  return (
    <div className="space-y-3">
      {messages.map((message) => (
        <div key={message.id} className="rounded-2xl border border-cream/10 bg-ink-deep/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-cream">{message.title}</p>
            <span className="font-mono text-xs text-flame">{messageStatusLabel(message.status)}</span>
          </div>
          <p className="mt-1 text-sm text-cream-dim">{message.body}</p>
          <p className="mt-2 font-mono text-xs text-cream/40">
            {message.client_name || "من غير زبون"} · {messageKindLabel(message.kind)}
          </p>
        </div>
      ))}
    </div>
  );
}

function bookingStatusLabel(status: Booking["status"]) {
  if (status === "confirmed") return "جاي";
  if (status === "completed") return "خلصت";
  if (status === "cancelled") return "اتلغى";
  if (status === "no_show") return "ما جاش";
  return status;
}

function messageStatusLabel(status: Message["status"]) {
  if (status === "queued") return "لسه";
  if (status === "sent") return "اتبعت";
  if (status === "failed") return "ما وصلتش";
  return status;
}

function messageKindLabel(kind: Message["kind"]) {
  if (kind === "birthday") return "عيد ميلاد";
  if (kind === "reminder") return "تذكير";
  if (kind === "offer") return "عرض";
  if (kind === "loyalty") return "نقط";
  return kind;
}
