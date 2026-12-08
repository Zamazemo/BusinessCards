"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "الفكرة" },
  { href: "/book", label: "احجز" },
  { href: "/card", label: "كارت الولاء" },
  { href: "/dashboard", label: "لوحة الحلاق" },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav className="site-nav sticky top-0 z-40 border-b border-cream/10 bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="brand-mark font-display text-xl tracking-wide text-cream">
          حلاق
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-1 text-sm">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 transition ${
                  active
                    ? "bg-flame text-ink"
                    : "text-cream/75 hover:bg-cream/10 hover:text-cream"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
