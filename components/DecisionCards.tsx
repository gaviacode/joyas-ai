import type { DecisionCards as DecisionCardsData } from "@/lib/site-content";

export default function DecisionCards({ decisionCards }: { decisionCards: DecisionCardsData }) {
  return (
    <section className="mt-8 rounded-3xl border border-[#ead8b3] bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[#17120b]">{decisionCards.title}</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {decisionCards.items.map((item) => (
          <article key={item.title} className="rounded-2xl border border-[#ead8b3] bg-[#fffdf8] p-5">
            <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#30271e]">{item.title}</h3>
            <p className="mt-2 leading-7 text-[#625746]">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
