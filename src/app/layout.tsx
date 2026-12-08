import type { Metadata } from "next";
import { Aref_Ruqaa, IBM_Plex_Sans_Arabic, IBM_Plex_Mono } from "next/font/google";
import { SiteNav } from "@/components/SiteNav";
import { BarberPole } from "@/components/BarberPole";
import "./globals.css";

const display = Aref_Ruqaa({
  variable: "--font-display",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
});

const body = IBM_Plex_Sans_Arabic({
  variable: "--font-body",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "حلاق — نظام رجوع الزبائن",
  description:
    "نقاط ولاء، حجز من الموبايل، رسائل عيد ميلاد، عروض حصرية، وتذكير بالمواعيد — عشان ولا كرسي فاضي.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${display.variable} ${body.variable} ${mono.variable} font-sans antialiased`}>
        <BarberPole />
        <SiteNav />
        <main>{children}</main>
        <BarberPole className="mt-16" />
        <footer className="px-4 py-8 text-center text-sm text-cream/45">
          نظام احتفاظ بزبائن الصالون — نفس أفكار الريل، كتطبيق شغّال
        </footer>
      </body>
    </html>
  );
}
