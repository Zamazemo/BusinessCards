import { LoyaltyCardView } from "@/components/LoyaltyCardView";

export default function CardPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8">
        <p className="text-sm text-flame">فكرة 01</p>
        <h1 className="mt-2 font-display text-4xl text-cream md:text-5xl">نقاط الولاء</h1>
        <p className="mt-3 max-w-2xl text-cream-dim">
          كل زبون بيجي يحلق يجمع نقاط. لما يوصل للرقم المطلوب ياخد حلاقة مجانية.
        </p>
      </div>
      <LoyaltyCardView />
    </div>
  );
}
