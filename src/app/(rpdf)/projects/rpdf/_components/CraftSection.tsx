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
            <div className="rp-arch">
              <div className="rp-arch-head">
                <p className="rp-arch-eyebrow">{craft.typical.eyebrow}</p>
                <h3 className="rp-arch-title">{craft.typical.title}</h3>
              </div>
              <div className="rp-arch-layers" aria-hidden="true">
                {craft.typical.layers.map((layer, index) => (
                  <div key={layer} className="rp-layer">
                    <span>{layer}</span>
                    <span className="rp-layer-tag">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rp-arch rp-arch-native">
              <div className="rp-arch-head">
                <p className="rp-arch-eyebrow rp-arch-eyebrow-accent">{craft.native.eyebrow}</p>
                <h3 className="rp-arch-title">{craft.native.title}</h3>
              </div>
              <div className="rp-arch-layers" aria-hidden="true">
                {craft.native.layers.map((layer, index) => (
                  <div key={layer} className="rp-layer">
                    <span>{layer}</span>
                    <span className="rp-layer-tag">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                ))}
              </div>
            </div>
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
