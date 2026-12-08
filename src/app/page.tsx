import Link from "next/link";
import { ChairFillDemo } from "@/components/ChairFillDemo";
import { IdeaShowcase } from "@/components/IdeaShowcase";

export default function HomePage() {
  return (
    <div>
      <section className="relative min-h-[88vh] overflow-hidden px-4 pb-16 pt-10 md:pt-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="animate-rise mb-4 inline-flex rounded-full border border-cream/15 bg-cream/5 px-3 py-1 text-sm text-cream/70">
              نظام رجوع الزبائن للحلاقين
            </p>
            <h1 className="animate-rise-delay-1 font-display text-5xl leading-[1.15] text-cream md:text-7xl">
              <span className="block text-flame">حلاق</span>
              <span className="underline-flame mt-2 inline-block">ولا كرسي فاضي</span>
            </h1>
            <p className="animate-rise-delay-2 mt-6 max-w-xl text-lg leading-8 text-cream-dim md:text-xl">
              السر مش في الخصومات اللي بتاكل رأس المال. السر في خمس حاجات بتخلي الزبون يحجز، يرجع،
              ومتنساش معاد حلاقته.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book" className="btn-primary cta-glow">
                احجز من الموبايل
              </Link>
              <Link href="/dashboard" className="btn-ghost">
                افتح لوحة الحلاق
              </Link>
            </div>
          </div>
          <ChairFillDemo />
        </div>
      </section>

      <IdeaShowcase />

      <section className="px-4 pb-20">
        <div className="panel mx-auto max-w-4xl rounded-[2rem] px-6 py-10 text-center md:px-12">
          <p className="font-display text-3xl text-cream md:text-4xl">اكتب «حلاق» وابدأ</p>
          <p className="mx-auto mt-4 max-w-2xl text-cream-dim">
            جرب الحجز، كارت الولاء، رسائل عيد الميلاد، العروض، والتذكير — كلها في تطبيق واحد بنفس روح
            الريل.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/card" className="btn-primary">
              شوف كارت الولاء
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
