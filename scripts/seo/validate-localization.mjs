const baseUrl = process.env.JOYAS_BASE_URL ?? "http://127.0.0.1:3000";
const canonicalBaseUrl = process.env.JOYAS_CANONICAL_BASE_URL ?? "https://joyas.ai";

const spanishOnlyGuide = "/guias/pulseras-de-la-amistad";
const silverGuides = {
  es: "/guias/plata-925",
  "pt-br": "/pt-br/guias/prata-925",
  en: "/en/guides/925-sterling-silver",
};

const silverAlternates = {
  ...silverGuides,
  "x-default": silverGuides.es,
};

let failures = 0;

await assertPageMetadata("Spanish-only guide", spanishOnlyGuide, {
  canonical: spanishOnlyGuide,
  alternates: {
    es: spanishOnlyGuide,
    "x-default": spanishOnlyGuide,
  },
});

for (const [locale, path] of Object.entries(silverGuides)) {
  await assertPageMetadata("925 silver guide (" + locale + ")", path, {
    canonical: path,
    alternates: silverAlternates,
  });
}

const homeAlternates = { es: "/", "pt-br": "/pt-br", en: "/en", "x-default": "/" };
for (const [locale, path] of Object.entries({ es: "/", "pt-br": "/pt-br", en: "/en" })) {
  await assertPageMetadata(`Home (${locale})`, path, { canonical: path, alternates: homeAlternates });
}

await assertRelatedLinks();
await assertStatus("root stays Spanish for Spanish visitors", "/", 200, { "accept-language": "es-ES,es;q=0.9" });
await assertStatus("root has a stable URL for English visitors", "/", 200, { "accept-language": "en-US,en;q=0.9" });
await assertStatus("root has a stable URL for Portuguese preferences", "/", 200, { cookie: "joyas_locale=pt-BR" });
await assertStatus("root stays crawlable for Googlebot", "/", 200, { "user-agent": "Googlebot" });
await assertStatus("root stays crawlable for OAI-SearchBot", "/", 200, { "user-agent": "OAI-SearchBot" });
await assertStatus("old Spanish home permanently redirects to canonical", "/es", 308, {}, "/");
await assertStatus("old Spanish home preserves campaign parameters", "/es?utm_source=example", 308, { cookie: "joyas_locale=en" }, "/?utm_source=example");
await assertGiftGuides();
await assertStatus(
  "localized English guide stays directly accessible to OAI-SearchBot",
  silverGuides.en,
  200,
  { "user-agent": "OAI-SearchBot" },
);
await assertSitemap();

if (failures) {
  process.exitCode = 1;
}

async function assertPageMetadata(name, path, expected) {
  const response = await fetchPage(path);
  const document = parseHtml(await response.text());
  const canonicalLinks = document.links.filter((link) => hasRel(link, "canonical"));
  const alternateLinks = document.links.filter((link) => hasRel(link, "alternate") && link.attributes.hreflang);
  const alternates = {};

  for (const link of alternateLinks) {
    const language = link.attributes.hreflang.toLowerCase();
    if (alternates[language]) {
      alternates[language] = null;
      continue;
    }

    alternates[language] = absoluteUrl(link.attributes.href);
  }

  const expectedAlternates = Object.fromEntries(
    Object.entries(expected.alternates).map(([language, alternatePath]) => [language, absoluteUrl(alternatePath)]),
  );
  const canonical = canonicalLinks.length === 1 ? absoluteUrl(canonicalLinks[0].attributes.href) : null;
  const metadataFailures = [
    ...(response.status !== 200 ? ["expected HTTP 200, received " + response.status] : []),
    ...(canonicalLinks.length !== 1 ? ["expected exactly one canonical link, found " + canonicalLinks.length] : []),
    ...(canonical !== absoluteUrl(expected.canonical)
      ? ["expected canonical " + absoluteUrl(expected.canonical) + ", received " + (canonical ?? "none")]
      : []),
    ...(alternateLinks.length !== Object.keys(alternates).length
      ? ["duplicate hreflang values found"]
      : []),
    ...compareAlternates(alternates, expectedAlternates),
  ];

  report(name, metadataFailures);
}

async function assertRelatedLinks() {
  const response = await fetchPage(silverGuides.en);
  const document = parseHtml(await response.text());
  const unavailableSpanishGuide = absoluteUrl("/guias/como-saber-si-es-plata");

  for (const [locale, path] of Object.entries({ en: silverGuides.en, "pt-br": silverGuides["pt-br"] })) {
    const localizedResponse = locale === "en" ? response : await fetchPage(path);
    const localizedDocument = locale === "en" ? document : parseHtml(await localizedResponse.text());
    const linkedUrls = localizedDocument.anchors
      .map((anchor) => anchor.attributes.href)
      .filter(Boolean)
      .map((href) => absoluteUrl(href));

    report(`${locale} 925 related links`, [
      ...(localizedResponse.status !== 200 ? ["expected HTTP 200, received " + localizedResponse.status] : []),
      ...(linkedUrls.includes(unavailableSpanishGuide)
        ? ["links to unavailable localized destination " + unavailableSpanishGuide]
        : []),
    ]);
  }
}

async function assertStatus(name, path, expectedStatus, headers = {}, expectedLocation) {
  const response = await fetchPage(path, headers);
  const location = response.headers.get("location");
  const redirectUrl = location ? new URL(location, baseUrl) : null;
  const normalizedLocation = redirectUrl ? redirectUrl.pathname + redirectUrl.search : null;
  report(name, [
    ...(response.status !== expectedStatus
      ? ["expected HTTP " + expectedStatus + ", received " + response.status]
      : []),
    ...(expectedLocation && normalizedLocation !== expectedLocation
      ? ["expected redirect to " + expectedLocation + ", received " + (response.headers.get("location") ?? "none")]
      : []),
  ]);
}

async function assertGiftGuides() {
  const response = await fetchPage("/");
  const document = parseHtml(await response.text());
  const links = document.anchors.map((anchor) => anchor.attributes.href).filter(Boolean).map(absoluteUrl);
  const guidePaths = [
    "/guias/como-elegir-una-joya-para-regalar",
    "/guias/joyas-para-regalar-mujer",
    "/guias/joyas-para-regalar-novia",
    "/guias/pulseras-para-regalar",
  ];
  report("Spanish home links directly to the purchase guides", [
    ...guidePaths.filter((path) => !links.includes(absoluteUrl(path))).map((path) => "missing link to " + path),
    ...(links.includes(absoluteUrl("/es")) ? ["unexpected link to the legacy home /es"] : []),
  ]);
  for (const path of guidePaths) {
    await assertStatus(`Buying guide ${path}`, path, 200);
  }
}

async function assertSitemap() {
  const response = await fetchPage("/sitemap.xml");
  const sitemap = await response.text();
  const spanishOnlyEntry = getSitemapEntry(sitemap, absoluteUrl(spanishOnlyGuide));
  const translatedEntry = getSitemapEntry(sitemap, absoluteUrl(silverGuides.es));
  const homePaths = ["/", "/en", "/pt-br"];
  report("sitemap canonical home URLs", [
    ...(response.status !== 200 ? ["expected HTTP 200, received " + response.status] : []),
    ...homePaths.filter((path) => !getSitemapEntry(sitemap, absoluteUrl(path))).map((path) => "missing home " + path),
    ...(getSitemapEntry(sitemap, absoluteUrl("/es")) ? ["duplicate Spanish home /es"] : []),
  ]);
  for (const path of homePaths) {
    const entry = getSitemapEntry(sitemap, absoluteUrl(path));
    const alternates = Object.fromEntries([...entry.matchAll(/<xhtml:link\b[^>]*>/gi)].map(([tag]) => {
      const attributes = parseAttributes(tag);
      return [attributes.hreflang.toLowerCase(), absoluteUrl(attributes.href)];
    }));
    const expected = Object.fromEntries(Object.entries(homeAlternates).map(([locale, href]) => [locale, absoluteUrl(href)]));
    report(`sitemap home alternates (${path})`, compareAlternates(alternates, expected));
  }

  report("sitemap Spanish-only guide", [
    ...(response.status !== 200 ? ["expected HTTP 200, received " + response.status] : []),
    ...(spanishOnlyEntry ? [] : ["entry not found"]),
    ...["hreflang=\"es\"", "hreflang=\"x-default\""]
      .filter((value) => !spanishOnlyEntry.includes(value))
      .map((value) => "missing: " + value),
    ...["hreflang=\"en\"", "hreflang=\"pt-BR\""]
      .filter((value) => spanishOnlyEntry.includes(value))
      .map((value) => "unexpected: " + value),
  ]);

  report("sitemap three-language guide", [
    ...(translatedEntry ? [] : ["entry not found"]),
    ...["hreflang=\"es\"", "hreflang=\"pt-BR\"", "hreflang=\"en\"", "hreflang=\"x-default\""]
      .filter((value) => !translatedEntry.includes(value))
      .map((value) => "missing: " + value),
  ]);
}

async function fetchPage(path, headers = {}) {
  return fetch(new URL(path, baseUrl), { headers, redirect: "manual" });
}

function parseHtml(html) {
  const links = [];
  const anchors = [];

  for (const match of html.matchAll(/<(link|a)\b[^>]*>/gi)) {
    const element = {
      tagName: match[1].toLowerCase(),
      attributes: parseAttributes(match[0]),
    };

    if (element.tagName === "link") {
      links.push(element);
    } else {
      anchors.push(element);
    }
  }

  return { links, anchors };
}

function parseAttributes(tag) {
  const attributes = {};
  const content = tag.replace(/^<\s*[a-z]+\b/i, "").replace(/>$/, "");
  const attributePattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+)))?/g;

  for (const match of content.matchAll(attributePattern)) {
    const name = match[1].toLowerCase();
    attributes[name] = match[2] ?? match[3] ?? match[4] ?? "";
  }

  return attributes;
}

function compareAlternates(actual, expected) {
  const actualKeys = Object.keys(actual).sort();
  const expectedKeys = Object.keys(expected).sort();
  const failures = [];

  if (actualKeys.join(",") !== expectedKeys.join(",")) {
    failures.push("expected hreflang keys [" + expectedKeys.join(", ") + "], received [" + actualKeys.join(", ") + "]");
  }

  for (const language of expectedKeys) {
    if (actual[language] !== expected[language]) {
      failures.push(
        "expected hreflang " + language + " to be " + expected[language] + ", received " + (actual[language] ?? "none"),
      );
    }
  }

  return failures;
}

function getSitemapEntry(sitemap, url) {
  return [...sitemap.matchAll(/<url>[\s\S]*?<\/url>/g)]
    .map(([entry]) => entry)
    .find((entry) => {
      const loc = entry.match(/<loc>(.*?)<\/loc>/)?.[1];
      return loc && absoluteUrl(loc) === url;
    }) ?? "";
}

function absoluteUrl(path) {
  return new URL(path, canonicalBaseUrl).toString().replace(/\/$/, "");
}

function hasRel(element, value) {
  return element.attributes.rel?.split(/\s+/).includes(value);
}

function report(name, errors) {
  if (errors.length) {
    failures += 1;
    console.error("FAIL " + name + "\n  " + errors.join("\n  "));
  } else {
    console.log("PASS " + name);
  }
}
