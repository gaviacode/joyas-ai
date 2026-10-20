import type { QuickSummary as QuickSummaryData } from "@/lib/site-content";

export default function QuickSummary({ summary }: { summary: QuickSummaryData }) {
  return (
    <aside className="mt-8 rounded-3xl border border-[#dcb95f] bg-[#fff5df] p-5 shadow-sm sm:p-6" aria-label={summary.title}>
      <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#30271e] sm:text-2xl">{summary.title}</h2>
      <ul className="mt-4 grid gap-3 text-sm leading-6 text-[#564938] sm:grid-cols-2">
        {summary.items.map((item) => (
          <li key={item} className="rounded-2xl border border-[#ead8b3] bg-white/75 p-4">{item}</li>
        ))}
      </ul>
    </aside>
  );
}
