import { ArrowUpRight } from "lucide-react";
import { Button } from "./ui/button";
import { GitHubIcon } from "./Brand";
import { ISSUES_URL, REPO_URL } from "../_lib/release";
import type { RpdfCopy } from "../_lib/content";

export function OpenSourceSection({ copy }: { copy: RpdfCopy }) {
  const { openSource, meta } = copy;

  return (
    <section
      id="open-source"
      aria-labelledby="open-source-title"
      className="rp-section bg-background"
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="rp-os-card">
          <div>
            <p className="rp-eyebrow">
              <span className="rp-eyebrow-dot" aria-hidden="true" />
              {openSource.eyebrow}
            </p>
            <h2 id="open-source-title" className="rp-section-title mt-5 text-start">
              {openSource.titleTop}{" "}
              <span className="rp-title-accent">{openSource.titleAccent}</span>
            </h2>
            <p className="rp-prose mt-5 max-w-[32rem] text-[16px] text-muted-foreground">
              {openSource.body}
            </p>
            {openSource.paragraphs.map((paragraph) => (
              <p
                key={paragraph}
                className="rp-prose mt-3 max-w-[32rem] text-[15px] leading-[1.75] text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                  <GitHubIcon className="size-4" aria-hidden="true" />
                  {openSource.primary}
                  <span className="sr-only">{meta.newTab}</span>
                </a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href={ISSUES_URL} target="_blank" rel="noopener noreferrer">
                  {openSource.secondary}
                  <span className="sr-only">{meta.newTab}</span>
                </a>
              </Button>
            </div>
          </div>

          <ul className="rp-os-links">
            {openSource.links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rp-os-link"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-muted-foreground transition-colors duration-200 group-hover:text-brand rtl:-scale-x-100"
                    aria-hidden="true"
                  />
                  <span className="sr-only">{meta.newTab}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
