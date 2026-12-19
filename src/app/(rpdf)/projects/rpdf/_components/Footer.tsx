import { ArrowUp, ArrowUpRight } from "lucide-react";
import { RpdfMark, Wordmark } from "./Brand";
import type { RpdfCopy } from "../_lib/content";

export function Footer({ copy }: { copy: RpdfCopy }) {
  const { footer } = copy;

  return (
    <footer className="rp-footer">
      <div className="mx-auto max-w-[1160px] px-5 pt-16 pb-10 sm:px-8 sm:pt-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-[minmax(0,1.45fr)_repeat(3,minmax(0,0.7fr))] lg:gap-10">
          <div>
            <a
              href="#top"
              aria-label={copy.nav.home}
              className="inline-flex items-center gap-2.5 rounded-[8px]"
            >
              <RpdfMark className="size-8" />
              <Wordmark />
            </a>
            <p className="rp-prose mt-5 max-w-[23rem] text-[14px] text-muted-foreground">
              {footer.tagline}
            </p>
          </div>

          {footer.columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="text-[13px] font-medium text-foreground">{column.title}</p>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      {...(link.external
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className="rp-footer-link"
                    >
                      {link.label}
                      {link.external ? (
                        <ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
                      ) : null}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="rp-footer-bottom">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{footer.copyright}</span>
            <span aria-hidden="true">·</span>
            <span>{footer.license}</span>
          </p>
          <div className="rp-prose flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <span>{footer.fontName}</span>
            <span aria-hidden="true">·</span>
            <a
              href="/projects/rpdf/OFL.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 transition-colors duration-200 ease-out hover:text-foreground hover:underline"
            >
              {footer.fontLicense}
              <span className="sr-only">{copy.meta.newTab}</span>
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 rounded-[4px] font-medium text-foreground transition-colors duration-200 ease-out hover:text-brand"
            >
              {footer.backToTop}
              <ArrowUp className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none flex justify-center overflow-hidden select-none"
      >
        <span className="rp-footer-word" dir="ltr">
          rPDF
        </span>
      </div>
    </footer>
  );
}
