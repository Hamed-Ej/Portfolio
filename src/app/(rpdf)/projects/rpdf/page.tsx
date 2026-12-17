import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight, Download } from "lucide-react";
import { RpdfMark } from "./_components/RpdfMark";
import { MobileNav } from "./_components/MobileNav";
import { DownloadMenu } from "./_components/DownloadMenu";
import { ScreenshotLightbox } from "./_components/ScreenshotLightbox";
import { DeepDives } from "./_components/DeepDives";
import { ShortcutsBrowser } from "./_components/ShortcutsBrowser";
import { GoodToKnow } from "./_components/GoodToKnow";
import { CopyButton } from "./_components/CopyButton";
import { ScrollProgress } from "./_components/ScrollProgress";
import { Reveal } from "./_components/Reveal";
import { StatCounter } from "./_components/StatCounter";
import {
  CheckIcon,
  FocusIcon,
  FolderOpenIcon,
  FitWidthIcon,
  FullscreenIcon,
  GitHubIcon,
  GridIcon,
  KeyboardIcon,
  ListIcon,
  MinusIcon,
  PageIcon,
  PlusIcon,
  SearchIcon,
  ZoomIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
} from "./_components/icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spotlight } from "@/components/ui/spotlight";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { BackgroundBeamsWithCollision } from "@/components/ui/background-beams-with-collision";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { InfiniteMovingCards } from "@/components/ui/infinite-moving-cards";
import { TracingBeam } from "@/components/ui/tracing-beam";
import { Meteors } from "@/components/ui/meteors";
import { MovingBorderButton } from "@/components/ui/moving-border";
import { cn } from "@/lib/utils";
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

const PAGE_THEMES = [
  { name: "Normal", color: "#F3ECE4" },
  { name: "Dim", color: "#C7B9A8" },
  { name: "Dark", color: "#2D251E" },
  { name: "Sepia", color: "#D8B98C" },
];

const FEATURES: {
  title: string;
  copy: string;
  icon: ReactNode;
  header?: ReactNode;
  className?: string;
  glow?: boolean;
}[] = [
  {
    title: "Native architecture",
    copy: "A GPU-rendered interface built with GPUI. No WebView, bundled Chromium, or system PDF libraries.",
    icon: <GridIcon className="size-5" />,
    glow: true,
    className: "sm:col-span-2 lg:col-span-4",
    header: (
      <div className="grid h-[128px] grid-cols-3 divide-x divide-hairline">
        {[
          ["0", "WebViews"],
          ["0", "Bundled Chromium"],
          ["0", "System PDF libraries"],
        ].map(([count, label]) => (
          <div
            key={label}
            className="flex flex-col items-center justify-center gap-1.5 px-2 text-center"
          >
            <span className="text-gradient-warm text-4xl leading-none font-semibold tracking-[-0.04em] sm:text-5xl">
              {count}
            </span>
            <span className="font-mono text-[10px] leading-snug tracking-[0.14em] text-muted uppercase sm:text-[10.5px]">
              {label}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "High-resolution rendering",
    copy: "Pages are rendered using tiles at the required scale, keeping text and graphics sharp across different zoom levels.",
    icon: <FitWidthIcon className="size-5" />,
    className: "lg:col-span-2",
    header: (
      <div className="flex h-[128px] flex-col items-center justify-center gap-3 px-4 py-6">
        <div className="flex items-baseline gap-2.5 font-semibold tracking-[-0.03em] sm:gap-3">
          <span className="text-lg text-muted/60 sm:text-xl">50%</span>
          <span className="text-2xl text-muted sm:text-3xl">100%</span>
          <span className="text-gradient-warm text-3xl sm:text-[38px]">400%</span>
        </div>
        <div
          aria-hidden="true"
          className="h-[3px] w-36 rounded-full bg-gradient-to-r from-hairline via-accent to-highlight sm:w-44"
        />
      </div>
    ),
  },
  {
    title: "Precise zoom controls",
    copy: "Zoom from 50% to 400%, use Fit Width or Fit Page, or enter a custom value. Zoom remains anchored to your reading position.",
    icon: <ZoomIcon className="size-5" />,
    className: "lg:col-span-2",
    header: (
      <div className="relative flex h-[128px] items-center justify-center overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute size-24 rounded-full border border-dashed border-accent/25"
        />
        <div
          aria-hidden="true"
          className="absolute size-16 rounded-full border border-accent/40 bg-accent/[0.07] shadow-[0_0_46px_-8px_rgba(255,122,26,0.7)]"
        />
        <span className="text-gradient-accent relative text-2xl font-semibold tracking-[-0.03em]">
          125%
        </span>
        <span className="rpdf-kbd rpdf-kbd-accent absolute top-3 right-3 z-10 text-[10px]">
          Ctrl + Wheel
        </span>
      </div>
    ),
  },
  {
    title: "Tabs and drag-and-drop",
    copy: "Open documents in separate tabs using the file picker, command line, or drag-and-drop. Each tab maintains its own page, zoom level, and search state.",
    icon: <FolderOpenIcon className="size-5" />,
    className: "lg:col-span-2",
    header: (
      <div className="flex h-[128px] items-end justify-center gap-2 px-5 pb-5">
        <div className="flex h-14 w-[72px] items-end rounded-t-xl border border-hairline bg-surface px-2.5 pb-2">
          <span className="h-1.5 w-8 rounded-full bg-muted/40" />
        </div>
        <div className="flex h-[72px] w-[92px] items-end rounded-t-xl border border-accent/40 bg-accent-dim/60 px-2.5 pb-2 shadow-[0_-8px_28px_-10px_rgba(255,122,26,0.55)]">
          <span className="h-1.5 w-12 rounded-full bg-accent/80" />
        </div>
        <div className="flex size-9 items-center justify-center rounded-full border border-dashed border-hairline text-muted">
          <PlusIcon className="size-4" />
        </div>
      </div>
    ),
  },
  {
    title: "Document sidebar",
    copy: "Access Pages, Outline, Bookmarks, and Search from a single resizable sidebar. Page thumbnails indicate your current position and provide direct navigation.",
    icon: <ListIcon className="size-5" />,
    className: "lg:col-span-2",
    header: (
      <div className="flex min-h-[128px] flex-wrap content-center items-center justify-center gap-2 px-4 py-5">
        {["Pages", "Outline", "Bookmarks", "Search"].map((label, index) => (
          <span
            key={label}
            className={cn(
              "rounded-lg border px-2.5 py-1.5 text-[11px] font-medium",
              index === 0
                ? "border-accent/40 bg-accent-dim/70 text-accent-text"
                : "border-hairline bg-surface/70 text-muted",
            )}
          >
            {label}
          </span>
        ))}
      </div>
    ),
  },
  {
    title: "Text search and selection",
    copy: "Find text with live search results and highlighted matches. Select text using the mouse and copy it as plain text.",
    icon: <SearchIcon className="size-5" />,
    className: "lg:col-span-2",
    header: (
      <div className="flex min-h-[128px] flex-col justify-center px-5 py-5">
        <div className="flex items-center gap-2 rounded-xl border border-hairline bg-surface/70 px-3 py-2 text-xs text-muted">
          <SearchIcon className="size-3.5 text-accent-text" />
          <span>Search</span>
          <span className="ml-auto font-mono text-[10.5px] text-accent-text">Ctrl+F</span>
        </div>
      </div>
    ),
  },
  {
    title: "Four page themes",
    copy: "Choose Normal, Dim, Dark, or Sepia for document pages and thumbnails. The application interface remains unchanged.",
    icon: <PageIcon className="size-5" />,
    className: "lg:col-span-2",
    header: (
      <div className="flex min-h-[128px] items-center justify-center px-4 py-5">
        <div className="flex gap-3.5">
          {PAGE_THEMES.map((theme) => (
            <span key={theme.name} className="flex flex-col items-center gap-2">
              <span
                aria-hidden="true"
                className="size-9 rounded-full border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_16px_-6px_rgba(0,0,0,0.8)]"
                style={{ backgroundColor: theme.color }}
              />
              <span className="text-[11px] text-muted">{theme.name}</span>
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "Focus mode and fullscreen",
    copy: "Hide the toolbar, sidebar, and status bar with Focus Mode. Switch to fullscreen when you want the document to fill the screen.",
    icon: <FocusIcon className="size-5" />,
    className: "sm:col-span-2 lg:col-span-2",
    header: (
      <div className="flex min-h-[128px] items-center justify-center gap-3 px-4 py-5">
        <div className="flex size-16 items-center justify-center rounded-2xl border border-accent/30 bg-accent-dim/40 text-accent-text">
          <FocusIcon className="size-7" />
        </div>
        <div className="flex size-16 items-center justify-center rounded-2xl border border-hairline bg-surface/70 text-muted">
          <FullscreenIcon className="size-7" />
        </div>
      </div>
    ),
  },
  {
    title: "Keyboard controls",
    copy: "Use keyboard shortcuts for navigation, zoom, search, bookmarks, themes, and window controls.",
    icon: <KeyboardIcon className="size-5" />,
    glow: true,
    className: "sm:col-span-2 lg:col-span-6",
    header: (
      <div className="flex min-h-[128px] flex-wrap items-center justify-center gap-2 px-4 py-6 sm:gap-2.5 sm:px-8">
        {["Ctrl+O", "Ctrl+F", "Ctrl+D", "Ctrl+Shift+F", "F11", "Ctrl+Tab", "Ctrl+C", "Esc"].map(
          (key) => (
            <kbd key={key} className="rpdf-kbd">
              {key}
            </kbd>
          ),
        )}
      </div>
    ),
  },
];

const PERFORMANCE: { title: string; copy: string }[] = [
  {
    title: "Background rendering",
    copy: "Pages are rendered as exact-scale tiles using persistent worker pools. Results are delivered in batches to reduce unnecessary UI work.",
  },
  {
    title: "Efficient frame rendering",
    copy: "Cached layouts, shared strings, embedded icons, and idle-frame skipping reduce the work required to draw the interface.",
  },
  {
    title: "Controlled memory usage",
    copy: "LRU caches, lazy text extraction, trimmed search indexes, and immediate texture release when tabs close help keep memory usage bounded.",
  },
  {
    title: "Optimized pixel processing",
    copy: "Page themes use cached light pixels, lookup tables, and direct BGRA operations to reduce processing overhead.",
  },
  {
    title: "Compact executable",
    copy: "Thin LTO and symbol stripping keep the release executable at approximately 22 MB.",
  },
];

const TECH_CHIPS: { label: string; href?: string }[] = [
  { label: "Rust 2024" },
  { label: "GPUI 0.3", href: "https://gpui.rs" },
  { label: "hayro", href: "https://github.com/LaurenzV/hayro" },
  { label: "Geist" },
  { label: "Inno Setup 6", href: "https://jrsoftware.org/isinfo.php" },
];

const MARQUEE = [
  "Rust 2024",
  "GPUI 0.3",
  "hayro",
  "Geist",
  "MIT License",
  "22 MB executable",
  "8.1 MB installer",
  "Windows 10/11 x64",
  "No WebView",
  "No bundled Chromium",
  "27 keyboard shortcuts",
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

function Eyebrow({
  children,
  align = "left",
  className,
}: {
  children: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-2.5 font-mono text-[11px] font-medium tracking-[0.22em] text-accent-text uppercase",
        align === "center" && "justify-center",
        className,
      )}
    >
      <span aria-hidden="true" className="h-px w-6 bg-accent/70" />
      {children}
      {align === "center" ? <span aria-hidden="true" className="h-px w-6 bg-accent/70" /> : null}
    </p>
  );
}

function SectionHeading({
  id,
  eyebrow,
  title,
  children,
  align = "left",
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "mx-auto text-center", className)}>
      <Eyebrow align={align} className="mb-3.5">
        {eyebrow}
      </Eyebrow>
      <h2
        id={id}
        className={cn(
          "max-w-3xl text-[30px] leading-[1.08] font-semibold tracking-[-0.04em] text-balance text-ink sm:text-[40px] lg:text-[46px]",
          align === "center" && "mx-auto",
        )}
      >
        {title}
      </h2>
      {children ? (
        <p
          className={cn(
            "mt-4 max-w-2xl text-[15.5px] leading-[1.7] text-muted sm:text-base",
            align === "center" && "mx-auto",
          )}
        >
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
          className="sr-only rounded-control bg-accent px-4 py-2 text-sm font-medium text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70]"
        >
          Skip to content
        </a>

        <ScrollProgress />

        <header className="fixed inset-x-0 top-0 z-50 border-b border-hairline bg-canvas/90 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-5 px-5 sm:px-8">
            <a
              href="#top"
              aria-label="rPDF, back to top"
              className="flex shrink-0 items-center gap-2.5 rounded-control"
            >
              <RpdfMark className="h-7 w-7" />
              <span className="flex items-baseline gap-2">
                <span className="text-[18px] font-semibold tracking-[-0.02em] text-ink">rPDF</span>
                <span className="hidden rounded-[5px] border border-hairline bg-titlebar px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted sm:inline-block">
                  v0.0.1
                </span>
              </span>
            </a>

            <nav aria-label="Primary" className="hidden flex-1 items-center justify-center md:flex">
              <ul className="flex items-center">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="group relative flex h-16 items-center px-3 text-sm text-muted transition-colors duration-200 ease-out hover:text-ink lg:px-4"
                    >
                      {link.label}
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 bottom-0 h-[2px] origin-left scale-x-0 bg-accent transition-transform duration-200 group-hover:scale-x-100 lg:inset-x-4"
                      />
                    </a>
                  </li>
                ))}
                <li className="ml-2">
                  <ExternalLink
                    href={REPO_URL}
                    className="inline-flex h-9 items-center gap-1.5 rounded-control border border-hairline bg-titlebar/60 px-3 text-[13px] text-muted transition-[color,background-color,border-color] duration-200 ease-out hover:border-hairline-strong hover:bg-surface hover:text-ink"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    GitHub
                  </ExternalLink>
                </li>
              </ul>
            </nav>

            <div className="ml-auto flex items-center gap-2">
              <a
                href="#download"
                className="inline-flex h-10 items-center gap-1.5 rounded-control bg-accent px-4 text-[13px] font-medium text-on-accent shadow-[0_6px_20px_-8px_rgba(255,122,26,0.7)] transition-[background-color,box-shadow] duration-200 ease-out hover:bg-accent-hover hover:shadow-[0_8px_24px_-8px_rgba(255,122,26,0.85)] active:bg-accent-active active:shadow-[0_4px_16px_-8px_rgba(255,122,26,0.7)]"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
              <MobileNav />
            </div>
          </div>
        </header>

        <main id="main" className="flex-1">
          {/* Hero */}
          <section
            aria-labelledby="hero-title"
            className="relative overflow-hidden border-b border-hairline"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="bg-grid-warm absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,black_10%,transparent_75%)]" />
              <div className="absolute -top-40 left-1/2 h-[560px] w-[min(1100px,120vw)] -translate-x-1/2 rounded-full bg-accent/[0.13] blur-[120px]" />
              <Spotlight className="-top-36 left-1/2 opacity-80" fill="#FF7A1A" />
              <BackgroundBeams className="top-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
            </div>

            <div className="relative z-10 mx-auto max-w-4xl px-5 pt-20 text-center sm:px-8 sm:pt-24">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Badge
                  asChild
                  variant="accent"
                  className="h-8 px-3.5 text-xs backdrop-blur transition-[border-color,background-color] duration-200 ease-out hover:border-accent/50 hover:bg-accent-dim/80"
                >
                  <a href={RELEASE_NOTES_URL} target="_blank" rel="noopener noreferrer">
                    <span className="relative flex size-1.5" aria-hidden="true">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-70 motion-reduce:hidden" />
                      <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
                    </span>
                    rPDF v0.0.1 · Now available
                    <ArrowUpRight className="size-3.5" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </Badge>
                <Badge
                  variant="outline"
                  className="h-8 border-hairline bg-white/[0.03] px-3.5 text-xs text-muted backdrop-blur"
                >
                  Windows 10/11 x64 · MIT
                </Badge>
              </div>

              <h1
                id="hero-title"
                className="mt-5 text-[42px] leading-[1] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-[66px] lg:text-[80px]"
              >
                A PDF reader <span className="block">built for <span className="text-gradient-accent">Windows.</span></span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-[16.5px] leading-[1.7] text-muted sm:text-[18px]">
                <TextGenerateEffect
                  words="rPDF is a native PDF reader built with Rust, GPUI, and hayro. It combines a GPU-rendered interface with a pure-Rust PDF rendering engine."
                  duration={0.32}
                  stagger={0.02}
                  className="text-muted"
                />{" "}
                <span className="text-ink">No WebView. No bundled Chromium. No external PDF libraries.</span>
              </p>

              <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <DownloadMenu align="start" className="w-full sm:w-auto" />
                <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                  <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                    <GitHubIcon className="size-4" />
                    View on GitHub
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </Button>
              </div>

              <p className="mt-4 text-[14px] leading-relaxed text-muted">
                Free &amp; open source · MIT License · 8.1 MB installer · 22 MB executable
              </p>
            </div>

            <figure className="relative z-10 mt-6 pb-14 sm:mt-8 sm:pb-20">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-16 bottom-6 -z-10 mx-auto max-w-[70rem] rounded-[80px] bg-accent/[0.12] blur-[90px] sm:inset-x-16"
              />
              <ContainerScroll
                className="mx-auto max-w-[78rem] px-0 sm:px-8"
                titleComponent={
                  <>
                    <p className="font-mono text-[11px] tracking-[0.22em] text-accent-text uppercase">
                      Application preview
                    </p>
                    <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                      <p className="text-sm text-muted">
                        rPDF v0.0.1 · Windows 10/11 · QOI specification
                      </p>
                      <ScreenshotLightbox />
                    </div>
                  </>
                }
              >
                <div
                  role="region"
                  aria-label="rPDF screenshot. Scroll horizontally to pan on small screens."
                  tabIndex={0}
                  className="overflow-x-auto overscroll-x-contain rounded-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:overflow-visible"
                >
                  <Image
                    src="/projects/rpdf/screenshot.png"
                    alt={SCREENSHOT_ALT}
                    width={1360}
                    height={850}
                    priority
                    sizes="(max-width: 768px) 760px, (max-width: 1248px) 100vw, 1140px"
                    className="block h-auto w-[760px] max-w-none md:w-full"
                  />
                </div>
              </ContainerScroll>
              <figcaption className="mx-auto mt-4 max-w-2xl px-5 text-center text-[13.5px] leading-relaxed text-muted">
                rPDF displaying the QOI specification in its dark interface.
              </figcaption>
            </figure>
          </section>

          {/* Marquee strip */}
          <section
            aria-label="rPDF at a glance"
            className="relative border-b border-hairline bg-titlebar/50 py-5"
          >
            <InfiniteMovingCards
              speed="normal"
              items={MARQUEE.map((label, index) => (
                <span key={label} className="flex items-baseline gap-2.5 text-sm whitespace-nowrap">
                  <span className="font-mono text-[10px] text-accent-text/90">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-ink/85">{label}</span>
                </span>
              ))}
            />
          </section>

          {/* Facts strip */}
          <section aria-label="rPDF in numbers" className="border-b border-hairline">
            <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-hairline lg:grid-cols-4">
              {[
                {
                  label: "Executable size",
                  value: <StatCounter value={22} prefix="~" suffix=" MB" />,
                },
                {
                  label: "GPU-rendered interface",
                  value: <StatCounter value={100} suffix="%" />,
                },
                {
                  label: "WebViews and bundled browsers",
                  value: <StatCounter value={0} />,
                },
                {
                  label: "License",
                  value: "MIT",
                },
              ].map((fact) => (
                <div
                  key={fact.label}
                  className="group flex flex-col-reverse gap-2 bg-canvas px-5 py-7 transition-colors duration-200 ease-out hover:bg-titlebar sm:px-8 sm:py-9"
                >
                  <dt className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase sm:text-[11.5px]">
                    {fact.label}
                  </dt>
                  <dd className="text-gradient-warm text-3xl leading-none font-semibold tracking-[-0.03em] sm:text-4xl">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Problem / solution */}
          <section
            aria-labelledby="problem-title"
            className="relative overflow-hidden border-b border-hairline bg-titlebar/25 rpdf-band-warm"
          >
            <div
              aria-hidden="true"
              className="bg-dot-warm pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_60%_60%_at_75%_45%,black,transparent_75%)]"
            />
            <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16">
              <Reveal>
                <SectionHeading
                  id="problem-title"
                  eyebrow="Overview"
                  title="A native approach to reading PDFs."
                >
                  Many desktop applications rely on embedded browser engines for their
                  interface. rPDF takes a different approach: a native Rust application with a
                  GPU-rendered interface and a pure-Rust PDF rendering engine. The result is an
                  executable of approximately 22 MB.
                </SectionHeading>
              </Reveal>

              <Reveal delay={0.1} className="relative">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Card className="gap-0 rounded-card border-hairline bg-titlebar/60 py-0">
                    <CardHeader className="px-5 pt-5 sm:px-6 sm:pt-6">
                      <span className="font-mono text-[10.5px] tracking-[0.2em] text-muted uppercase">
                        Typical architecture
                      </span>
                      <CardTitle className="mt-1.5 text-lg font-medium tracking-[-0.02em]">
                        An embedded browser
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-5 pb-5 sm:px-6 sm:pb-6">
                      <ul className="mt-4 space-y-3 border-t border-hairline pt-4 text-sm leading-relaxed text-muted">
                        {[
                          "Bundled web engine and runtime",
                          "Browser processes and WebView layers",
                          "Interface rendered through web technologies",
                        ].map((item) => (
                          <li key={item} className="flex gap-2.5">
                            <MinusIcon className="mt-0.5 h-4 w-4 shrink-0 text-muted/60" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="relative gap-0 overflow-hidden rounded-card border-accent/25 bg-titlebar py-0 shadow-[0_1px_0_0_rgba(255,255,255,0.05)_inset,0_30px_80px_-40px_rgba(255,122,26,0.45)] hover:border-accent/35">
                    <GlowingEffect
                      spread={50}
                      glow
                      disabled={false}
                      proximity={100}
                      inactiveZone={0.01}
                      borderWidth={1}
                      movementDuration={0.6}
                      className="rounded-card"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_top,rgba(255,122,26,0.16),transparent_70%)]"
                    />
                    <CardHeader className="relative px-5 pt-5 sm:px-6 sm:pt-6">
                      <span className="font-mono text-[10.5px] tracking-[0.2em] text-accent-text uppercase">
                        rPDF architecture
                      </span>
                      <CardTitle className="mt-1.5 text-lg font-medium tracking-[-0.02em]">
                        Native application
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="relative px-5 pb-5 sm:px-6 sm:pb-6">
                      <ul className="mt-4 space-y-3 border-t border-hairline pt-4 text-sm leading-relaxed text-ink">
                        {[
                          "Native Rust executable, ~22 MB",
                          "GPU-rendered interface using GPUI",
                          "PDF rendering powered by hayro",
                        ].map((item) => (
                          <li key={item} className="flex gap-2.5">
                            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </Reveal>
            </div>
          </section>

          {/* Features */}
          <section
            id="features"
            aria-labelledby="features-title"
            className="relative overflow-hidden border-b border-hairline bg-canvas"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-52 left-1/2 size-[720px] -translate-x-1/2 rounded-full bg-accent/[0.06] blur-[130px]"
            />
            <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
              <Reveal>
                <SectionHeading
                  id="features-title"
                  eyebrow="Features"
                  title="Everything you need to read and navigate PDFs."
                  align="center"
                >
                  Open documents, navigate pages, search text, manage bookmarks, and customize
                  your reading view.
                </SectionHeading>
              </Reveal>

              <BentoGrid className="mt-10 sm:mt-12">
                {FEATURES.map((feature, index) => (
                  <Reveal
                    key={feature.title}
                    delay={Math.min(index, 5) * 0.04}
                    amount={0.08}
                    className={feature.className}
                  >
                    <BentoGridItem
                      title={feature.title}
                      description={feature.copy}
                      header={feature.header}
                      icon={feature.icon}
                      glow={feature.glow}
                    />
                  </Reveal>
                ))}
              </BentoGrid>
            </div>
          </section>

          {/* Deep dives */}
          <section
            id="deep-dives"
            aria-labelledby="deep-title"
            className="relative overflow-hidden border-b border-hairline bg-titlebar/25 rpdf-band-warm"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 -left-40 size-[520px] -translate-y-1/2 rounded-full bg-accent/[0.07] blur-[120px]"
            />
            <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
              <Reveal>
                <SectionHeading
                  id="deep-title"
                  eyebrow="Application details"
                  title="A closer look at rPDF."
                >
                  Three details from the current rPDF v0.0.1 interface.
                </SectionHeading>
              </Reveal>
              <div className="mt-10 sm:mt-12">
                <DeepDives />
              </div>
            </div>
          </section>

          {/* Performance */}
          <section
            id="performance"
            aria-labelledby="performance-title"
            className="relative overflow-hidden border-b border-hairline"
          >
            <div
              aria-hidden="true"
              className="bg-grid-warm pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_55%_60%_at_20%_30%,black,transparent_75%)]"
            />
            <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-16">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <Reveal>
                  <SectionHeading
                    id="performance-title"
                    eyebrow="Performance"
                    title="How rPDF works."
                  >
                    A look at the implementation behind rPDF. No synthetic benchmark claims or
                    unsupported performance figures.
                  </SectionHeading>

                  <div className="mt-8">
                    <h3 className="font-mono text-[11px] font-medium tracking-[0.18em] text-muted uppercase">
                      Built with
                    </h3>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {TECH_CHIPS.map((chip) => (
                        <li key={chip.label}>
                          {chip.href ? (
                            <Badge
                              asChild
                              variant="outline"
                              className="h-8 border-hairline bg-titlebar/70 px-3 text-[13px] font-normal text-ink transition-[background-color,border-color,color] duration-200 ease-out hover:border-accent/40 hover:bg-surface/60 hover:text-accent-text"
                            >
                              <a href={chip.href} target="_blank" rel="noopener noreferrer">
                                {chip.label}
                                <ArrowUpRight className="size-3.5 text-muted" />
                                <span className="sr-only"> (opens in a new tab)</span>
                              </a>
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="h-8 border-hairline bg-titlebar/70 px-3 text-[13px] font-normal text-ink"
                            >
                              {chip.label}
                            </Badge>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              </div>

              <TracingBeam>
                <ol className="space-y-4 pl-8 sm:space-y-5 sm:pl-10">
                  {PERFORMANCE.map((item, index) => (
                    <li key={item.title}>
                      <Reveal delay={index * 0.03} amount={0.1}>
                        <Card className="card-sheen group gap-0 rounded-card border-hairline bg-titlebar/75 py-0 hover:border-accent/30 hover:bg-titlebar/90">
                          <CardContent className="flex gap-4 p-5 sm:gap-5 sm:p-6">
                            <span className="pt-1 font-mono text-xs text-accent-text/90">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <div>
                              <h3 className="text-[17px] font-medium tracking-[-0.01em] text-ink">
                                {item.title}
                              </h3>
                              <p className="mt-1.5 text-[14px] leading-[1.65] text-muted">
                                {item.copy}
                              </p>
                            </div>
                          </CardContent>
                        </Card>
                      </Reveal>
                    </li>
                  ))}
                </ol>
              </TracingBeam>
            </div>
          </section>

          {/* Shortcuts */}
          <section
            id="shortcuts"
            aria-labelledby="shortcuts-title"
            className="relative overflow-hidden border-b border-hairline bg-titlebar/25 rpdf-band-warm"
          >
            <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
              <Reveal>
                <SectionHeading
                  id="shortcuts-title"
                  eyebrow="Keyboard shortcuts"
                  title="Keyboard shortcuts."
                >
                  Browse all 27 shortcuts available in rPDF v0.0.1. Search by action or key, or
                  filter by category.
                </SectionHeading>
              </Reveal>

              <div className="mt-10 sm:mt-12">
                <ShortcutsBrowser />
              </div>

              <p className="mt-8 max-w-3xl border-t border-hairline pt-6 text-sm leading-[1.7] text-muted">
                The page field navigates when you press Enter. Typing a digit replaces the current
                value. Custom zoom values can be entered directly in the zoom dropdown.
              </p>
            </div>
          </section>

          {/* Download */}
          <section
            id="download"
            aria-labelledby="download-title"
            className="relative border-b border-hairline bg-canvas"
          >
            <BackgroundBeamsWithCollision className="bg-[radial-gradient(ellipse_75%_65%_at_50%_0%,rgba(255,122,26,0.1),transparent_70%)]">
              <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-16">
                <Reveal>
                  <Eyebrow className="mb-3.5">Download</Eyebrow>
                  <h2
                    id="download-title"
                    className="max-w-xl text-[30px] leading-[1.08] font-semibold tracking-[-0.04em] text-balance text-ink sm:text-[40px] lg:text-[46px]"
                  >
                    Get rPDF for Windows.
                  </h2>
                  <p className="mt-3.5 text-2xl font-medium tracking-[-0.02em] text-balance text-accent-text sm:text-[28px]">
                    Version 0.0.1 · Windows 10/11 x64
                  </p>
                  <p className="mt-4 max-w-xl text-[15.5px] leading-[1.7] text-muted sm:text-base">
                    Free and open source under the MIT License. Choose the installer or download
                    the standalone executable.
                  </p>

                  <div className="relative mt-8 max-w-xl overflow-hidden rounded-card border border-hairline bg-titlebar/70 p-4 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_32px_80px_-40px_rgba(0,0,0,0.9)] sm:p-5">
                    <Meteors number={12} />
                    <div className="relative z-10 flex max-w-md flex-col gap-3">
                      <MovingBorderButton
                        as="a"
                        href={INSTALLER.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        borderRadius="14px"
                        containerClassName="w-full"
                        className="min-h-[68px] w-full justify-between gap-4 bg-accent px-5 py-3 text-on-accent transition-[background-color] duration-200 ease-out hover:bg-accent-hover active:bg-accent-active"
                      >
                        <span className="flex flex-col items-start gap-1 text-left">
                          <span className="flex items-center gap-2 text-[15px] font-medium">
                            <Download className="size-4" />
                            Download installer
                            <span className="sr-only"> (opens in a new tab)</span>
                          </span>
                          <span className="font-mono text-xs text-on-accent/85">
                            {INSTALLER.name} · {INSTALLER.size}
                          </span>
                        </span>
                        <ArrowRightIcon className="size-5 shrink-0" />
                      </MovingBorderButton>

                      <ExternalLink
                        href={STANDALONE.url}
                        className="group flex min-h-[56px] w-full items-center justify-between gap-4 rounded-xl border border-hairline bg-canvas/70 px-5 py-3 text-ink backdrop-blur transition-[background-color,border-color] duration-200 ease-out hover:border-accent/40 hover:bg-surface"
                      >
                        <span className="flex flex-col items-start gap-1">
                          <span className="text-[15px] font-medium">Standalone executable</span>
                          <span className="font-mono text-xs text-muted">
                            {STANDALONE.name} · {STANDALONE.size}
                          </span>
                        </span>
                        <ArrowUpRightIcon className="size-4 shrink-0 text-muted transition-colors group-hover:text-accent-text" />
                      </ExternalLink>
                    </div>
                  </div>

                  <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                    <ExternalLink
                      href={CHECKSUMS_URL}
                      className="text-accent-text underline-offset-4 transition-colors duration-200 ease-out hover:underline"
                    >
                      SHA-256 checksums
                    </ExternalLink>
                    <span aria-hidden="true" className="text-muted">
                      ·
                    </span>
                    <ExternalLink
                      href={RELEASE_NOTES_URL}
                      className="text-accent-text underline-offset-4 transition-colors duration-200 ease-out hover:underline"
                    >
                      Release notes
                    </ExternalLink>
                    <span aria-hidden="true" className="text-muted">
                      ·
                    </span>
                    <ExternalLink
                      href={LATEST_RELEASE_URL}
                      className="text-muted underline-offset-4 transition-colors duration-200 ease-out hover:text-ink hover:underline"
                    >
                      Latest release
                    </ExternalLink>
                  </p>

                  <p className="mt-5 text-[14px] leading-[1.7] text-muted">
                    MIT licensed · Source on GitHub · No account required. Documents are processed
                    locally.
                  </p>
                </Reveal>

                <Reveal delay={0.1} className="flex flex-col gap-4">
                  <Card className="gap-0 rounded-card border-hairline bg-titlebar/75 py-0 backdrop-blur">
                    <CardHeader className="px-5 pt-5 sm:px-6 sm:pt-6">
                      <CardTitle className="flex items-center gap-2.5 text-base">
                        <span className="flex size-8 items-center justify-center rounded-lg border border-accent/25 bg-accent-dim/50 text-accent-text">
                          <Download className="size-4" />
                        </span>
                        Install and uninstall
                      </CardTitle>
                      <CardDescription className="mt-2 text-sm leading-relaxed">
                        Requires 64-bit Windows 10 or 11. No additional runtime is required.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="px-5 pb-5 sm:px-6 sm:pb-6">
                      <ol className="mt-2 list-decimal space-y-3 border-t border-hairline pt-5 pl-5 text-sm leading-relaxed text-muted marker:font-mono marker:text-accent-text">
                        <li>
                          Run{" "}
                          <code className="font-mono text-[13px] break-all text-ink">
                            {INSTALLER.name}
                          </code>{" "}
                          to install the application.
                        </li>
                        <li>
                          Installs per-user to{" "}
                          <code className="font-mono text-[13px] text-ink wrap-break-word">
                            %LOCALAPPDATA%\Programs\rPDF
                          </code>{" "}
                          without requiring administrator privileges.
                        </li>
                        <li>Adds a Start Menu shortcut and an optional Desktop shortcut.</li>
                        <li>
                          Registers{" "}
                          <code className="font-mono text-[13px] text-ink">rpdf.exe</code> under
                          Windows App Paths.
                        </li>
                        <li>Uninstall from Settings → Apps.</li>
                      </ol>
                    </CardContent>
                  </Card>

                  <Card className="gap-0 rounded-card border-hairline bg-titlebar/75 py-0 backdrop-blur">
                    <CardHeader className="px-5 pt-5 sm:px-6 sm:pt-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <CardTitle className="text-base">Verify your download</CardTitle>
                        <ExternalLink
                          href={CHECKSUMS_URL}
                          className="font-mono text-xs text-accent-text underline-offset-4 transition-colors duration-200 ease-out hover:underline"
                        >
                          SHA256SUMS.txt
                        </ExternalLink>
                      </div>
                      <CardDescription className="mt-2 text-sm leading-relaxed">
                        Use SHA-256 checksums to verify that your downloaded files match the
                        published releases.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="px-5 pb-5 sm:px-6 sm:pb-6">
                      <dl className="mt-2 space-y-4 border-t border-hairline pt-5">
                        <div>
                          <dt className="font-mono text-xs text-muted">{INSTALLER.name}</dt>
                          <dd className="mt-2 flex items-start gap-2">
                            <code className="min-w-0 flex-1 rounded-xl border border-hairline bg-canvas px-3 py-2 font-mono text-[11px] leading-relaxed break-all text-ink sm:text-xs">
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
                            <code className="min-w-0 flex-1 rounded-xl border border-hairline bg-canvas px-3 py-2 font-mono text-[11px] leading-relaxed break-all text-ink sm:text-xs">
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
                          <p className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
                            PowerShell
                          </p>
                          <CopyButton
                            value={VERIFY_COMMAND}
                            label="Copy PowerShell verification command"
                          />
                        </div>
                        <pre className="mt-2 overflow-x-auto rounded-xl border border-hairline bg-canvas px-3 py-2.5 font-mono text-xs leading-relaxed text-ink">
                          <code>{VERIFY_COMMAND}</code>
                        </pre>
                      </div>
                    </CardContent>
                  </Card>
                </Reveal>
              </div>
            </BackgroundBeamsWithCollision>
          </section>

          {/* Good to know */}
          <section
            aria-labelledby="limits-title"
            className="relative overflow-hidden border-b border-hairline bg-titlebar/25 rpdf-band-warm"
          >
            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-16">
              <Reveal>
                <SectionHeading
                  id="limits-title"
                  eyebrow="Current limitations"
                  title="Current limitations."
                >
                  rPDF v0.0.1 is an early release. The following features are not currently
                  supported.
                </SectionHeading>
              </Reveal>
              <Reveal delay={0.1}>
                <GoodToKnow />
              </Reveal>
            </div>
          </section>

          {/* Open source */}
          <section aria-labelledby="open-source-title" className="relative overflow-hidden">
            <div
              aria-hidden="true"
              className="bg-dot-warm pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_55%_65%_at_25%_50%,black,transparent_75%)]"
            />
            <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-16">
              <Reveal>
                <SectionHeading
                  id="open-source-title"
                  eyebrow="Open source"
                  title="Built in the open."
                >
                  rPDF is released under the MIT License and built with Rust.
                </SectionHeading>
                <p className="mt-5 max-w-md text-[14.5px] leading-[1.7] text-muted">
                  The source code, design notes, and release history are available on GitHub.
                  Explore the implementation, build the application yourself, or contribute through
                  the issue tracker.
                </p>
                <p className="mt-3 max-w-md text-[14.5px] leading-[1.7] text-muted">
                  No account is required to download or use rPDF.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button asChild>
                    <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                      <GitHubIcon className="size-4" />
                      View source code
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </Button>
                  <Button asChild variant="outline">
                    <a href={ISSUES_URL} target="_blank" rel="noopener noreferrer">
                      Report an issue
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </Button>
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {RESOURCE_LINKS.map((link) => (
                    <li key={link.label}>
                      <ExternalLink
                        href={link.href}
                        className="group flex items-center justify-between gap-3 rounded-card border border-hairline bg-titlebar/60 px-4 py-4 text-sm text-ink transition-[background-color,border-color,color] duration-200 ease-out hover:border-accent/35 hover:bg-surface/70 hover:text-accent-text"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRightIcon className="size-4 shrink-0 text-muted transition-colors duration-200 group-hover:text-accent-text" />
                      </ExternalLink>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </section>
        </main>

        <footer className="relative overflow-hidden border-t border-hairline bg-titlebar">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -bottom-8 flex justify-center select-none"
          >
            <span className="bg-gradient-to-b from-ink/[0.08] to-transparent bg-clip-text text-[27vw] leading-[0.7] font-semibold tracking-[-0.06em] text-transparent">
              rPDF
            </span>
          </div>
          <div className="relative mx-auto max-w-6xl px-5 pt-14 pb-8 sm:px-8">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,0.8fr))]">
              <div>
                <a
                  href="#top"
                  aria-label="rPDF, back to top"
                  className="inline-flex items-center gap-2.5 rounded-full"
                >
                  <RpdfMark className="h-7 w-7" />
                  <span className="text-[19px] font-semibold tracking-[-0.02em] text-ink">
                    rPDF
                  </span>
                </a>
                <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
                  A native PDF reader for Windows, built with Rust, GPUI, and hayro. Free and open
                  source under the MIT License.
                </p>
              </div>

              {FOOTER_COLUMNS.map((column) => (
                <nav key={column.title} aria-label={column.title}>
                  <p className="mt-4 font-mono text-[11px] font-medium tracking-[0.18em] text-muted uppercase">
                    {column.title}
                  </p>
                  <ul className="mt-4 space-y-2.5">
                    {column.links.map((link) =>
                      link.external ? (
                        <li key={link.label}>
                          <ExternalLink
                            href={link.href}
                            className="rounded-[6px] text-sm text-muted transition-colors duration-200 ease-out hover:text-ink"
                          >
                            {link.label}
                          </ExternalLink>
                        </li>
                      ) : (
                        <li key={link.label}>
                          <a
                            href={link.href}
                            className="rounded-[6px] text-sm text-muted transition-colors duration-200 ease-out hover:text-ink"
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

            <Separator className="mt-10 bg-hairline" />

            <div className="mt-6 flex flex-col gap-3 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between">
              <p>© 2026 hamed · Released under the MIT License.</p>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>Geist</span>
                <span aria-hidden="true">·</span>
                <a
                  href="/projects/rpdf/OFL.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-[6px] underline-offset-4 transition-colors duration-200 ease-out hover:text-ink hover:underline"
                >
                  SIL Open Font License
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="#top"
                  className="rounded-[6px] underline-offset-4 transition-colors duration-200 ease-out hover:text-ink hover:underline"
                >
                  Back to top
                </a>
              </p>
            </div>
          </div>
        </footer>
    </div>
  );
}
