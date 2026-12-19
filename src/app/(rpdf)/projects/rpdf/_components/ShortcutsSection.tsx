"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Locale, RpdfCopy, ShortcutGroupId } from "../_lib/content";
import {
  SHORTCUTS,
  SHORTCUT_COUNT,
  SHORTCUT_GROUPS,
  type ShortcutDef,
} from "../_lib/shortcuts";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./SectionHeader";

const FILTER_IDS: ShortcutGroupId[] = ["all", ...SHORTCUT_GROUPS];

function ShortcutKeys({ shortcut }: { shortcut: ShortcutDef }) {
  return (
    <div className="rp-shortcut-keys">
      {shortcut.keys.map((key, index) => (
        <kbd key={`${shortcut.id}-${index}`} className="rp-key" dir="ltr">
          {key}
        </kbd>
      ))}
    </div>
  );
}

export function ShortcutsSection({ copy, locale }: { copy: RpdfCopy; locale: Locale }) {
  const { shortcuts } = copy;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ShortcutGroupId>("all");

  const numberFormat = useMemo(
    () => new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US"),
    [locale],
  );

  const normalized = query.trim().toLowerCase();
  const isFiltered = normalized.length > 0 || filter !== "all";

  const visible = useMemo(
    () =>
      SHORTCUTS.filter((shortcut) => {
        if (filter !== "all" && shortcut.group !== filter) return false;
        if (!normalized) return true;
        const haystack = `${shortcut.action[locale]} ${shortcut.keys.join(" ")}`.toLowerCase();
        return haystack.includes(normalized);
      }),
    [filter, locale, normalized],
  );

  const grouped = SHORTCUT_GROUPS.map((group, index) => ({
    id: group,
    index: index + 1,
    items: visible.filter((shortcut) => shortcut.group === group),
  })).filter((group) => group.items.length > 0);

  function clearFilters() {
    setQuery("");
    setFilter("all");
  }

  const countLabel = isFiltered
    ? shortcuts.showingTemplate
        .replace("{visible}", numberFormat.format(visible.length))
        .replace("{total}", numberFormat.format(SHORTCUT_COUNT))
    : shortcuts.total;

  return (
    <section
      id="shortcuts"
      aria-labelledby="shortcuts-title"
      className="rp-section bg-background-deep"
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <SectionHeader
          id="shortcuts-title"
          eyebrow={shortcuts.eyebrow}
          titleTop={shortcuts.titleTop}
          titleAccent={shortcuts.titleAccent}
          body={shortcuts.body}
        />

        <div className="rp-shortcuts-shell">
          <div className="rp-shortcuts-controls">
            <div className="w-full max-w-sm">
              <label
                htmlFor="shortcut-search"
                className="mb-2 block text-[13px] font-medium text-foreground"
              >
                {shortcuts.searchLabel}
              </label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  id="shortcut-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={shortcuts.searchPlaceholder}
                  autoComplete="off"
                  className="rp-search-input ps-10 pe-4"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:items-end">
              <div
                role="group"
                aria-label={shortcuts.filterLabel}
                className="flex flex-wrap gap-2 lg:justify-end"
              >
                {FILTER_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={filter === id}
                    onClick={() => setFilter(id)}
                    className={cn("rp-filter-pill", filter === id && "rp-filter-pill-active")}
                  >
                    {shortcuts.tabLabels[id]}
                  </button>
                ))}
              </div>

              <div className="rp-shortcuts-summary">
                <p aria-live="polite" className="rp-count-label">
                  {countLabel}
                </p>
                <span className="rp-count-badge">{shortcuts.badge}</span>
              </div>
            </div>
          </div>

          {grouped.length === 0 ? (
            <div className="rp-empty-state">
              <p className="text-sm text-foreground">{shortcuts.emptyTitle}</p>
              <button type="button" onClick={clearFilters} className="rp-text-link cursor-pointer text-sm">
                {shortcuts.clearFilters}
              </button>
            </div>
          ) : (
            <div className="rp-shortcut-groups">
              {grouped.map((group) => (
                <article key={group.id} className="rp-shortcut-group">
                  <header className="rp-shortcut-group-head">
                    <h3 id={`shortcuts-${group.id}`} className="rp-shortcut-group-title">
                      {shortcuts.tabLabels[group.id]}
                    </h3>
                    <span
                      aria-hidden="true"
                      className="rp-shortcut-group-index"
                      dir="ltr"
                    >
                      {String(group.index).padStart(2, "0")}
                    </span>
                  </header>
                  <div className="rp-shortcut-list">
                    {group.items.map((shortcut) => (
                      <div key={`${group.id}-${shortcut.id}`} className="rp-shortcut-row">
                        <span className="rp-shortcut-action">{shortcut.action[locale]}</span>
                        <ShortcutKeys shortcut={shortcut} />
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="rp-shortcuts-note">{shortcuts.note}</p>
        </div>
      </div>
    </section>
  );
}
