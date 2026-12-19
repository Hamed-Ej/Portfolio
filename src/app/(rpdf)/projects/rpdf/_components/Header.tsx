"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { Button } from "./ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { GitHubIcon, RpdfMark, Wordmark } from "./Brand";
import { REPO_URL } from "../_lib/release";
import type { Locale, RpdfCopy } from "../_lib/content";

function LanguageSwitch({
  locale,
  onChange,
  copy,
}: {
  locale: Locale;
  onChange: (locale: Locale) => void;
  copy: RpdfCopy;
}) {
  return (
    <div className="rp-lang-switch" dir="ltr" role="group" aria-label={copy.meta.switchLabel}>
      <button
        type="button"
        className="rp-lang-btn"
        aria-pressed={locale === "en"}
        onClick={() => onChange("en")}
        lang="en"
      >
        EN
      </button>
      <button
        type="button"
        className="rp-lang-btn"
        aria-pressed={locale === "fa"}
        onClick={() => onChange("fa")}
        lang="fa"
      >
        فا
      </button>
    </div>
  );
}

function ThemeToggle({ copy }: { copy: RpdfCopy }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={copy.meta.themeLabel}
      title={copy.meta.themeLabel}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="rp-icon-btn"
    >
      <Sun className="hidden size-[17px] dark:block" aria-hidden="true" />
      <Moon className="size-[17px] dark:hidden" aria-hidden="true" />
    </Button>
  );
}

export function Header({
  locale,
  onLocaleChange,
  copy,
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  copy: RpdfCopy;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const dir = locale === "fa" ? "rtl" : "ltr";
  const mobileLinks = [
    copy.nav.links[0],
    copy.nav.inside,
    copy.nav.links[1],
    copy.nav.links[2],
    copy.nav.links[3],
  ];

  return (
    <header className="rp-header">
      <div className="rp-navbar">
        <a
          href="#top"
          aria-label={copy.nav.home}
          className="flex shrink-0 items-center gap-2.5 rounded-[8px]"
        >
          <RpdfMark className="size-8" />
          <Wordmark />
          <span className="rp-version-tag">{copy.nav.version}</span>
        </a>

        <nav aria-label={copy.nav.primaryNav} className="hidden flex-1 justify-center lg:flex">
          <ul className="flex items-center gap-0.5">
            {copy.nav.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="rp-nav-link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ms-auto hidden items-center gap-2 lg:flex">
          <LanguageSwitch locale={locale} onChange={onLocaleChange} copy={copy} />
          <ThemeToggle copy={copy} />
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rp-github-link"
          >
            <GitHubIcon className="size-4" />
            {copy.nav.github}
            <span className="sr-only">{copy.meta.newTab}</span>
          </a>
          <Button asChild size="sm" className="rp-nav-cta ms-1">
            <a href="#download">
              {copy.nav.download}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </Button>
        </div>

        <div className="ms-auto flex items-center gap-1.5 lg:hidden">
          <LanguageSwitch locale={locale} onChange={onLocaleChange} copy={copy} />
          <ThemeToggle copy={copy} />

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={copy.meta.openMenu}
                  className="rp-icon-btn"
                />
              }
            >
              <Menu className="size-[19px]" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side={dir === "rtl" ? "left" : "right"} className="rp-mobile-sheet gap-0">
              <div className="flex items-center justify-between gap-4">
                <SheetTitle className="flex items-center gap-2.5 text-base font-medium">
                  <RpdfMark className="size-8" />
                  <span className="flex items-center gap-2">
                    <Wordmark className="text-[22px]" />
                    <span className="rp-version-tag">{copy.nav.version}</span>
                  </span>
                </SheetTitle>
                <SheetDescription className="sr-only">{copy.nav.mobileNav}</SheetDescription>
                <SheetClose
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={copy.meta.closeMenu}
                      className="rp-icon-btn"
                    />
                  }
                >
                  <X className="size-[19px]" aria-hidden="true" />
                </SheetClose>
              </div>

              <nav aria-label={copy.nav.mobileNav} className="mt-10 flex-1">
                <ul className="flex flex-col">
                  {mobileLinks.map((link, index) => (
                    <li key={link.href} className="border-b border-border">
                      <a
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className="rp-mobile-link"
                      >
                        {link.label}
                        <span className="font-mono text-[11px] font-normal text-muted-foreground">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </a>
                    </li>
                  ))}
                  <li className="border-b border-border">
                    <a
                      href={REPO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileOpen(false)}
                      className="rp-prose flex items-center gap-2.5 py-5 text-[15px] text-muted-foreground transition-colors duration-200 hover:text-foreground"
                    >
                      <GitHubIcon className="size-4" />
                      {copy.nav.github}
                      <span className="sr-only">{copy.meta.newTab}</span>
                    </a>
                  </li>
                </ul>
              </nav>

              <div className="mt-8 flex flex-col gap-3">
                <Button asChild size="lg" onClick={() => setMobileOpen(false)}>
                  <a href="#download">
                    {copy.hero.download}
                    <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                  </a>
                </Button>
                <p className="text-center text-xs text-muted-foreground">{copy.nav.mobileNote}</p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
