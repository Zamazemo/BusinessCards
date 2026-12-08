import Link from "next/link";
import { TodayBoard } from "@/components/TodayBoard";
import { IdeaShowcase } from "@/components/IdeaShowcase";

export default function HomePage() {
  return (
    <div>
      <section className="px-4 pb-8 pt-6 md:pb-12 md:pt-16">
        <div className="mx-auto grid max-w-6xl items-start gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
          <div>
            <p className="mb-3 text-sm font-semibold text-flame">للصالونات وفرق الحلاقة</p>
            <h1 className="max-w-xl text-3xl font-bold leading-tight text-cream md:text-5xl">
              شغّل الحجوزات والولاء من شاشة واحدة
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-cream-dim md:text-lg md:leading-8">
              سجل مواعيد الزبائن، اجمع نقاط الولاء، وابعث تذكير ومناسبات — من غير ورق ومن غير انتظار
              على الكرسي.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
              <Link href="/book" className="btn-primary w-full sm:w-auto">
                حجز موعد
              </Link>
              <Link href="/dashboard" className="btn-ghost w-full sm:w-auto">
                لوحة التحكم
              </Link>
            </div>
          </div>
          <TodayBoard />
        </div>
      </section>

      <IdeaShowcase />

      <section className="px-4 pb-8 md:pb-20">
        <div className="panel mx-auto max-w-4xl rounded-2xl px-5 py-8 md:px-12 md:py-10">
          <h2 className="text-2xl font-bold text-cream">ابدأ بتجربة الصالون</h2>
          <p className="mt-3 max-w-2xl text-cream-dim">
            البيانات التجريبية بتتزرع لأول حساب. تقدر تحجز، تختم كارت ولاء، وتبعت عرض من اللوحة.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
            <Link href="/card" className="btn-primary w-full sm:w-auto">
              كارت الولاء
            </Link>
            <Link href="/dashboard" className="btn-ghost w-full sm:w-auto">
              إدارة الزبائن
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
