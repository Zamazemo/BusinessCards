"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { SERVICES } from "@/lib/types";

type Slot = { label: string; iso: string; available: boolean };

function todayIsoDate() {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 10);
}

export function BookingForm() {
  const [date, setDate] = useState(todayIsoDate());
  const [slots, setSlots] = useState<Slot[]>([]);
  const [service, setService] = useState<string>(SERVICES[0].label);
  const [selected, setSelected] = useState<string>("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [birthday, setBirthday] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ service: string; slotAt: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setSelected("");
      const res = await fetch(`/api/slots?date=${date}`);
      const data = (await res.json()) as { slots?: Slot[]; error?: string };
      if (!cancelled) {
        setSlots(data.slots ?? []);
        if (data.error) setError(data.error);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [date]);

  const selectedLabel = useMemo(
    () => slots.find((slot) => slot.iso === selected)?.label ?? "",
    [slots, selected],
  );

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          birthday: birthday || null,
          service,
          slotAt: selected,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setError("سجّل دخولك عشان تحجز");
        return;
      }
      if (!res.ok) {
        setError(data.error || "فشل الحجز");
        return;
      }
      setDone({ service, slotAt: data.booking.slot_at });
    } catch {
      setError("حصل خطأ في الشبكة");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    const when = new Date(done.slotAt);
    return (
      <div className="panel rounded-2xl p-6 text-center md:p-8">
        <p className="text-sm font-semibold text-flame">تم التأكيد</p>
        <h2 className="mt-3 text-3xl font-bold text-cream">تم الحجز</h2>
        <p className="mt-4 text-cream-dim">
          {done.service} —{" "}
          {when.toLocaleString("ar-EG", {
            weekday: "long",
            day: "numeric",
            month: "long",
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
        <p className="mt-2 text-sm text-mint">اتعمل تذكير تلقائي قبل الموعد بيوم</p>
        <button
          type="button"
          className="btn-primary mt-8 w-full sm:w-auto"
          onClick={() => {
            setDone(null);
            setName("");
            setPhone("");
            setBirthday("");
            setSelected("");
          }}
        >
          حجز جديد
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="panel space-y-6 rounded-2xl p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold text-cream md:text-3xl">حجز موعد</h1>
        <p className="mt-2 text-cream-dim">اختار الخدمة والميعاد المتاح.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block space-y-2 text-sm">
          <span>الاسم</span>
          <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="block space-y-2 text-sm">
          <span>رقم الموبايل</span>
          <input
            className="input-field"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            required
          />
        </label>
        <label className="block space-y-2 text-sm">
          <span>عيد الميلاد (اختياري)</span>
          <input
            type="date"
            className="input-field"
            value={birthday}
            onChange={(e) => setBirthday(e.target.value)}
          />
        </label>
        <label className="block space-y-2 text-sm">
          <span>اليوم</span>
          <input
            type="date"
            className="input-field"
            value={date}
            min={todayIsoDate()}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>
      </div>

      <div className="space-y-3">
        <p className="text-sm text-cream/80">الخدمة</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {SERVICES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setService(item.label)}
              className={`min-h-14 rounded-xl border px-4 py-3 text-right transition ${
                service === item.label
                  ? "border-flame bg-flame/15 text-cream"
                  : "border-cream/10 bg-ink-deep/40 text-cream/80 hover:border-cream/25"
              }`}
            >
              <span className="block font-medium">{item.label}</span>
              <span className="font-mono text-xs text-cream/50">
                {item.minutes} د · {item.price} ج
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-cream/80">المواعيد المتاحة</p>
          {selectedLabel ? (
            <span className="font-mono text-xs text-flame">{selectedLabel}</span>
          ) : null}
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {slots.map((slot) => (
            <button
              key={slot.iso}
              type="button"
              disabled={!slot.available}
              onClick={() => setSelected(slot.iso)}
              className={`min-h-11 rounded-xl px-2 py-2 font-mono text-sm transition ${
                selected === slot.iso
                  ? "bg-flame text-white"
                  : slot.available
                    ? "bg-panel-soft text-cream hover:bg-cream/10"
                    : "cursor-not-allowed bg-ink-deep/40 text-cream/25 line-through"
              }`}
            >
              {slot.label}
            </button>
          ))}
        </div>
      </div>

      {error ? <p className="text-sm text-[#8F2D2D]">{error}</p> : null}

      <button type="submit" className="btn-primary w-full sm:w-auto" disabled={loading || !selected}>
        {loading ? "بيتحجز..." : "تأكيد الحجز"}
      </button>
    </form>
  );
}
