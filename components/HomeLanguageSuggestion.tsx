"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Locale } from "@/lib/i18n";
import {
  detectLocaleFromAcceptLanguage,
  isSupportedLocale,
  LANGUAGE_COOKIE_MAX_AGE,
  LANGUAGE_COOKIE_NAME,
  localePath,
} from "@/lib/language-preference";

function getPreferredLocale(): Locale {
  const saved = document.cookie
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${LANGUAGE_COOKIE_NAME}=`))
    ?.slice(LANGUAGE_COOKIE_NAME.length + 1);

  return isSupportedLocale(saved)
    ? saved
    : detectLocaleFromAcceptLanguage(navigator.languages.join(","));
}

function subscribe() {
  return () => {};
}

function getServerLocale(): Locale {
  return "es";
}

export default function HomeLanguageSuggestion() {
  // Read the preference after hydration instead of redirecting visitors or search crawlers.
  const locale = useSyncExternalStore(subscribe, getPreferredLocale, getServerLocale);
  if (locale === "es") return null;

  return (
    <aside lang={locale} className="border-b border-[#ead8b3] bg-white/70 px-5 py-2 text-center text-sm text-[#63584c]">
      {locale === "pt-BR" ? "Prefere português? " : "Prefer English? "}
      <Link
        href={localePath(locale)}
        hrefLang={locale}
        onClick={() => {
          document.cookie = `${LANGUAGE_COOKIE_NAME}=${locale}; Max-Age=${LANGUAGE_COOKIE_MAX_AGE}; Path=/; SameSite=Lax`;
        }}
        className="rounded font-semibold text-[#7a540f] underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b97a05]"
      >
        {locale === "pt-BR" ? "Ver Joyas.ai em português" : "View Joyas.ai in English"}
      </Link>
    </aside>
  );
}
