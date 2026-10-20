import type { Locale } from "@/lib/i18n";

export const EDITORIAL_REVIEW_DATE = "2026-10-20";

export const editorialDetails: Record<
  Locale,
  {
    authorName: string;
    title: string;
    updatedLabel: string;
    methodologyLabel: string;
    methodology: string;
    aboutPath: string;
  }
> = {
  es: {
    authorName: "Joyas.ai",
    title: "Sobre este contenido",
    updatedLabel: "Última actualización: 20 de octubre de 2026",
    methodologyLabel: "Nota",
    methodology:
      "Esta guía es informativa. Confirma composición, medidas, precio, disponibilidad, garantía y condiciones de compra con el vendedor antes de decidir.",
    aboutPath: "/sobre-joyas-ai",
  },
  "pt-BR": {
    authorName: "Joyas.ai",
    title: "Sobre este conteúdo",
    updatedLabel: "Última atualização: 20 de outubro de 2026",
    methodologyLabel: "Nota",
    methodology:
      "Este guia é informativo. Confirme composição, medidas, preço, disponibilidade, garantia e condições de compra com o vendedor antes de decidir.",
    aboutPath: "/pt-br/sobre-joyas-ai",
  },
  en: {
    authorName: "Joyas.ai",
    title: "About this content",
    updatedLabel: "Last updated: October 20, 2026",
    methodologyLabel: "Note",
    methodology:
      "This guide is informational. Confirm composition, measurements, price, availability, warranty and purchase terms with the seller before deciding.",
    aboutPath: "/en/about-joyas-ai",
  },
};

export function getOpenGraphImagePath(locale: Locale) {
  if (locale === "pt-BR") {
    return "/pt-br/opengraph-image";
  }

  if (locale === "en") {
    return "/en/opengraph-image";
  }

  return "/opengraph-image";
}
