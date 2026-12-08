import Link from "next/link";

const modules = [
  {
    title: "كارت النقط",
    body: "كل حلاقة بتتحسب. بعد 10 زيارات الزبون ياخد قصة ببلاش.",
    href: "/card",
    cta: "افتح الكارت",
  },
  {
    title: "الحجز من الموبايل",
    body: "الزبون يختار الخدمة والميعاد من الموبايل، من غير طابور.",
    href: "/book",
    cta: "حجز موعد",
  },
  {
    title: "تهنئة عيد الميلاد",
    body: "يوم عيد ميلاد الزبون توصله تهنئة وخصم 20%.",
    href: "/dashboard#birthdays",
    cta: "الرسايل",
  },
  {
    title: "العروض",
    body: "ابعت عرض لكل زباين الصالون مرة واحدة.",
    href: "/dashboard#campaigns",
    cta: "اعمل عرض",
  },
  {
    title: "تذكير الميعاد",
    body: "تذكير قبل الميعاد بيوم عشان الناس ما تغيبش.",
    href: "/dashboard#reminders",
    cta: "التذكير",
  },
];

export function IdeaShowcase() {
  return (
    <section className="px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold text-flame">اللي في التطبيق</p>
          <h2 className="mt-2 text-2xl font-bold text-cream md:text-3xl">كل اللي محتاجه عشان تمسك الزباين</h2>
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
