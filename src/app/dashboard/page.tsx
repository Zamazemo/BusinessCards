import { DashboardApp } from "@/components/DashboardApp";

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
      <div className="mb-8">
        <p className="text-sm font-semibold text-flame">الشغل</p>
        <h1 className="mt-2 text-2xl font-bold text-cream md:text-4xl">شغل الصالون</h1>
        <p className="mt-3 max-w-2xl text-cream-dim">
          الحجوزات، النقط، عيد الميلاد، العروض، والتذكير — من شاشة واحدة.
        </p>
      </div>
      <DashboardApp />
    </div>
  );
}
