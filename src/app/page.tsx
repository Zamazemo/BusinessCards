import Link from "next/link";
import { TodayBoard } from "@/components/TodayBoard";
import { IdeaShowcase } from "@/components/IdeaShowcase";

export default function HomePage() {
  return (
    <div>
      <section className="px-4 pb-12 pt-12 md:pt-16">
        <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="mb-4 text-sm font-semibold text-flame">للصالونات وفرق الحلاقة</p>
            <h1 className="max-w-xl text-4xl font-bold leading-tight text-cream md:text-5xl">
              شغّل الحجوزات والولاء من شاشة واحدة
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-cream-dim">
              سجل مواعيد الزبائن، اجمع نقاط الولاء، وابعث تذكير ومناسبات — من غير ورق ومن غير انتظار
              على الكرسي.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book" className="btn-primary">
                حجز موعد
              </Link>
              <Link href="/dashboard" className="btn-ghost">
                لوحة التحكم
              </Link>
            </div>
          </div>
          <TodayBoard />
        </div>
      </section>

      <IdeaShowcase />

      <section className="px-4 pb-20">
        <div className="panel mx-auto max-w-4xl rounded-2xl px-6 py-10 md:px-12">
          <h2 className="text-2xl font-bold text-cream">ابدأ بتجربة الصالون</h2>
          <p className="mt-3 max-w-2xl text-cream-dim">
            البيانات التجريبية بتتزرع لأول حساب. تقدر تحجز، تختم كارت ولاء، وتبعت عرض من اللوحة.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/card" className="btn-primary">
              كارت الولاء
            </Link>
            <Link href="/dashboard" className="btn-ghost">
              إدارة الزبائن
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
