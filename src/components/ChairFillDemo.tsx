"use client";

import { useEffect, useState } from "react";

const TOTAL = 8;

export function ChairFillDemo() {
  const [filled, setFilled] = useState(2);

  useEffect(() => {
    const id = window.setInterval(() => {
      setFilled((prev) => (prev >= TOTAL ? 3 : prev + 1));
    }, 900);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="animate-rise-delay-2 panel relative overflow-hidden rounded-[2rem] p-6 md:p-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <span className="rounded-full bg-cream/10 px-3 py-1 text-sm text-cream/80">الحالة دلوقتي</span>
        <span className="font-mono text-sm text-flame">
          {filled}/{TOTAL} {filled === TOTAL ? "FULL" : "CHAIRS"}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: TOTAL }).map((_, index) => {
          const active = index < filled;
          return (
            <div
              key={index}
              className={`relative aspect-square rounded-2xl border transition duration-500 ${
                active
                  ? "border-flame/50 bg-flame/90 shadow-[0_10px_30px_rgba(224,137,63,0.25)]"
                  : "border-cream/10 bg-ink-deep/50"
              }`}
            >
              <div className="absolute inset-x-3 top-3 h-4 rounded-full bg-ink/20" />
              <div
                className={`absolute left-1/2 top-5 h-7 w-7 -translate-x-1/2 rounded-full ${
                  active ? "bg-ink/35" : "bg-cream/10"
                }`}
              />
              <div
                className={`absolute bottom-3 left-1/2 h-5 w-10 -translate-x-1/2 rounded-md ${
                  active ? "bg-ink/25" : "bg-cream/10"
                }`}
              />
            </div>
          );
        })}
      </div>
      <p className="mt-6 font-display text-2xl text-cream">أنا لو كنت حلاق،</p>
      <p className="mt-1 text-cream-dim">مش هتلاقي عندي ولا كرسي فاضي.</p>
    </div>
  );
}
