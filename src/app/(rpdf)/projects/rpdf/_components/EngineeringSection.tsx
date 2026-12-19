import { ArrowUpRight } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import type { Locale, RpdfCopy } from "../_lib/content";

export function EngineeringSection({ copy, locale }: { copy: RpdfCopy; locale: Locale }) {
  const { engineering } = copy;
  const formatNumber = (value: number) =>
    new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
      minimumIntegerDigits: 2,
    }).format(value);

  return (
    <section id="performance" aria-labelledby="performance-title" className="rp-section bg-background">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="rp-eng-grid">
          <div className="rp-eng-intro">
            <SectionHeader
              id="performance-title"
              align="start"
              eyebrow={engineering.eyebrow}
              titleTop={engineering.titleTop}
              titleAccent={engineering.titleAccent}
              body={engineering.body}
              className="mb-0"
            />

            <div className="mt-9">
              <p className="text-[13px] font-medium text-muted-foreground">
                {engineering.builtWith}
              </p>
              <ul className="rp-tech-list mt-4">
                {engineering.tech.map((item) =>
                  item.href ? (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rp-tech-chip"
                      >
                        <span dir="ltr">{item.label}</span>
                        <ArrowUpRight
                          className="size-3.5 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <span className="sr-only">{copy.meta.newTab}</span>
                      </a>
                    </li>
                  ) : (
                    <li key={item.label} className="rp-tech-chip">
                      <span dir="ltr">{item.label}</span>
                    </li>
                  ),
                )}
              </ul>
            </div>
          </div>

          <ol className="rp-eng-list">
            {engineering.items.map((item, index) => (
              <li key={item.title} className="rp-eng-item">
                <span className="rp-eng-number">{formatNumber(index + 1)}</span>
                <div>
                  <h3 className="rp-eng-item-title">{item.title}</h3>
                  <p className="rp-eng-item-body">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
