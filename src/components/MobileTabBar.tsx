"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "الرئيسية" },
  { href: "/book", label: "الحجز" },
  { href: "/card", label: "الولاء" },
  { href: "/dashboard", label: "اللوحة" },
];

export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 border-t border-[#e4e0d8] bg-ink-deep pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="grid grid-cols-4">
        {tabs.map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex min-h-14 flex-col items-center justify-center border-t-2 px-1 py-2 text-xs font-semibold ${
                active ? "border-flame text-flame" : "border-transparent text-cream-dim"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
