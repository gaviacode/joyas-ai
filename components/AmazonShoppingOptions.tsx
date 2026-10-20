import { amazonProvider } from "@/lib/affiliate";
import { getAmazonGuideRecommendations } from "@/lib/affiliate/guide-recommendations";
import type { Locale } from "@/lib/i18n";
import type { ArticleData } from "@/lib/site-content";

export default function AmazonShoppingOptions({ article, locale }: { article: ArticleData; locale: Locale }) {
  const options = getAmazonGuideRecommendations(article, locale);

  return (
    <section aria-labelledby="amazon-shopping-options" className="mt-7 rounded-3xl border border-[#ead8b3] bg-[#fffdf8] p-5 sm:p-6">
      <h2 id="amazon-shopping-options" className="text-xl font-semibold tracking-[-0.02em] text-[#30271e] sm:text-2xl">
        {options.title}
      </h2>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {options.recommendations.map((option) => {
          const url = amazonProvider.buildSearchUrl?.(option.searchQuery, locale);

          return (
            <article
              key={option.key}
              className={`flex min-h-56 flex-col rounded-2xl border p-5 ${
                option.key === "value"
                  ? "border-[#d6a641] bg-[#fff8e7] shadow-[0_8px_22px_rgba(128,84,0,0.08)]"
                  : "border-[#ead8b3] bg-white"
              }`}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8b620d]">{option.label}</p>
              {option.featuredLabel ? (
                <span className="mt-3 inline-flex w-fit rounded-full border border-[#dfbd71] bg-[#fff0ca] px-2.5 py-1 text-xs font-semibold text-[#704b07]">
                  {option.featuredLabel}
                </span>
              ) : null}
              <h3 className="mt-3 text-lg font-semibold leading-6 tracking-[-0.02em] text-[#17120b]">{option.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#63584c]">{option.description}</p>
              {url ? (
                <a
                  href={url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="mt-auto inline-flex min-h-11 w-fit items-center justify-center rounded-xl border border-[#e0a33f] bg-[#ffca55] px-4 py-2.5 text-sm font-semibold text-[#21170a] transition-colors hover:bg-[#f3a847] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b97a05] focus-visible:ring-offset-2"
                >
                  {options.ctaLabels[option.key]} <span aria-hidden="true" className="ml-1.5">→</span>
                </a>
              ) : null}
            </article>
          );
        })}
      </div>
      <p className="mt-4 text-xs leading-5 text-[#8a7d70]">{options.disclosure}</p>
    </section>
  );
}
