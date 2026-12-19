"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Button } from "./ui/button";
import { DownloadMenu } from "./DownloadMenu";
import { GitHubIcon } from "./Brand";
import { ScreenshotLightbox } from "./ScreenshotLightbox";
import { REPO_URL, RELEASE_NOTES_URL } from "../_lib/release";
import type { RpdfCopy } from "../_lib/content";

export function Hero({ copy }: { copy: RpdfCopy }) {
  return (
    <section className="rp-hero border-b border-border" aria-labelledby="hero-title">
      <div className="rp-hero-bg" aria-hidden="true">
        <div className="rp-hero-grid" />
        <div className="rp-hero-glow" />
        <span className="rp-hero-beam rp-hero-beam-1" />
        <span className="rp-hero-beam rp-hero-beam-2" />
        <span className="rp-hero-beam rp-hero-beam-3" />
        <div className="rp-hero-noise" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1160px] px-5 pt-14 pb-16 sm:px-8 sm:pt-20 lg:pt-24 lg:pb-24">
        <div className="mx-auto flex max-w-[900px] flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={RELEASE_NOTES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rp-hero-badge"
            >
              <span className="rp-live-dot" aria-hidden="true" />
              {copy.hero.badge}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
              <span className="sr-only">{copy.meta.newTab}</span>
            </a>
            <span className="rp-hero-badge-platform">{copy.hero.badgePlatform}</span>
          </div>

          <h1 id="hero-title" className="rp-hero-title mt-8 text-foreground">
            <span className="block">{copy.hero.titleTop}</span>{" "}
            <span className="block">
              {copy.hero.titleBottom}{" "}
              <span className="rp-title-accent">{copy.hero.titleAccent}</span>
            </span>
          </h1>

          <p className="rp-hero-body mt-7">{copy.hero.body}</p>

          <div className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <DownloadMenu copy={copy} className="w-full sm:w-auto" />
            <Button
              asChild
              variant="outline"
              size="lg"
              className="rp-hero-secondary h-[50px] w-full sm:w-auto"
            >
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                <GitHubIcon className="size-[17px]" />
                {copy.hero.source}
                <span className="sr-only">{copy.meta.newTab}</span>
              </a>
            </Button>
          </div>

          <div className="rp-meta-row mt-7 justify-center">
            {copy.hero.meta.map((item, index) => (
              <span key={item}>
                {index > 0 ? (
                  <span className="rp-meta-sep" aria-hidden="true">
                    ·
                  </span>
                ) : null}
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="rp-showcase mx-auto mt-16 max-w-[1040px] sm:mt-20">
          <figure className="m-0">
            <div className="rp-showcase-frame">
              <div className="rp-frame-bar">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="rp-frame-dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                  <span className="rp-frame-title truncate">{copy.hero.previewLabel}</span>
                </div>
                <ScreenshotLightbox copy={copy} />
              </div>
              <div
                className="rp-frame-screen"
                role="region"
                aria-label={copy.hero.screenshotRegionLabel}
                tabIndex={0}
              >
                <Image
                  src="/projects/rpdf/screenshot.png"
                  alt={copy.hero.figureAlt}
                  width={1360}
                  height={850}
                  priority
                  sizes="(max-width: 1040px) 94vw, 1040px"
                  className="h-auto w-full"
                />
              </div>
              <div className="rp-frame-stamp" aria-hidden="true">
                <strong className="rp-frame-stamp-num">{copy.hero.stampNumber}</strong>
                <span className="rp-frame-stamp-label">{copy.hero.stampLabel}</span>
              </div>
            </div>
            <figcaption className="rp-showcase-meta">
              <span>{copy.hero.previewMeta}</span>
              <span>{copy.hero.stageCaption}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

export function MarqueeStrip({ copy }: { copy: RpdfCopy }) {
  return (
    <section aria-label={copy.marqueeLabel} className="rp-marquee border-b border-border">
      <div className="rp-marquee-track">
        {[0, 1].map((copyIndex) => (
          <div
            key={copyIndex}
            className="rp-marquee-group"
            aria-hidden={copyIndex === 1 ? "true" : undefined}
          >
            {copy.marquee.map((item, index) => (
              <span key={`${copyIndex}-${item}`} className="rp-marquee-item">
                <span className="rp-marquee-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{item}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export function StatsRail({ copy }: { copy: RpdfCopy }) {
  return (
    <section aria-label={copy.statsLabel} className="border-b border-border bg-background">
      <dl className="rp-stats-grid mx-auto max-w-[1120px] px-5 py-12 sm:px-8 sm:py-14">
        {copy.stats.map((stat) => (
          <div key={stat.label} className="rp-stat-card">
            <dt className="rp-stat-label">{stat.label}</dt>
            <dd className="rp-stat-value">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
