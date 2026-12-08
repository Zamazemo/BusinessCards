import { DashboardApp } from "@/components/DashboardApp";

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <p className="text-sm text-flame">لوحة الحلاق</p>
        <h1 className="mt-2 font-display text-4xl text-cream md:text-5xl">زبائن بيرجعوا</h1>
        <p className="mt-3 max-w-2xl text-cream-dim">
          الحجوزات، الولاء، عيد الميلاد، العروض، والتذكير — من شاشة واحدة.
        </p>
      </div>
      <DashboardApp />
    </div>
  );
}
