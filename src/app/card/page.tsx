import { LoyaltyCardView } from "@/components/LoyaltyCardView";

export default function CardPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:py-10">
      <div className="mb-8">
        <p className="text-sm font-semibold text-flame">الولاء</p>
        <h1 className="mt-2 text-2xl font-bold text-cream md:text-4xl">كارت الزبون</h1>
        <p className="mt-3 max-w-2xl text-cream-dim">
          كل زيارة بتتحسب. بعد عشر زيارات الزبون يستحق قصة مجانية.
        </p>
      </div>
      <LoyaltyCardView />
    </div>
  );
}
