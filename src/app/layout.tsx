import type { Metadata } from "next";
import { Cairo, IBM_Plex_Mono } from "next/font/google";
import { SiteNav } from "@/components/SiteNav";
import "./globals.css";

const body = Cairo({
  variable: "--font-body",
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700"],
});

const display = Cairo({
  variable: "--font-display",
  subsets: ["arabic", "latin"],
  weight: ["700"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "صالونك — إدارة الحجوزات والزبائن",
  description: "نظام لإدارة حجوزات الصالون، نقاط الولاء، المناسبات، وتذكير المواعيد.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${display.variable} ${body.variable} ${mono.variable} font-sans antialiased`}>
        <SiteNav />
        <main>{children}</main>
        <footer className="border-t border-[#e4e0d8] px-4 py-8 text-center text-sm text-cream-dim">
          صالونك · نظام إدارة للصالونات
        </footer>
      </body>
    </html>
  );
}
