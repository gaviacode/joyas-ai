import Link from "next/link";
import AiAdvisorCta from "@/components/AiAdvisorCta";
import AmazonShoppingOptions from "@/components/AmazonShoppingOptions";
import Breadcrumbs from "@/components/Breadcrumbs";
import DecisionCards from "@/components/DecisionCards";
import QuickSummary from "@/components/QuickSummary";
import type { LanguageLink } from "@/components/LanguageSwitcher";
import SiteHeader from "@/components/SiteHeader";
import { getAmazonShoppingInsertIndex } from "@/lib/affiliate/guide-recommendations";
import { editorialDetails, getOpenGraphImagePath } from "@/lib/editorial";
import type { ArticleData, LinkItem, RichParagraph } from "@/lib/site-content";
import { absoluteUrl, PUBLIC_CONTACT_EMAIL, SITE_NAME } from "@/lib/site-config";
import { localizeHref, localizeText, type Locale } from "@/lib/i18n";
import type { AdvisorContext } from "@/lib/advisor";
import type { GuideAdvisorCtas } from "@/lib/guide-advisor-cta";

type StructuredDataFaq = {
  question: string;
  answer: string;
};

type ArticleStructuredData = {
  id: string;
  canonicalPath: string;
  breadcrumbs: LinkItem[];
  faqs?: StructuredDataFaq[];
  faqTitle?: string;
};

type ArticlePageProps = {
  article: ArticleData;
  parent: LinkItem;
  breadcrumbItems?: LinkItem[];
  languageLinks?: LanguageLink[];
  structuredData?: ArticleStructuredData;
  showGuideAdvisorCta?: boolean;
  guideAdvisorCtas?: GuideAdvisorCtas;
};

export default function ArticlePage({ article, parent, breadcrumbItems, languageLinks, structuredData, showGuideAdvisorCta = false, guideAdvisorCtas }: ArticlePageProps) {
  const relatedLinks = article.related.filter((link) => link.href !== "/#joyero-ia");
  const locale = article.locale ?? "es";
  const breadcrumbs = breadcrumbItems ?? [parent, { href: `${parent.href}/${article.slug}`, label: article.title }];
  const canonicalPath = structuredData?.canonicalPath ?? breadcrumbs[breadcrumbs.length - 1]?.href ?? `${parent.href}/${article.slug}`;
  const jsonLd = buildStructuredData({
    id: structuredData?.id ?? `${locale === "pt-BR" ? "pt-br" : locale}-${article.originalSlug ?? article.slug}-structured-data`,
    canonicalPath,
    breadcrumbs: structuredData?.breadcrumbs ?? breadcrumbs,
    faqs: structuredData?.faqs ?? article.faqs,
    faqTitle: structuredData?.faqTitle,
  }, article);
  const editorial = editorialDetails[locale];
  const middleAdvisorCtaInsertIndex = guideAdvisorCtas ? getMiddleAdvisorCtaInsertIndex(article) : null;
  const suggestedAmazonShoppingInsertIndex = showGuideAdvisorCta ? getAmazonShoppingInsertIndex(article) : null;
  const amazonShoppingInsertIndex = suggestedAmazonShoppingInsertIndex !== null && suggestedAmazonShoppingInsertIndex === middleAdvisorCtaInsertIndex
    ? Math.min((article.sections.length || 1) - 1, suggestedAmazonShoppingInsertIndex + 1)
    : suggestedAmazonShoppingInsertIndex;
  const fallbackAdvisorContext = getArticleAdvisorContext(article, parent.href);

  return (
    <main className="min-h-screen bg-[#fffaf1] text-[#1f1a17]">
      <script
        id={jsonLd.id}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd.data) }}
      />
      <SiteHeader languageLinks={languageLinks} locale={locale} />
      <article className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
        <Breadcrumbs
          homeLabel={localizeText("Inicio", locale)}
          homeHref={locale === "es" ? "/es" : locale === "pt-BR" ? "/pt-br" : "/en"}
          items={breadcrumbs}
        />

        <header className="mt-8 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#9b7b3a]">
            {article.eyebrow}
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-[-0.04em] text-[#17120b] sm:text-5xl">
            {article.title}
          </h1>
          <p className="mt-6 text-lg leading-8 text-[#63584c]">{article.intro}</p>
        </header>

        {article.quickSummary ? <QuickSummary summary={article.quickSummary} /> : null}

        <div className="mt-10 grid gap-5">
          {article.sections.map((section, index) => (
            <div key={section.title}>
              <section
              className="rounded-3xl border border-[#ead8b3] bg-white/85 p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[#17120b]">
                {section.title}
              </h2>
              <div className="mt-4 space-y-4 text-base leading-8 text-[#625746]">
                {section.paragraphs.map((paragraph) => (
                  <ArticleParagraph key={getParagraphKey(paragraph)} paragraph={paragraph} locale={locale} />
                ))}
              </div>
              {section.table ? (
                <div className="mt-6">
                  <div className="grid gap-3 sm:hidden">
                    {section.table.rows.map((row) => (
                      <article key={row.join("-")} className="rounded-2xl border border-[#ead8b3] bg-[#fffdf8] p-4">
                        <h3 className="text-base font-semibold text-[#17120b]">{row[0]}</h3>
                        <dl className="mt-3 grid gap-2 leading-7 text-[#625746]">
                          {row.slice(1).map((value, index) => (
                            <div key={`${section.table?.columns[index + 1]}-${value}`}>
                              <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9b7b3a]">
                                {section.table?.columns[index + 1]}
                              </dt>
                              <dd>{value}</dd>
                            </div>
                          ))}
                        </dl>
                      </article>
                    ))}
                  </div>
                  <div className="hidden overflow-hidden rounded-2xl border border-[#ead8b3] sm:block">
                    <table className="w-full table-fixed border-collapse text-left text-sm">
                      <caption className="sr-only">{section.title}</caption>
                      <thead className="bg-[#fff5df] text-[#5a4a38]">
                        <tr>
                          {section.table.columns.map((column) => (
                            <th key={column} scope="col" className="p-4 font-semibold">
                              {column}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row) => (
                          <tr key={row.join("-")} className="border-t border-[#ead8b3] odd:bg-white even:bg-[#fffdf8]">
                            <th scope="row" className="p-4 font-semibold text-[#17120b]">
                              {row[0]}
                            </th>
                            {row.slice(1).map((value, index) => (
                              <td key={`${row[0]}-${section.table?.columns[index + 1]}`} className="p-4 leading-7 text-[#625746]">
                                {value}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}
              {section.bullets ? (
                <ul className="mt-5 grid gap-3 text-base leading-7 text-[#625746]">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="rounded-2xl border border-[#ead8b3] bg-[#fffdf8] p-4">
                      {bullet}
                    </li>
                  ))}
                </ul>
              ) : null}
              {section.subsections ? (
                <div className="mt-6 grid gap-5">
                  {section.subsections.map((subsection) => (
                    <section key={subsection.title} className="rounded-2xl border border-[#ead8b3] bg-[#fffdf8] p-5">
                      <h3 className="text-xl font-semibold tracking-[-0.02em] text-[#17120b]">
                        {subsection.title}
                      </h3>
                      {subsection.paragraphs ? (
                        <div className="mt-3 space-y-4 leading-8 text-[#625746]">
                          {subsection.paragraphs.map((paragraph) => (
                            <ArticleParagraph key={getParagraphKey(paragraph)} paragraph={paragraph} locale={locale} />
                          ))}
                        </div>
                      ) : null}
                      {subsection.bullets ? (
                        <ul className="mt-4 grid gap-3 leading-7 text-[#625746]">
                          {subsection.bullets.map((bullet) => (
                            <li key={bullet} className="rounded-xl border border-[#ead8b3] bg-white p-4">
                              {bullet}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </section>
                  ))}
                </div>
              ) : null}
              </section>
              {showGuideAdvisorCta && index === 0 ? (
                <div className="mt-5">
                  <AiAdvisorCta
                    variant="compact"
                    locale={locale}
                    title={guideAdvisorCtas?.early.title}
                    description={guideAdvisorCtas?.early.description}
                    buttonLabel={guideAdvisorCtas?.early.buttonLabel}
                    context={guideAdvisorCtas?.early.context ?? fallbackAdvisorContext}
                  />
                </div>
              ) : null}
              {guideAdvisorCtas && index === middleAdvisorCtaInsertIndex ? (
                <div className="mt-5">
                  <AiAdvisorCta
                    locale={locale}
                    title={guideAdvisorCtas.middle.title}
                    description={guideAdvisorCtas.middle.description}
                    buttonLabel={guideAdvisorCtas.middle.buttonLabel}
                    context={guideAdvisorCtas.middle.context}
                  />
                </div>
              ) : null}
              {showGuideAdvisorCta && index === amazonShoppingInsertIndex ? (
                <AmazonShoppingOptions article={article} locale={locale} />
              ) : null}
            </div>
          ))}
        </div>
        {article.decisionCards ? <DecisionCards decisionCards={article.decisionCards} /> : null}

        {(structuredData?.faqs ?? article.faqs)?.length ? (
          <section className="mt-8 rounded-3xl border border-[#ead8b3] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-semibold tracking-[-0.03em]">
              {structuredData?.faqTitle ?? localizeText("Preguntas frecuentes", locale)}
            </h2>
            <div className="mt-5 grid gap-4">
              {(structuredData?.faqs ?? article.faqs ?? []).map((faq) => (
                <article key={faq.question} className="rounded-2xl border border-[#ead8b3] bg-[#fffdf8] p-4">
                  <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#17120b]">{faq.question}</h3>
                  <p className="mt-2 leading-7 text-[#625746]">{faq.answer}</p>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-8">
          <AiAdvisorCta
            title={guideAdvisorCtas?.final.title ?? article.advisorCta?.title}
            description={guideAdvisorCtas?.final.description ?? article.advisorCta?.description}
            buttonLabel={guideAdvisorCtas?.final.buttonLabel}
            locale={locale}
            context={guideAdvisorCtas?.final.context ?? fallbackAdvisorContext}
          />
        </div>

        {relatedLinks.length > 0 ? (
          <section className="mt-8 rounded-3xl border border-[#ead8b3] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-semibold tracking-[-0.03em]">
              {localizeText("También te puede interesar", locale)}
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {relatedLinks.slice(0, 4).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-2xl border border-[#ead8b3] bg-[#fffdf8] p-4 font-semibold text-[#7a540f] transition hover:-translate-y-0.5 hover:border-[#d7a63c] hover:bg-[#fff5df] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b97a05]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <EditorialNote editorial={editorial} />
      </article>
    </main>
  );
}

function EditorialNote({ editorial }: { editorial: (typeof editorialDetails)[keyof typeof editorialDetails] }) {
  return (
    <aside className="mt-8 rounded-2xl border border-[#ead8b3]/80 bg-white/55 px-4 py-4 text-sm leading-6 text-[#625746] sm:px-5">
      <h2 className="text-base font-semibold tracking-[-0.01em] text-[#3a3129]">{editorial.title}</h2>
      <p className="mt-2 text-[#6f6256]">
        {editorial.updatedLabel}
      </p>
      <p className="mt-2">
        <span className="font-semibold text-[#3a3129]">{editorial.methodologyLabel}: </span>
        {editorial.methodology}
      </p>
    </aside>
  );
}

function buildStructuredData(data: ArticleStructuredData, article: ArticleData) {
  const locale = article.locale ?? "es";
  const pageUrl = absoluteUrl(data.canonicalPath);
  const graph: object[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: data.breadcrumbs.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.label,
        item: absoluteUrl(item.href),
      })),
    },
    {
      "@type": "Article",
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": pageUrl,
      },
      headline: article.title,
      description: article.description,
      image: [absoluteUrl(getOpenGraphImagePath(locale))],
      ...(article.datePublished ? { datePublished: article.datePublished } : {}),
      ...(article.dateModified ? { dateModified: article.dateModified } : {}),
      inLanguage: locale === "es" ? "es-ES" : locale,
      author: {
        "@type": "Organization",
        name: editorialDetails[locale].authorName,
        url: absoluteUrl(editorialDetails[locale].aboutPath),
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: absoluteUrl("/"),
        logo: absoluteUrl("/favicon.ico"),
        email: PUBLIC_CONTACT_EMAIL,
      },
    },
  ];

  if (data.faqs?.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: data.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  return {
    id: data.id,
    data: {
      "@context": "https://schema.org",
      "@graph": graph,
    },
  };
}

function ArticleParagraph({ paragraph, locale }: { paragraph: string | RichParagraph; locale: Locale }) {
  if (typeof paragraph === "string") {
    return <p>{paragraph}</p>;
  }

  return (
    <p>
      {paragraph.parts.map((part, index) =>
        typeof part === "string" ? (
          <span key={`${part}-${index}`}>{part}</span>
        ) : (
          <Link
            key={`${part.href}-${index}`}
            href={localizeHref(part.href, locale)}
            className="font-semibold text-[#8a5d07] underline decoration-[#d7a63c]/50 underline-offset-4 transition hover:text-[#17120b]"
          >
            {part.label}
          </Link>
        ),
      )}
    </p>
  );
}

function getParagraphKey(paragraph: string | RichParagraph) {
  return typeof paragraph === "string" ? paragraph : paragraph.parts.map((part) => (typeof part === "string" ? part : part.href)).join("|");
}

function getArticleAdvisorContext(article: ArticleData, parentHref: string): AdvisorContext | undefined {
  const originalSlug = article.originalSlug ?? article.slug;
  const source = `${article.categorySlug ?? ""} ${originalSlug}`;
  const jewelryType = source.includes("pendientes")
    ? "pendientes"
    : source.includes("anillos") || source.includes("anillo")
      ? "anillo"
      : source.includes("collares") || source.includes("collar")
        ? "collar"
        : source.includes("pulseras") || source.includes("pulsera")
          ? "pulsera"
          : undefined;
  const occasion = /ocas|occasion/.test(parentHref)
    ? getOccasionContext(originalSlug)
    : /pendientes-novia|boda|madrina|invitada/.test(originalSlug)
      ? "boda"
      : undefined;
  const topic = /guias|guides/.test(parentHref) ? article.title : undefined;

  return jewelryType || occasion || topic ? { jewelryType, occasion, topic } : undefined;
}

function getMiddleAdvisorCtaInsertIndex(article: ArticleData) {
  return Math.max(1, Math.floor((article.sections.length - 1) / 2));
}

function getOccasionContext(slug: string): AdvisorContext["occasion"] | undefined {
  if (slug === "aniversario") return "aniversario";
  if (slug === "cumpleanos") return "cumpleanos";
  if (slug === "compromiso") return "compromiso";
  if (slug === "boda") return "boda";
  if (slug === "san-valentin") return "san-valentin";
  if (slug === "regalo-sorpresa") return "regalo-sorpresa";
  return undefined;
}
