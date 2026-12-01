"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Locale } from "./site";

export type Lang = Locale;

interface LangContextValue {
  lang: Lang;
  dir: "ltr" | "rtl";
  // Set by a page whose other-language version is not at the same route (a blog
  // article and its translation are separate posts); the header switch uses it.
  otherHref?: string;
  setOtherHref: (href?: string) => void;
}

const LangContext = createContext<LangContextValue | null>(null);

/**
 * Publishes the page's language to the components below it.
 *
 * The language is a property of the URL now, not of the visitor: /about is
 * English and /ar/about is Arabic, each served from its own root layout. That
 * replaces the previous arrangement, where the language lived in React state
 * and localStorage — which meant Arabic existed only after JavaScript ran, so
 * every Arabic page was invisible to search engines and impossible to link to.
 *
 * There is no toggle function here any more. Switching language is a
 * navigation, and the header does it with a link.
 */
export function LanguageProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const dir = lang === "ar" ? "rtl" : "ltr";
  const [otherHref, setOtherHref] = useState<string>();
  return <LangContext.Provider value={{ lang, dir, otherHref, setOtherHref }}>{children}</LangContext.Provider>;
}

/** Points the header's language switch at this page's translation while it is shown. */
export function OtherLanguageHref({ href }: { href: string }) {
  const ctx = useContext(LangContext);
  const set = ctx?.setOtherHref;
  useEffect(() => { set?.(href); return () => set?.(undefined); }, [set, href]);
  return null;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}
