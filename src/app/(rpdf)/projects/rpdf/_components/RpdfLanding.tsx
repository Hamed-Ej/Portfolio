"use client";

import { useEffect, useState } from "react";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { COPY, type Locale } from "../_lib/content";
import { Header } from "./Header";
import { Hero, MarqueeStrip, StatsRail } from "./Hero";
import { CraftSection } from "./CraftSection";
import { FeaturesSection } from "./FeaturesSection";
import { DeepDivesSection } from "./DeepDivesSection";
import { EngineeringSection } from "./EngineeringSection";
import { ShortcutsSection } from "./ShortcutsSection";
import { DownloadSection } from "./DownloadSection";
import { NotesSection } from "./NotesSection";
import { OpenSourceSection } from "./OpenSourceSection";
import { Footer } from "./Footer";
import { SmoothScroll } from "./SmoothScroll";

const STORAGE_KEY = "rpdf-locale";

export function RpdfLanding() {
  const [locale, setLocale] = useState<Locale>("en");
  const [hydrated, setHydrated] = useState(false);

  const copy = COPY[locale];

  useEffect(() => {
    let initial: Locale = "en";
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "fa" || stored === "en") initial = stored;
    } catch {
      // Storage can be unavailable in private or restricted contexts.
    }
    setLocale(initial);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const dir = locale === "fa" ? "rtl" : "ltr";
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dir;
    root.dataset.locale = locale;

    const applySeo = () => {
      document.title = copy.seo.title;
      const metaValues: [string, string][] = [
        ['meta[name="description"]', copy.seo.description],
        ['meta[name="keywords"]', copy.seo.keywords.join(", ")],
        ['meta[property="og:title"]', copy.seo.socialTitle],
        ['meta[property="og:description"]', copy.seo.socialDescription],
        ['meta[name="twitter:title"]', copy.seo.socialTitle],
        ['meta[name="twitter:description"]', copy.seo.socialDescription],
      ];
      for (const [selector, content] of metaValues) {
        for (const element of document.head.querySelectorAll<HTMLMetaElement>(selector)) {
          element.setAttribute("content", content);
        }
      }
    };

    applySeo();
    const raf = window.requestAnimationFrame(applySeo);
    const timer = window.setTimeout(applySeo, 150);

    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage failures; the language still applies for this visit.
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [copy, locale, hydrated]);

  const dir = locale === "fa" ? "rtl" : "ltr";

  return (
    <DirectionProvider direction={dir}>
      <div
        id="top"
        dir={dir}
        lang={locale}
        data-locale={locale}
        className="rpdf-shell flex min-h-screen flex-col bg-background"
      >
        <SmoothScroll />
        <a
          href="#main"
          className="sr-only rounded-[8px] bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[120]"
        >
          {copy.meta.skipToContent}
        </a>

        <Header locale={locale} onLocaleChange={setLocale} copy={copy} />

        <main id="main" className="flex-1">
          <Hero copy={copy} />
          <MarqueeStrip copy={copy} />
          <StatsRail copy={copy} />
          <CraftSection copy={copy} />
          <FeaturesSection copy={copy} />
          <DeepDivesSection copy={copy} locale={locale} />
          <EngineeringSection copy={copy} locale={locale} />
          <ShortcutsSection copy={copy} locale={locale} />
          <DownloadSection copy={copy} locale={locale} />
          <NotesSection copy={copy} />
          <OpenSourceSection copy={copy} />
        </main>

        <Footer copy={copy} />
      </div>
    </DirectionProvider>
  );
}
