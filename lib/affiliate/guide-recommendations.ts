import type { Locale } from "@/lib/i18n";
import type { ArticleData } from "@/lib/site-content";

type SearchTier = "budget" | "value" | "premium";

export type AmazonGuideRecommendation = {
  key: SearchTier;
  label: string;
  featuredLabel?: string;
  title: string;
  description: string;
  searchQuery: string;
};

type RecommendationCopy = {
  title: string;
  ctaLabels: Record<SearchTier, string>;
  disclosure: string;
  tiers: Record<SearchTier, { label: string; featuredLabel?: string }>;
};

const localizedCopy: Record<Locale, RecommendationCopy> = {
  es: {
    title: "Opciones para comparar en Amazon",
    ctaLabels: { budget: "Ver opciones económicas", value: "Ver opciones calidad/precio", premium: "Ver opciones premium" },
    disclosure: "Como afiliado de Amazon, podemos obtener una comisión por compras que cumplan los requisitos, sin coste adicional para ti.",
    tiers: {
      budget: { label: "Económica" },
      value: { label: "Calidad-precio" },
      premium: { label: "Premium" },
    },
  },
  "pt-BR": {
    title: "Opções para comparar na Amazon",
    ctaLabels: { budget: "Ver opções económicas", value: "Ver opções custo-benefício", premium: "Ver opções premium" },
    disclosure: "Como associado da Amazon, podemos receber uma comissão por compras qualificadas, sem custo adicional para você.",
    tiers: {
      budget: { label: "Econômica" },
      value: { label: "Custo-benefício" },
      premium: { label: "Premium" },
    },
  },
  en: {
    title: "Options to compare on Amazon",
    ctaLabels: { budget: "View budget options", value: "View value options", premium: "View premium options" },
    disclosure: "As an Amazon Associate, we may earn from qualifying purchases at no extra cost to you.",
    tiers: {
      budget: { label: "Budget" },
      value: { label: "Value" },
      premium: { label: "Premium" },
    },
  },
};

export function getAmazonGuideRecommendations(article: ArticleData, locale: Locale): {
  title: string;
  ctaLabels: Record<SearchTier, string>;
  disclosure: string;
  recommendations: AmazonGuideRecommendation[];
} {
  const copy = localizedCopy[locale];
  const queries = getGuideSearchQueries(article);

  return {
    title: copy.title,
    ctaLabels: copy.ctaLabels,
    disclosure: copy.disclosure,
    recommendations: (["budget", "value", "premium"] as const).map((key) => ({
      key,
      ...copy.tiers[key],
      ...getRecommendationContent(queries[key], key, locale),
      searchQuery: queries[key],
    })),
  };
}

/** Places the block after a complete, decision-oriented section near the article midpoint. */
export function getAmazonShoppingInsertIndex(article: ArticleData): number | null {
  const { sections } = article;
  if (sections.length === 0) return null;

  const target = 0.5;
  const candidates = sections
    .map((section, index) => ({
      index,
      position: sections.length === 1 ? target : index / (sections.length - 1),
      title: normalize(section.title),
    }))
    .filter((section) => !isClosingSection(section.title));

  if (candidates.length === 0) return Math.floor((sections.length - 1) / 2);

  const inMiddle = candidates.filter(({ position }) => position >= 0.4 && position <= 0.6);
  const semanticMiddle = inMiddle.filter(({ title }) => isDecisionSection(title));
  return closestToMiddle(semanticMiddle.length > 0 ? semanticMiddle : inMiddle.length > 0 ? inMiddle : candidates, target).index;
}

function getRecommendationContent(query: string, tier: SearchTier, locale: Locale) {
  if (locale !== "es") return getLocalizedRecommendationContent(query, tier, locale);

  return {
    title: getSpanishProductTitle(query),
    description: getSpanishDescription(query, tier),
  };
}

function getSpanishProductTitle(query: string) {
  const value = normalize(query);
  const titles: Array<[RegExp, string]> = [
    [/^joyas oro 9k$/, "Joyas de oro de 9K"],
    [/^joyas oro 14k$/, "Joyas de oro de 14K"],
    [/^joyas oro 18k$/, "Joyas de oro de 18K"],
    [/^joya oro 9k$/, "Joya de oro de 9K"],
    [/^joya oro 14k$/, "Joya de oro de 14K"],
    [/^joya oro 18k$/, "Joya de oro de 18K"],
    [/^joya chapada oro$/, "Joya chapada en oro"],
    [/^joya plata sencilla$/, "Joya de plata de diseño sencillo"],
    [/^joya plata 925$/, "Joya de plata 925"],
    [/^joya plata 925 piedras$/, "Joya de plata 925 con piedras"],
    [/^joyas chapadas oro$/, "Joyas chapadas en oro"],
    [/^joyas bano oro 18k$/, "Joyas con baño de oro de 18K"],
    [/^joyas oro vermeil 18k$/, "Joyas de oro vermeil de 18K"],
    [/pano limpieza joyas/, "Paño para limpiar joyas"],
    [/kit limpieza joyas plata oro/, "Kit de limpieza para plata y oro"],
    [/estuche cuidado joyas/, "Estuche para cuidar joyas"],
    [/medidor talla anillo/, "Medidor de talla de anillos"],
    [/kit medidor anillos/, "Kit para medir anillos"],
    [/pendientes perlas agua dulce/, "Pendientes de perlas de agua dulce"],
    [/collar perlas cultivadas/, "Collar de perlas cultivadas"],
    [/collar perlas akoya/, "Collar de perlas Akoya"],
  ];
  const match = titles.find(([pattern]) => pattern.test(value));
  return match ? match[1] : humanizeSearchQuery(query);
}

function getSpanishDescription(query: string, tier: SearchTier) {
  const value = normalize(query);
  if (/limpieza|pano|kit|estuche/.test(value)) {
    return tier === "budget"
      ? "Una opción sencilla para el cuidado habitual de las piezas."
      : tier === "value"
        ? "Una alternativa práctica para reunir los básicos de mantenimiento."
        : "Para guardar y proteger joyas con un cuidado más completo.";
  }
  if (/medidor/.test(value)) {
    return tier === "budget"
      ? "Una forma accesible de comprobar la medida antes de elegir un anillo."
      : tier === "value"
        ? "Un conjunto útil para comparar tallas en casa con más precisión."
        : "Pensado para quien busca una herramienta más resistente y reutilizable.";
  }
  if (/acero inoxidable/.test(value)) return "Una alternativa resistente y accesible para usar a diario.";
  if (/chapad|bano oro|zirconitas/.test(value)) return "Una opción asequible para priorizar el diseño y el acabado visual.";
  if (/plata 925|plata de ley/.test(value)) {
    return tier === "value"
      ? "Una alternativa equilibrada para quien busca un material precioso sin elevar demasiado el presupuesto."
      : "Una opción de plata para comparar diseño, medidas y composición antes de decidir.";
  }
  if (/oro 9k|oro 14k/.test(value)) return "Permite priorizar oro macizo con una inversión más contenida que en 18 quilates.";
  if (/oro 18k/.test(value)) return "Para quien busca una pieza de oro de mayor valor y un acabado más especial.";
  if (/oro vermeil/.test(value)) return "Una alternativa para buscar el aspecto del oro sobre una base de plata, revisando bien el acabado.";
  if (/perlas/.test(value)) {
    return tier === "premium"
      ? "Una opción de perlas de mayor presencia para un regalo o una ocasión especial."
      : "Una forma de comparar tipo de perla, cierre y longitud según el uso.";
  }
  if (/tungsteno/.test(value)) {
    return tier === "premium"
      ? "Para valorar un diseño con detalles de acabado, anchura y comodidad."
      : "Una opción para comparar formato, talla y composición de carburo de tungsteno.";
  }
  if (/piedras|diamante|moissanita/.test(value)) {
    return tier === "premium"
      ? "Para quien busca una piedra con más presencia y un acabado de mayor valor."
      : "Una alternativa para comparar piedra, engaste y material de la joya.";
  }
  return tier === "budget"
    ? "Una opción accesible para empezar a comparar estilos, medidas y acabados."
    : tier === "value"
      ? "Una alternativa equilibrada para valorar material, comodidad y uso real."
      : "Para quien busca un material o acabado con mayor protagonismo.";
}

function getLocalizedRecommendationContent(query: string, tier: SearchTier, locale: Exclude<Locale, "es">) {
  const title = humanizeSearchQuery(query);
  if (locale === "en") {
    return {
      title,
      description: tier === "budget"
        ? "An accessible option to compare styles, sizes and finishes."
        : tier === "value"
          ? "A balanced option to compare material, comfort and everyday use."
          : "For someone looking for a more special material or finish.",
    };
  }

  return {
    title,
    description: tier === "budget"
      ? "Uma opção acessível para comparar estilos, medidas e acabamentos."
      : tier === "value"
        ? "Uma alternativa equilibrada para comparar material, conforto e uso diário."
        : "Para quem procura um material ou acabamento mais especial.",
  };
}

function humanizeSearchQuery(query: string) {
  const replacements: Array<[RegExp, string]> = [
    [/pulsera nombres hijos/gi, "pulsera con nombres de hijos"],
    [/pulsera nombre mujer/gi, "pulsera con nombre para mujer"],
    [/pulsera coordenadas/gi, "pulsera con coordenadas"],
    [/pulsera tennis mujer/gi, "pulsera tennis para mujer"],
    [/pulsera grabada mujer/gi, "pulsera grabada para mujer"],
    [/joyas oro mujer/gi, "joyas de oro para mujer"],
    [/joyas plata mujer/gi, "joyas de plata para mujer"],
    [/pendientes mujer/gi, "pendientes para mujer"],
    [/anillo mujer/gi, "anillo para mujer"],
    [/anillo piedras naturales/gi, "anillo con piedras naturales"],
    [/anillo piedras preciosas/gi, "anillo con piedras preciosas"],
    [/collar mujer/gi, "collar para mujer"],
    [/collar inicial mujer/gi, "collar con inicial para mujer"],
    [/pulsera mujer/gi, "pulsera para mujer"],
    [/aros mujer/gi, "aros para mujer"],
    [/gargantilla mujer/gi, "gargantilla para mujer"],
    [/cruz oro mujer/gi, "cruz de oro para mujer"],
    [/anillo sello mujer/gi, "anillo sello para mujer"],
  ];
  let result = replacements.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), query.trim());
  const materials: Array<[RegExp, string]> = [
    [/ acero inoxidable$/i, " en acero inoxidable"],
    [/ plata sencillo$/i, " de plata de diseño sencillo"],
    [/ plata 925 piedras$/i, " de plata 925 con piedras"],
    [/ plata 925$/i, " de plata 925"],
    [/ oro 9k 14k$/i, " de oro de 9K o 14K"],
    [/ oro 18k$/i, " de oro de 18K"],
    [/ chapado oro$/i, " chapado en oro"],
    [/ zirconitas$/i, " con zirconitas"],
  ];
  const material = materials.find(([pattern]) => pattern.test(result));

  if (material) {
    result = result.replace(material[0], "") + material[1];
  }

  return result.charAt(0).toUpperCase() + result.slice(1);
}

function closestToMiddle<T extends { position: number; index: number }>(sections: T[], target: number) {
  return sections.reduce((best, section) => {
    const currentDistance = Math.abs(section.position - target);
    const bestDistance = Math.abs(best.position - target);
    return currentDistance < bestDistance || (currentDistance === bestDistance && section.index < best.index) ? section : best;
  });
}

function isDecisionSection(title: string) {
  return /(como (elegir|escoger|saber|medir|cuidar)|que (elegir|tener en cuenta|revisar)|cual (elegir|conviene)|material|metal|quilataje|talla|tamano|tipo|estilo|diferencia|compar|recomend|presupuesto|calidad|autentic|significa|prueba|cuidado)/.test(title);
}

function isClosingSection(title: string) {
  return /(preguntas frecuentes|faq|tambien te puede interesar|contenido relacionado|conclusion|resumen final|\bcta\b|recomendador|siguiente paso)/.test(title);
}

function getGuideSearchQueries(article: ArticleData): Record<SearchTier, string> {
  const canonicalSlug = article.originalSlug ?? article.slug;
  const topic = normalize(`${canonicalSlug} ${article.title}`);
  const subject = getSubject(article, topic);

  if (canonicalSlug === "oro-14k-18k-24k") return { budget: "joyas oro 9k", value: "joyas oro 14k", premium: "joyas oro 18k" };
  if (canonicalSlug === "como-saber-si-una-joya-es-de-oro") return { budget: "joya chapada oro", value: "joya oro 14k", premium: "joya oro 18k" };
  if (canonicalSlug === "como-saber-si-es-plata" || canonicalSlug === "plata-925") return { budget: "joya plata sencilla", value: "joya plata 925", premium: "joya plata 925 piedras" };
  if (canonicalSlug === "oro-laminado-chapado-bano") return { budget: "joyas chapadas oro", value: "joyas baño oro 18k", premium: "joyas oro vermeil 18k" };
  if (canonicalSlug === "oro-vermeil") return { budget: "joyas chapadas oro", value: "joyas oro vermeil plata 925", premium: "joyas oro vermeil 18k" };
  if (canonicalSlug === "piedras-preciosas") return { budget: "anillo piedras naturales plata 925", value: "anillo piedras naturales oro 14k", premium: "anillo piedras preciosas oro 18k" };
  if (/^(como-limpiar|como-cuidar|como-desenredar)/.test(canonicalSlug)) return { budget: "paño limpieza joyas", value: "kit limpieza joyas plata oro", premium: "estuche cuidado joyas profesional" };
  if (canonicalSlug === "como-saber-talla-anillo") return { budget: "medidor talla anillo", value: "kit medidor anillos", premium: "medidor anillos acero profesional" };
  if (canonicalSlug === "anillos-tungsteno") return { budget: "anillo tungsteno sencillo", value: "anillo tungsteno carburo", premium: "anillo tungsteno incrustacion" };
  if (canonicalSlug === "pulsera-tennis") return { budget: "pulsera tennis zirconitas", value: "pulsera tennis plata 925", premium: "pulsera tennis oro 18k" };
  if (canonicalSlug === "collares-conchas") return { budget: "collar conchas mujer", value: "collar conchas plata 925", premium: "collar conchas oro 18k" };
  if (canonicalSlug === "moissanita-vs-diamante" || canonicalSlug === "diamantes-rosados") {
    const gemstone = canonicalSlug === "diamantes-rosados" ? "diamante rosa" : "moissanita";
    return { budget: `anillo ${gemstone} plata 925`, value: `anillo ${gemstone} oro 14k`, premium: `anillo ${gemstone} oro 18k` };
  }
  if (/perla/.test(topic)) return { budget: "pendientes perlas agua dulce", value: "collar perlas cultivadas", premium: "collar perlas akoya" };
  if (/platino/.test(topic)) return { budget: "anillo color platino sencillo", value: "anillo platino moissanita", premium: "anillo platino diamante" };
  if (/tungsteno/.test(topic)) return { budget: "anillo tungsteno sencillo", value: "anillo tungsteno carburo", premium: "anillo tungsteno incrustacion" };
  if (/(oro 14k|oro 18k|oro 24k|oro blanco|oro rosa|oro vermeil|oro laminado|chapado|bano oro)/.test(topic)) {
    const goldSubject = getGoldSubject(subject, topic);
    return { budget: `${goldSubject} chapado oro`, value: `${goldSubject} oro 9k 14k`, premium: `${goldSubject} oro 18k` };
  }
  if (/(plata 925|plata de ley|anillos-plata|pendientes.*plata|pulseras-plata|cadenas-plata)/.test(topic)) return { budget: `${subject} plata sencillo`, value: `${subject} plata 925`, premium: `${subject} plata 925 piedras` };
  if (/(boda|novia|madrina|invitada)/.test(topic)) return { budget: `${subject} zirconitas`, value: `${subject} plata 925`, premium: `${subject} oro 18k` };
  if (/(bebe|primeriza|madre|mama|hijos|nietos)/.test(topic)) {
    const familySubject = canonicalSlug.includes("esclavas") ? "esclava bebe" : subject;
    return { budget: `${familySubject} acero inoxidable`, value: `${familySubject} plata 925`, premium: `${familySubject} oro 18k` };
  }
  if (/(regalar|regalo|pareja|cumpleanos|san valentin|aniversario|promesa)/.test(topic)) return { budget: `${subject} acero inoxidable`, value: `${subject} plata 925`, premium: `${subject} oro 18k` };
  return { budget: `${subject} acero inoxidable`, value: `${subject} plata 925`, premium: `${subject} oro 18k` };
}

function getSubject(article: ArticleData, topic: string) {
  const slug = article.originalSlug ?? article.slug;
  if (slug.includes("nombres-hijos")) return "pulsera nombres hijos";
  if (slug.includes("coordenadas")) return "pulsera coordenadas";
  if (slug.includes("grabada")) return "pulsera grabada mujer";
  if (slug.includes("infinito")) return "pulsera infinito mujer";
  if (slug.includes("pulsera-con-nombre")) return "pulsera nombre mujer";
  if (slug.includes("inicial")) return "collar inicial mujer";
  if (slug.includes("estrella")) return topic.includes("pendientes") ? "pendientes estrella" : "collar estrella mujer";
  if (slug.includes("sol")) return "collar sol mujer";
  if (slug.includes("luna")) return "collar luna mujer";
  if (slug.includes("cruz")) return "cruz mujer";
  if (slug.includes("sello")) return "anillo sello mujer";
  if (slug.includes("tennis")) return "pulsera tennis mujer";
  if (slug.includes("esclavas")) return "esclava bebe";
  if (slug.includes("gargantillas")) return "gargantilla mujer";
  if (slug.includes("aros")) return "aros mujer";
  if (slug.includes("cadena")) return "cadena mujer";
  if (slug.includes("collar") || slug.includes("cadena")) return "collar mujer";
  if (slug.includes("pulsera") || slug.includes("brazalete")) return "pulsera mujer";
  if (slug.includes("pendientes")) return "pendientes mujer";
  if (slug.includes("anillo")) return "anillo mujer";
  if (topic.includes("perla")) return "joyas perlas";
  if (topic.includes("oro")) return "joyas oro mujer";
  if (topic.includes("plata")) return "joyas plata mujer";
  return "joya mujer";
}

function getGoldSubject(subject: string, source: string) {
  if (source.includes("oro blanco")) return subject === "joyas oro mujer" ? "joyas oro blanco mujer" : subject.replace("mujer", "oro blanco mujer");
  if (source.includes("oro rosa")) return subject === "joyas oro mujer" ? "joyas oro rosa mujer" : subject.replace("mujer", "oro rosa mujer");
  return subject;
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
