import {
  Focus,
  FolderOpen,
  Highlighter,
  Image as ImageIcon,
  Keyboard,
  Layers,
  Maximize2,
  Palette,
  PanelLeft,
  Search,
  ZoomIn,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./SectionHeader";
import type { FeatureId, RpdfCopy } from "../_lib/content";

const FEATURE_ICONS: Record<FeatureId, LucideIcon> = {
  native: Layers,
  render: ImageIcon,
  zoom: ZoomIn,
  highlight: Highlighter,
  tabs: FolderOpen,
  sidebar: PanelLeft,
  search: Search,
  themes: Palette,
  focus: Focus,
  keyboard: Keyboard,
};

const FEATURE_SPANS: Record<FeatureId, string> = {
  native: "md:col-span-2 lg:col-span-6",
  render: "lg:col-span-3",
  zoom: "lg:col-span-3",
  highlight: "lg:col-span-4",
  tabs: "lg:col-span-4",
  sidebar: "lg:col-span-4",
  search: "lg:col-span-4",
  themes: "lg:col-span-4",
  focus: "lg:col-span-4",
  keyboard: "lg:col-span-12",
};

const THEME_COLORS = ["#f4efe6", "#b9ab99", "#3a3835", "#d8b98c"];

function FeatureVisual({ id, copy }: { id: FeatureId; copy: RpdfCopy }) {
  const visuals = copy.featureVisuals;

  if (id === "native") {
    return (
      <div className="rp-zero-row">
        {visuals.zeroStats.map((stat, index) => (
          <div key={stat.label} className="rp-zero-item">
            <span className={cn("rp-zero-value", index === 0 && "rp-zero-value-accent")}>
              {stat.value}
            </span>
            <span className="rp-zero-label">{stat.label}</span>
          </div>
        ))}
      </div>
    );
  }

  if (id === "render") {
    return (
      <div className="flex flex-col items-center gap-3">
        <div className="rp-render-scales">
          {visuals.renderScale.map((scale, index) => (
            <span
              key={scale}
              className={cn(
                "font-semibold tracking-[-0.04em]",
                index === 0 && "text-sm text-muted-foreground",
                index === 1 && "text-xl text-foreground sm:text-2xl",
                index === 2 && "rp-render-max",
              )}
            >
              {scale}
            </span>
          ))}
        </div>
        <div className="rp-render-bar" aria-hidden="true" />
      </div>
    );
  }

  if (id === "zoom") {
    return (
      <div className="rp-zoom-visual">
        <span className="rp-zoom-ring" aria-hidden="true" />
        <span className="rp-zoom-core" aria-hidden="true" />
        <span className="rp-zoom-value">{visuals.zoomValue}</span>
        <span className="rp-zoom-chip" dir="ltr">
          {visuals.zoomChip}
        </span>
      </div>
    );
  }

  if (id === "highlight") {
    return (
      <div className="rp-highlight-visual">
        <div className="rp-highlight-swatches" aria-hidden="true">
          {visuals.highlightColors.map((color, index) => (
            <span
              key={color}
              className={cn("rp-highlight-dot", index === 0 && "rp-highlight-dot-active")}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <kbd className="rp-key" dir="ltr">
          Ctrl+Shift+H
        </kbd>
      </div>
    );
  }

  if (id === "tabs") {
    return (
      <div className="rp-tabs-visual" aria-hidden="true">
        <span className="rp-tab-shape">
          <span />
        </span>
        <span className="rp-tab-shape rp-tab-shape-active">
          <span />
        </span>
        <span className="rp-tab-add">+</span>
      </div>
    );
  }

  if (id === "sidebar") {
    return (
      <div className="rp-sidebar-chips">
        {visuals.sidebarTabs.map((label, index) => (
          <span key={label} className={cn("rp-chip", index === 0 && "rp-chip-active")}>
            {label}
          </span>
        ))}
      </div>
    );
  }

  if (id === "search") {
    return (
      <div className="rp-search-mock">
        <Search className="size-3.5 shrink-0 text-brand" aria-hidden="true" />
        <span>{visuals.searchLabel}</span>
        <span className="rp-search-keys" dir="ltr">
          {visuals.searchKeys}
        </span>
      </div>
    );
  }

  if (id === "themes") {
    return (
      <div className="rp-theme-swatches">
        {visuals.themeNames.map((name, index) => (
          <span key={name} className="rp-theme-swatch-wrap">
            <span
              aria-hidden="true"
              className="rp-theme-swatch"
              style={{ backgroundColor: THEME_COLORS[index] }}
            />
            <span className="rp-theme-swatch-name">{name}</span>
          </span>
        ))}
      </div>
    );
  }

  if (id === "focus") {
    return (
      <div className="rp-focus-tiles" aria-hidden="true">
        <span className="rp-focus-tile rp-focus-tile-active">
          <Focus className="size-5" />
        </span>
        <span className="rp-focus-tile">
          <Maximize2 className="size-5" />
        </span>
      </div>
    );
  }

  return (
    <div className="rp-keys-row">
      {visuals.keyboardKeys.map((key) => (
        <kbd key={key} className="rp-key" dir="ltr">
          {key}
        </kbd>
      ))}
    </div>
  );
}

export function FeaturesSection({ copy }: { copy: RpdfCopy }) {
  const { features } = copy;

  return (
    <section id="features" aria-labelledby="features-title" className="rp-section bg-background-deep">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <SectionHeader
          id="features-title"
          eyebrow={features.eyebrow}
          titleTop={features.titleTop}
          titleAccent={features.titleAccent}
          body={features.body}
        />

        <div className="rp-feature-grid">
          {features.items.map((feature) => {
            const Icon = FEATURE_ICONS[feature.id];
            return (
              <article
                key={feature.id}
                className={cn("rp-feature-card", FEATURE_SPANS[feature.id])}
              >
                <div className="rp-feature-visual">
                  <FeatureVisual id={feature.id} copy={copy} />
                </div>
                <div className="rp-feature-body">
                  <div className="flex items-center gap-2.5">
                    <span className="rp-feature-icon">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <h3 className="rp-feature-title">{feature.title}</h3>
                  </div>
                  <p className="rp-feature-text">{feature.body}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
