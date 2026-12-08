import Link from "next/link";

const modules = [
  {
    title: "نقاط الولاء",
    body: "كل زيارة بتتحسب. بعد 10 زيارات الزبون ياخد قصة مجانية.",
    href: "/card",
    cta: "افتح الكارت",
  },
  {
    title: "الحجز الإلكتروني",
    body: "الزبون يختار الخدمة والميعاد من الموبايل، من غير طابور.",
    href: "/book",
    cta: "حجز موعد",
  },
  {
    title: "تهاني المناسبات",
    body: "في يوم عيد الميلاد توصله تهنئة وخصم محدد مسبقاً.",
    href: "/dashboard#birthdays",
    cta: "الرسائل",
  },
  {
    title: "العروض",
    body: "ابعت عرض مناسبات لكل زبائن الصالون دفعة واحدة.",
    href: "/dashboard#campaigns",
    cta: "إنشاء عرض",
  },
  {
    title: "تذكير المواعيد",
    body: "تذكير قبل الموعد بيوم لتقليل الغياب.",
    href: "/dashboard#reminders",
    cta: "التذكير",
  },
];

export function IdeaShowcase() {
  return (
    <section className="px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold text-flame">الأدوات</p>
          <h2 className="mt-2 text-2xl font-bold text-cream md:text-3xl">كل اللي محتاجه لإدارة الزبائن</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {modules.map((item) => (
            <article key={item.title} className="panel rounded-2xl p-5">
              <h3 className="text-xl font-bold text-cream">{item.title}</h3>
              <p className="mt-2 leading-7 text-cream-dim">{item.body}</p>
              <Link href={item.href} className="mt-5 inline-flex text-sm font-semibold text-flame">
                {item.cta}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
