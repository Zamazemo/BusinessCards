import Link from "next/link";

const ideas = [
  {
    n: "01",
    title: "نقاط الولاء",
    body: "كل زيارة بتختم الخانة. أوصل لـ 10 وخد حلاقة مجانية.",
    href: "/card",
    cta: "افتح الكارت",
  },
  {
    n: "02",
    title: "حجز بالموبايل",
    body: "الزبون يختار الميعاد من تليفونه بدل ما يستنى بالساعات.",
    href: "/book",
    cta: "احجز دلوقتي",
  },
  {
    n: "03",
    title: "رسالة عيد الميلاد",
    body: "كل سنة وأنت طيب + خصم 20% يوصل في يوم عيد ميلاده.",
    href: "/dashboard#birthdays",
    cta: "شغّل الرسائل",
  },
  {
    n: "04",
    title: "عروض حصرية",
    body: "في الأعياد والمناسبات ابعت عرض لكل الزبائن دفعة واحدة.",
    href: "/dashboard#campaigns",
    cta: "أرسل عرض",
  },
  {
    n: "05",
    title: "تذكير بالميعاد",
    body: "رسالة قبل الموعد بيوم عشان ما ينساش ويرجع لك باستمرار.",
    href: "/dashboard#reminders",
    cta: "أرسل التذكير",
  },
];

export function IdeaShowcase() {
  return (
    <section className="px-4 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 max-w-2xl">
          <p className="text-sm text-flame">الحل · 5 حاجات</p>
          <h2 className="mt-2 font-display text-4xl text-cream md:text-5xl">
            اللي كنت هعمله لو كنت حلاق
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ideas.map((idea, index) => (
            <article
              key={idea.n}
              className={`panel rounded-[1.75rem] p-6 ${
                index === 4 ? "md:col-span-2 xl:col-span-1" : ""
              }`}
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="rounded-full bg-flame/15 px-3 py-1 font-mono text-xs text-flame">
                  فكرة {idea.n}
                </span>
              </div>
              <h3 className="font-display text-3xl text-cream">
                <span className="underline-flame">{idea.title}</span>
              </h3>
              <p className="mt-3 leading-7 text-cream-dim">{idea.body}</p>
              <Link href={idea.href} className="mt-6 inline-flex text-sm text-flame hover:underline">
                {idea.cta} ←
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
