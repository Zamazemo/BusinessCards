"use client";

import { FormEvent, useEffect, useState } from "react";
import { LOYALTY_GOAL } from "@/lib/types";
import type { Client } from "@/lib/types";

export function LoyaltyCardView() {
  const [phone, setPhone] = useState("");
  const [demoPhone, setDemoPhone] = useState("");
  const [client, setClient] = useState<Client | null>(null);
  const [freeCutReady, setFreeCutReady] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [justStamped, setJustStamped] = useState<number | null>(null);

  useEffect(() => {
    void fetch("/api/bootstrap", { method: "POST" })
      .then((res) => res.json())
      .then((data: { demoPhone?: string }) => {
        if (data.demoPhone) {
          setDemoPhone(data.demoPhone);
          setPhone((current) => current || data.demoPhone || "");
        }
      })
      .catch(() => undefined);
  }, []);

  async function lookup(event?: FormEvent) {
    event?.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/loyalty?phone=${encodeURIComponent(phone)}`);
      const data = await res.json();
      if (!res.ok) {
        setClient(null);
        setError(data.error || "مش لاقي الكارت");
        return;
      }
      setClient(data.client);
      setFreeCutReady(Boolean(data.freeCutReady));
    } catch {
      setError("حصل خطأ في الشبكة");
    } finally {
      setLoading(false);
    }
  }

  async function stamp() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, stamp: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "فشل ختم النقطة");
        return;
      }
      setClient(data.client);
      setFreeCutReady(Boolean(data.freeCutReady));
      setJustStamped(Date.now());
    } catch {
      setError("حصل خطأ في الشبكة");
    } finally {
      setLoading(false);
    }
  }

  const stamps = client?.loyalty_stamps ?? 0;

  return (
    <div className="space-y-6">
      <form onSubmit={lookup} className="panel flex flex-col gap-3 rounded-[1.75rem] p-5 sm:flex-row sm:items-end">
        <label className="block flex-1 space-y-2 text-sm">
          <span>رقم موبايل الزبون</span>
          <input
            className="input-field"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01xxxxxxxxx"
            required
          />
        </label>
        <button type="submit" className="btn-primary" disabled={loading}>
          افتح الكارت
        </button>
      </form>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      {client ? (
        <div className="panel relative overflow-hidden rounded-[2rem] p-6 md:p-8">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-flame">BARBER CARD</p>
              <h2 className="mt-2 font-display text-4xl text-cream">{client.name}</h2>
              <p className="mt-1 font-mono text-sm text-cream/55">{client.phone}</p>
            </div>
            <div className="rounded-2xl bg-ink-deep/50 px-4 py-3 text-center">
              <p className="font-mono text-2xl text-flame">
                {stamps}/{LOYALTY_GOAL}
              </p>
              <p className="text-xs text-cream/55">نقاط</p>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-3">
            {Array.from({ length: LOYALTY_GOAL }).map((_, index) => {
              const filled = index < stamps;
              const isLatest = filled && index === stamps - 1 && justStamped;
              return (
                <div
                  key={index}
                  className={`aspect-square rounded-full border-2 ${
                    filled
                      ? `border-flame bg-flame/20 text-flame ${isLatest ? "stamp-pop" : ""}`
                      : "border-dashed border-cream/20 text-cream/25"
                  } flex items-center justify-center font-display text-lg`}
                >
                  {filled ? "✂" : index + 1}
                </div>
              );
            })}
          </div>

          <div className="mt-6 h-2 overflow-hidden rounded-full bg-ink-deep">
            <div
              className="h-full rounded-full bg-flame transition-all duration-500"
              style={{ width: `${(stamps / LOYALTY_GOAL) * 100}%` }}
            />
          </div>

          {freeCutReady || stamps === 0 && client.loyalty_stamps === 0 && justStamped ? (
            <div className="mt-6 rounded-2xl border border-flame/40 bg-flame/15 px-4 py-4 text-center">
              <p className="font-display text-2xl text-flame">حلاقة مجانية · FREE CUT</p>
              <p className="mt-1 text-sm text-cream-dim">الزبون كمّل الكارت ويستحق زيارة مجانية</p>
            </div>
          ) : null}

          <button type="button" onClick={stamp} className="btn-primary mt-6" disabled={loading}>
            اختم زيارة النهاردة
          </button>
        </div>
      ) : (
        <div className="panel rounded-[2rem] p-8 text-cream-dim">
          {demoPhone ? (
            <>
              جرّب الرقم التجريبي <span className="font-mono text-flame">{demoPhone}</span> — بيانات
              عينة لصالونك.
            </>
          ) : (
            "افتح الكارت برقم موبايل زبون في صالونك."
          )}
        </div>
      )}
    </div>
  );
}
