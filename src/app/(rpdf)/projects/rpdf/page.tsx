import type { ReactNode } from "react";
import Image from "next/image";
import { RpdfMark } from "./_components/RpdfMark";
import { MobileNav } from "./_components/MobileNav";
import { DownloadMenu } from "./_components/DownloadMenu";
import { ScreenshotLightbox } from "./_components/ScreenshotLightbox";
import { DeepDives } from "./_components/DeepDives";
import { ShortcutsBrowser } from "./_components/ShortcutsBrowser";
import { GoodToKnow } from "./_components/GoodToKnow";
import { CopyButton } from "./_components/CopyButton";
import {
  CheckIcon,
  FocusIcon,
  FolderOpenIcon,
  FitWidthIcon,
  GitHubIcon,
  GridIcon,
  KeyboardIcon,
  ListIcon,
  MinusIcon,
  PageIcon,
  SearchIcon,
  ZoomIcon,
  ArrowUpRightIcon,
} from "./_components/icons";
import {
  CHECKSUMS_URL,
  DESIGN_URL,
  INSTALLER,
  ISSUES_URL,
  LATEST_RELEASE_URL,
  LICENSE_URL,
  README_URL,
  RELEASE_NOTES_URL,
  RELEASES_URL,
  REPO_URL,
  SCREENSHOT_ALT,
  STANDALONE,
  VERIFY_COMMAND,
} from "./_lib/release";

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#performance", label: "Performance" },
  { href: "#shortcuts", label: "Shortcuts" },
  { href: "#download", label: "Download" },
];

const FEATURES: { title: string; copy: string; icon: ReactNode }[] = [
  {
    title: "Truly native",
    copy: "A GPU-rendered workspace built on GPUI — no WebView, no bundled Chromium, no system PDF libraries.",
    icon: <GridIcon className="h-5 w-5" />,
  },
  {
    title: "Sharp at every scale",
    copy: "Pages rasterize as exact-scale tiles, so text stays crisp at every zoom level.",
    icon: <FitWidthIcon className="h-5 w-5" />,
  },
  {
    title: "Smooth, anchored zoom",
    copy: "Zoom eases between scales while keeping your place. Wheel zoom anchors at the pointer. Presets from 50% to 400%, fit width, fit page, or custom entry.",
    icon: <ZoomIcon className="h-5 w-5" />,
  },
  {
    title: "Tabs & drag-and-drop",
    copy: "Open PDFs from the picker, the command line, or drop them straight onto the window. Each tab keeps its own page, zoom, and search state.",
    icon: <FolderOpenIcon className="h-5 w-5" />,
  },
  {
    title: "A sidebar for the whole document",
    copy: "Pages, Outline, Bookmarks, and Search in one resizable rail. Thumbnails frame the current page in orange and jump on click.",
    icon: <ListIcon className="h-5 w-5" />,
  },
  {
    title: "Search & copy",
    copy: "Full-text search with live results and amber highlights. Drag, double-click, or triple-click to select text and copy it as plain text.",
    icon: <SearchIcon className="h-5 w-5" />,
  },
  {
    title: "Four page themes",
    copy: "Normal, Dim, Dark, and Sepia for the page and thumbnails — the interface stays consistent.",
    icon: <PageIcon className="h-5 w-5" />,
  },
  {
    title: "Focus & fullscreen",
    copy: "Windowed focus mode hides the chrome but keeps the title bar. Presentation fullscreen leaves only the page.",
    icon: <FocusIcon className="h-5 w-5" />,
  },
  {
    title: "Keyboard-first",
    copy: "Navigate, zoom, search, bookmark, toggle the sidebar, and switch themes without reaching for the mouse.",
    icon: <KeyboardIcon className="h-5 w-5" />,
  },
];

const PERFORMANCE: { title: string; copy: string }[] = [
  {
    title: "Off the UI thread, on demand.",
    copy: "Pages render as exact-scale tiles on persistent worker pools; finished tiles arrive in coalesced batches.",
  },
  {
    title: "Cheap frames.",
    copy: "Cached layouts, shared strings, embedded icons, and idle-frame skipping keep chrome work small.",
  },
  {
    title: "Bounded memory.",
    copy: "LRU caches, lazy text extraction, trimmed search indexes, and immediate texture release when a tab closes.",
  },
  {
    title: "Fast pixel work.",
    copy: "Page themes derive from cached light pixels with lookup tables and direct BGRA swizzles.",
  },
  {
    title: "Small release binary.",
    copy: "Thin LTO and symbol stripping keep the Windows executable around 22 MB.",
  },
];

const TECH_CHIPS: { label: string; href?: string }[] = [
  { label: "Rust 2024" },
  { label: "GPUI 0.3", href: "https://gpui.rs" },
  { label: "hayro", href: "https://github.com/LaurenzV/hayro" },
  { label: "Geist" },
  { label: "Inno Setup 6", href: "https://jrsoftware.org/isinfo.php" },
];

const RESOURCE_LINKS = [
  { label: "GitHub repository", href: REPO_URL },
  { label: "Issue tracker", href: ISSUES_URL },
  { label: "Releases", href: RELEASES_URL },
  { label: "README", href: README_URL },
  { label: "Design system", href: DESIGN_URL },
  { label: "Release notes", href: RELEASE_NOTES_URL },
];

const FOOTER_COLUMNS: {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
}[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Download", href: "#download" },
      { label: "Shortcuts", href: "#shortcuts" },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "GitHub", href: REPO_URL, external: true },
      { label: "Releases", href: RELEASES_URL, external: true },
      { label: "Issues", href: ISSUES_URL, external: true },
      { label: "License", href: LICENSE_URL, external: true },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "README", href: README_URL, external: true },
      { label: "Design system", href: DESIGN_URL, external: true },
      { label: "Release notes", href: RELEASE_NOTES_URL, external: true },
    ],
  },
];

function ExternalLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function SectionHeading({
  id,
  title,
  children,
  className = "",
}: {
  id: string;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <h2
        id={id}
        className="max-w-2xl text-[30px] leading-[1.12] font-semibold tracking-[-0.03em] text-balance text-ink sm:text-4xl lg:text-[42px]"
      >
        {title}
      </h2>
      {children ? (
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-[17px]">
          {children}
        </p>
      ) : null}
    </div>
  );
}

export default function RpdfPage() {
  return (
    <div id="top" className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only rounded-control bg-accent px-4 py-2 text-sm font-medium text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-hairline bg-canvas">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <a
            href="#top"
            aria-label="rPDF, back to top"
            className="flex shrink-0 items-center gap-2.5 rounded-[7px]"
          >
            <RpdfMark className="h-7 w-7" />
            <span className="text-[19px] font-semibold tracking-[-0.02em] text-ink">rPDF</span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-[6px] text-sm text-muted transition-colors duration-150 hover:text-ink"
              >
                {link.label}
              </a>
            ))}
            <ExternalLink
              href={REPO_URL}
              className="inline-flex items-center gap-1.5 rounded-[6px] text-sm text-muted transition-colors duration-150 hover:text-ink"
            >
              <GitHubIcon className="h-4 w-4" />
              GitHub
            </ExternalLink>
          </nav>

          <div className="flex items-center gap-2.5">
            <a href="#download" className="rpdf-btn rpdf-btn-primary hidden h-11 min-h-0 px-4 text-sm sm:inline-flex">
              Download
            </a>
            <MobileNav />
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        {/* Hero */}
        <section aria-labelledby="hero-title" className="border-b border-hairline">
          <div className="mx-auto max-w-6xl px-5 pt-14 pb-14 sm:px-8 sm:pt-20 sm:pb-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-control border border-hairline bg-titlebar px-3 py-1.5 text-[13px] leading-none text-muted">
                <span className="font-medium text-ink">v0.0.1</span>
                <span aria-hidden="true">·</span>
                <span>Windows 10/11 x64</span>
                <span aria-hidden="true">·</span>
                <span>MIT</span>
              </p>

              <h1
                id="hero-title"
                className="mt-6 text-[42px] leading-[1.02] font-semibold tracking-[-0.04em] text-balance text-ink sm:text-[60px] lg:text-[70px]"
              >
                A quiet place to read PDFs.
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-[1.65] text-muted sm:text-lg">
                rPDF is a fast, minimal, native PDF reader for Windows — built in Rust with GPUI
                and hayro.{" "}
                <span className="text-ink">
                  No WebView. No bundled Chromium. No system PDF libraries.
                </span>{" "}
                Just a GPU-rendered window and a pure-Rust rasterizer.
              </p>

              <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <DownloadMenu align="start" />
                <ExternalLink
                  href={REPO_URL}
                  className="rpdf-btn rpdf-btn-secondary"
                >
                  <GitHubIcon className="h-4 w-4" />
                  View on GitHub
                </ExternalLink>
              </div>

              <p className="mt-5 text-[13px] leading-relaxed text-muted">
                Free &amp; open source · MIT · ~8.1 MB installer · ~22 MB executable
              </p>
            </div>

            <figure className="mt-12 sm:mt-16">
              <div className="rounded-panel border border-hairline bg-titlebar p-1.5 sm:p-2">
                <div
                  role="region"
                  aria-label="rPDF screenshot. Scroll horizontally to pan on small screens."
                  tabIndex={0}
                  className="overflow-x-auto overscroll-x-contain rounded-page border border-hairline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:overflow-visible"
                >
                  <Image
                    src="/projects/rpdf/screenshot.png"
                    alt={SCREENSHOT_ALT}
                    width={1360}
                    height={850}
                    priority
                    sizes="(max-width: 768px) 760px, (max-width: 1216px) 100vw, 1088px"
                    className="block h-auto w-[760px] max-w-none md:w-full"
                  />
                </div>
              </div>
              <figcaption className="mt-3 flex flex-col gap-3 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
                <span>
                  rPDF v0.0.1 reading the QOI specification in its dark theme. On phones, drag the
                  screenshot sideways or open the full-size view.
                </span>
                <ScreenshotLightbox />
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Facts strip */}
        <section aria-label="rPDF at a glance" className="border-b border-hairline bg-titlebar">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-hairline lg:grid-cols-4">
            {[
              { value: "~22 MB", label: "Release executable" },
              { value: "100% native", label: "GPU-rendered UI" },
              { value: "0", label: "WebViews or bundled browsers" },
              { value: "MIT", label: "Free and open source" },
            ].map((fact) => (
              <div key={fact.label} className="flex flex-col gap-1.5 bg-titlebar px-5 py-6 sm:px-7">
                <dt className="text-[13px] text-muted">{fact.label}</dt>
                <dd className="text-2xl font-semibold tracking-[-0.02em] text-ink">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Problem / solution */}
        <section aria-labelledby="problem-title" className="border-b border-hairline">
          <div className="mx-auto grid grid-cols-1 max-w-6xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-16">
            <div>
              <SectionHeading id="problem-title" title="PDF readers shouldn't feel like browsers.">
                Most PDF readers today ship a browser inside an app. rPDF takes the opposite
                approach: a native GPU-rendered interface and a pure-Rust PDF rasterizer, in a
                release executable around 22 MB. It opens PDFs from disk, stays out of the way, and
                puts the page first.
              </SectionHeading>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-panel border border-hairline bg-titlebar p-5 sm:p-6">
                <p className="text-[15px] font-medium text-muted">A browser inside an app</p>
                <p className="mt-1 text-xs text-muted">The usual route</p>
                <ul className="mt-5 space-y-3 border-t border-hairline pt-4 text-sm text-muted">
                  {[
                    "A bundled web engine and runtime",
                    "Browser process and WebView layers",
                    "Pages drawn through web technology",
                  ].map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <MinusIcon className="mt-0.5 h-4 w-4 shrink-0 text-muted/70" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-panel border border-hairline bg-titlebar p-5 sm:p-6">
                <p className="text-[15px] font-medium text-ink">rPDF</p>
                <p className="mt-1 text-xs text-accent-text">Native from the window down</p>
                <ul className="mt-5 space-y-3 border-t border-hairline pt-4 text-sm text-ink">
                  {[
                    "Native Rust executable, around 22 MB",
                    "GPU-rendered with GPUI, no WebView",
                    "Pages rasterized by hayro, a pure-Rust PDF engine",
                  ].map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" aria-labelledby="features-title" className="border-b border-hairline">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
            <SectionHeading id="features-title" title="A full reading workflow, without the bloat.">
              v0.0.1 focuses on the things you do with a PDF every day: open it, read it, find
              something, and get back to where you were.
            </SectionHeading>

            <ul className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <li
                  key={feature.title}
                  className="rounded-panel border border-hairline bg-titlebar p-5 transition-colors duration-150 hover:border-surface-raised sm:p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-hairline bg-surface text-accent-text">
                    {feature.icon}
                  </span>
                  <h3 className="mt-4 text-[17px] leading-snug font-medium text-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{feature.copy}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Deep dives */}
        <section id="deep-dives" aria-labelledby="deep-title" className="border-b border-hairline">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
            <SectionHeading id="deep-title" title="Designed around the page.">
              Three details you notice as soon as you open a document. Everything shown here is
              cropped from the real rPDF v0.0.1 window.
            </SectionHeading>
            <div className="mt-8 sm:mt-10">
              <DeepDives />
            </div>
          </div>
        </section>

        {/* Performance */}
        <section
          id="performance"
          aria-labelledby="performance-title"
          className="border-b border-hairline"
        >
          <div className="mx-auto grid grid-cols-1 max-w-6xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div>
              <SectionHeading
                id="performance-title"
                title="Small, fast, and engineered to stay that way."
              >
                The details behind the ~22 MB executable. No benchmarks, no invented numbers — just
                how rPDF is put together.
              </SectionHeading>

              <div className="mt-8">
                <h3 className="text-[13px] font-medium text-muted">Built with</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {TECH_CHIPS.map((chip) => (
                    <li key={chip.label}>
                      {chip.href ? (
                        <ExternalLink
                          href={chip.href}
                          className="inline-flex items-center gap-1.5 rounded-[7px] border border-hairline bg-titlebar px-3 py-1.5 text-[13px] text-ink transition-colors duration-150 hover:border-surface-raised hover:bg-surface"
                        >
                          {chip.label}
                          <ArrowUpRightIcon className="h-3.5 w-3.5 text-muted" />
                        </ExternalLink>
                      ) : (
                        <span className="inline-flex items-center rounded-[7px] border border-hairline bg-titlebar px-3 py-1.5 text-[13px] text-ink">
                          {chip.label}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <ul className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2">
              {PERFORMANCE.map((item) => (
                <li key={item.title} className="border-t border-hairline pt-4">
                  <h3 className="text-base font-medium text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.copy}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Shortcuts */}
        <section id="shortcuts" aria-labelledby="shortcuts-title" className="border-b border-hairline">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
            <SectionHeading
              id="shortcuts-title"
              title="Built for the keyboard. Everything is one shortcut away."
            >
              Filter by group or search by action or key. The list below covers every shortcut in
              rPDF v0.0.1.
            </SectionHeading>

            <div className="mt-8 sm:mt-10">
              <ShortcutsBrowser />
            </div>

            <p className="mt-8 max-w-3xl border-t border-hairline pt-6 text-sm leading-relaxed text-muted">
              The page field accepts a number and jumps on{" "}
              <kbd className="rpdf-kbd">Enter</kbd> (the first digit replaces the shown page).{" "}
              <span className="text-ink">Enter zoom…</span> in the zoom dropdown accepts a custom
              percentage the same way.
            </p>
          </div>
        </section>

        {/* Download */}
        <section id="download" aria-labelledby="download-title" className="border-b border-hairline">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16">
              <div>
                <h2
                  id="download-title"
                  className="max-w-xl text-[30px] leading-[1.12] font-semibold tracking-[-0.03em] text-balance text-ink sm:text-4xl lg:text-[42px]"
                >
                  Download rPDF v0.0.1
                </h2>
                <p className="mt-4 text-xl font-medium tracking-[-0.01em] text-accent-text sm:text-2xl">
                  Read something quietly.
                </p>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-muted sm:text-[17px]">
                  A fast, minimal, native PDF reader for Windows 10 and 11. Free and open source
                  under the MIT License.
                </p>

                <div className="mt-8 flex max-w-md flex-col gap-3">
                  <ExternalLink
                    href={INSTALLER.url}
                    className="flex min-h-[56px] w-full flex-col justify-center gap-1 rounded-control bg-accent px-5 py-3 text-on-accent transition-colors duration-150 hover:bg-accent-hover active:bg-accent-active"
                  >
                    <span className="flex items-center gap-2 text-[15px] font-medium">
                      Download installer
                    </span>
                    <span className="font-mono text-xs text-on-accent/80">
                      {INSTALLER.name} · {INSTALLER.size}
                    </span>
                  </ExternalLink>

                  <ExternalLink
                    href={STANDALONE.url}
                    className="flex min-h-[56px] w-full flex-col justify-center gap-1 rounded-control border border-hairline px-5 py-3 text-ink transition-colors duration-150 hover:border-surface-raised hover:bg-surface"
                  >
                    <span className="text-[15px] font-medium">Standalone executable</span>
                    <span className="font-mono text-xs text-muted">
                      {STANDALONE.name} · {STANDALONE.size}
                    </span>
                  </ExternalLink>
                </div>

                <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                  <ExternalLink
                    href={CHECKSUMS_URL}
                    className="text-accent-text underline-offset-4 hover:underline"
                  >
                    SHA-256 checksums
                  </ExternalLink>
                  <span aria-hidden="true" className="text-muted">
                    ·
                  </span>
                  <ExternalLink
                    href={RELEASE_NOTES_URL}
                    className="text-accent-text underline-offset-4 hover:underline"
                  >
                    Release notes
                  </ExternalLink>
                  <span aria-hidden="true" className="text-muted">
                    ·
                  </span>
                  <ExternalLink
                    href={LATEST_RELEASE_URL}
                    className="text-muted underline-offset-4 hover:text-ink hover:underline"
                  >
                    Latest release
                  </ExternalLink>
                </p>

                <p className="mt-5 text-[13px] leading-relaxed text-muted">
                  MIT licensed · Source on GitHub · No account required. rPDF is a local-first
                  Windows app; it never asks you to sign in.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <div className="rounded-panel border border-hairline bg-titlebar p-5 sm:p-6">
                  <h3 className="text-base font-medium text-ink">Install and uninstall</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Requires Windows 10 or Windows 11, 64-bit. No additional runtime is needed.
                  </p>
                  <ol className="mt-5 list-decimal space-y-3 border-t border-hairline pt-5 pl-5 text-sm leading-relaxed text-muted marker:font-mono marker:text-accent-text">
                    <li>
                      Run{" "}
                      <code className="font-mono text-[13px] break-all text-ink">
                        {INSTALLER.name}
                      </code>
                      . Installs per-user to{" "}
                      <code className="font-mono text-[13px] break-all text-ink">
                        %LOCALAPPDATA%\Programs\rPDF
                      </code>{" "}
                      — no administrator prompt required.
                    </li>
                    <li>Adds a Start Menu shortcut and an optional Desktop shortcut.</li>
                    <li>
                      Registers <code className="font-mono text-[13px] text-ink">rpdf.exe</code>{" "}
                      under Windows App Paths.
                    </li>
                    <li>Uninstall any time from Settings → Apps.</li>
                  </ol>
                </div>

                <div className="rounded-panel border border-hairline bg-titlebar p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-base font-medium text-ink">Verify the download</h3>
                    <ExternalLink
                      href={CHECKSUMS_URL}
                      className="font-mono text-xs text-accent-text underline-offset-4 hover:underline"
                    >
                      SHA256SUMS.txt
                    </ExternalLink>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Compare the SHA-256 hash of the file you downloaded with the value below.
                  </p>

                  <dl className="mt-5 space-y-4 border-t border-hairline pt-5">
                    <div>
                      <dt className="font-mono text-xs text-muted">{INSTALLER.name}</dt>
                      <dd className="mt-2 flex items-start gap-2">
                        <code className="min-w-0 flex-1 rounded-[6px] border border-hairline bg-canvas px-3 py-2 font-mono text-xs leading-relaxed break-all text-ink">
                          {INSTALLER.sha256}
                        </code>
                        <CopyButton
                          value={INSTALLER.sha256}
                          label="Copy installer SHA-256 checksum"
                        />
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-xs text-muted">{STANDALONE.name}</dt>
                      <dd className="mt-2 flex items-start gap-2">
                        <code className="min-w-0 flex-1 rounded-[6px] border border-hairline bg-canvas px-3 py-2 font-mono text-xs leading-relaxed break-all text-ink">
                          {STANDALONE.sha256}
                        </code>
                        <CopyButton
                          value={STANDALONE.sha256}
                          label="Copy standalone SHA-256 checksum"
                        />
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-medium text-muted">PowerShell</p>
                      <CopyButton value={VERIFY_COMMAND} label="Copy PowerShell verification command" />
                    </div>
                    <pre className="mt-2 overflow-x-auto rounded-[6px] border border-hairline bg-canvas px-3 py-2.5 font-mono text-xs leading-relaxed text-ink">
                      <code>{VERIFY_COMMAND}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Good to know */}
        <section aria-labelledby="limits-title" className="border-b border-hairline">
          <div className="mx-auto grid grid-cols-1 max-w-6xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
            <SectionHeading id="limits-title" title="Good to know before you download.">
              rPDF v0.0.1 is an early public release. Here is what it does not do yet, so there
              are no surprises.
            </SectionHeading>
            <div>
              <GoodToKnow />
            </div>
          </div>
        </section>

        {/* Open source */}
        <section aria-labelledby="open-source-title">
          <div className="mx-auto grid grid-cols-1 max-w-6xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
            <div>
              <SectionHeading id="open-source-title" title="Open source, MIT licensed.">
                MIT licensed · Built with Rust · Contributions and feedback welcome.
              </SectionHeading>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
                Source code, design notes, and release history live on GitHub. Read it, build it,
                or open an issue — no account is needed to download or use rPDF.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ExternalLink href={REPO_URL} className="rpdf-btn rpdf-btn-secondary">
                  <GitHubIcon className="h-4 w-4" />
                  View on GitHub
                </ExternalLink>
                <ExternalLink href={ISSUES_URL} className="rpdf-btn rpdf-btn-secondary">
                  Report an issue
                </ExternalLink>
              </div>
            </div>

            <ul className="grid grid-cols-1 content-start gap-x-8 sm:grid-cols-2">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.label}>
                  <ExternalLink
                    href={link.href}
                    className="flex items-center justify-between gap-3 border-b border-hairline py-3.5 text-sm text-ink transition-colors duration-150 hover:text-accent-text"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-muted" />
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline bg-titlebar">
        <div className="mx-auto max-w-6xl px-5 pt-12 pb-8 sm:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,0.8fr))]">
            <div>
              <a href="#top" aria-label="rPDF, back to top" className="inline-flex items-center gap-2.5 rounded-[7px]">
                <RpdfMark className="h-7 w-7" />
                <span className="text-[19px] font-semibold tracking-[-0.02em] text-ink">rPDF</span>
              </a>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
                rPDF is a fast, minimal, native PDF reader for Windows, built in Rust with GPUI and
                hayro. Free and open source under the MIT License.
              </p>
            </div>

            {FOOTER_COLUMNS.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <p className="text-sm font-medium text-ink">{column.title}</p>
                <ul className="mt-3 space-y-2.5">
                  {column.links.map((link) =>
                    link.external ? (
                      <li key={link.label}>
                        <ExternalLink
                          href={link.href}
                          className="rounded-[6px] text-sm text-muted transition-colors duration-150 hover:text-ink"
                        >
                          {link.label}
                        </ExternalLink>
                      </li>
                    ) : (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          className="rounded-[6px] text-sm text-muted transition-colors duration-150 hover:text-ink"
                        >
                          {link.label}
                        </a>
                      </li>
                    ),
                  )}
                </ul>
              </nav>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-hairline pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 hamed · rPDF is released under the MIT License.</p>
            <p>
              <a href="#top" className="rounded-[6px] underline-offset-4 transition-colors duration-150 hover:text-ink hover:underline">
                Back to top
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
