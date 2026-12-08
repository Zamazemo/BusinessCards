import type { Metadata, Viewport } from "next";
import { Cairo, IBM_Plex_Mono } from "next/font/google";
import { SiteNav } from "@/components/SiteNav";
import { MobileTabBar } from "@/components/MobileTabBar";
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
  appleWebApp: {
    capable: true,
    title: "صالونك",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#24315e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" data-scroll-behavior="smooth">
      <body className={`${display.variable} ${body.variable} ${mono.variable} font-sans antialiased`}>
        <SiteNav />
        <main className="pb-28 md:pb-0">{children}</main>
        <footer className="hidden border-t border-[#e4e0d8] px-4 py-8 text-center text-sm text-cream-dim md:block">
          صالونك · نظام إدارة للصالونات
        </footer>
        <MobileTabBar />
      </body>
    </html>
  );
}
