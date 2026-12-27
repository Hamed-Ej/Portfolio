import { Check } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import type { RpdfCopy } from "../_lib/content";

export function CraftSection({ copy }: { copy: RpdfCopy }) {
  const { craft } = copy;

  return (
    <section id="craft" aria-labelledby="problem-title" className="rp-section bg-background">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <SectionHeader
          id="problem-title"
          eyebrow={craft.eyebrow}
          titleTop={craft.titleTop}
          titleAccent={craft.titleAccent}
          body={craft.body}
        />

        <div className="rp-stack-panel">
          <div className="rp-stack-grid">
            {[craft.typical, craft.native].map((column, columnIndex) => {
              const native = columnIndex === 1;
              return (
                <div key={column.title} className={native ? "rp-arch rp-arch-native" : "rp-arch"}>
                  <div className="rp-arch-head">
                    <p className={native ? "rp-arch-eyebrow rp-arch-eyebrow-accent" : "rp-arch-eyebrow"}>
                      {column.eyebrow}
                    </p>
                    <h3 className="rp-arch-title">{column.title}</h3>
                  </div>
                  <ol className="rp-arch-layers">
                    {column.layers.map((layer, index) => (
                      <li key={layer} className="rp-layer">
                        <span>{layer}</span>
                        <span className="rp-layer-tag" aria-hidden="true">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>

          <div className="rp-stack-aside">
            <span className="rp-aside-check" aria-hidden="true">
              <Check className="size-3.5" />
            </span>
            <p>{craft.aside}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
