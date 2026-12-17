"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SHORTCUT_GROUPS, SHORTCUTS, type ShortcutGroupId } from "../_lib/shortcuts";

type Filter = "all" | ShortcutGroupId;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  ...SHORTCUT_GROUPS.map((group) => ({ id: group.id as Filter, label: group.label })),
];

export function ShortcutsBrowser() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const normalized = query.trim().toLowerCase();
  const isFiltered = normalized.length > 0 || filter !== "all";

  const visible = useMemo(
    () =>
      SHORTCUTS.filter((shortcut) => {
        if (filter !== "all" && shortcut.group !== filter) return false;
        if (!normalized) return true;
        const haystack = `${shortcut.action} ${shortcut.keys.join(" ")}`.toLowerCase();
        return haystack.includes(normalized);
      }),
    [filter, normalized],
  );

  const grouped = SHORTCUT_GROUPS.map((group) => ({
    ...group,
    index: SHORTCUT_GROUPS.findIndex((g) => g.id === group.id) + 1,
    items: visible.filter((shortcut) => shortcut.group === group.id),
  })).filter((group) => group.items.length > 0);

  function clearFilters() {
    setQuery("");
    setFilter("all");
  }

  return (
    <div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="w-full max-w-sm">
          <label
            htmlFor="shortcut-search"
            className="mb-2 block text-sm font-medium text-ink"
          >
            Search shortcuts
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            />
            <Input
              id="shortcut-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. zoom, bookmark, copy"
              autoComplete="off"
              className="h-12 rounded-xl border-hairline bg-titlebar pr-4 pl-10 text-[15px] shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset] placeholder:text-muted"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:items-end">
          <ToggleGroup
            value={[filter]}
            onValueChange={(values) => {
              const next = values[0] as Filter | undefined;
              setFilter(next ?? "all");
            }}
            aria-label="Filter shortcuts by group"
            className="flex flex-wrap gap-2 lg:justify-end"
          >
            {FILTERS.map((option) => (
              <Toggle
                key={option.id}
                value={option.id}
                className="inline-flex h-9 cursor-pointer items-center rounded-full border border-hairline bg-canvas/60 px-3.5 text-[13px] font-medium text-muted transition-[background-color,border-color,color,box-shadow] duration-200 ease-out outline-none hover:border-hairline-strong hover:bg-surface/60 hover:text-ink data-pressed:border-accent data-pressed:bg-accent data-pressed:text-on-accent data-pressed:shadow-[0_6px_22px_-8px_rgba(255,122,26,0.8)]"
              >
                {option.label}
              </Toggle>
            ))}
          </ToggleGroup>

          <div className="flex w-full flex-wrap items-center justify-between gap-3 lg:w-auto lg:justify-end">
            <p aria-live="polite" className="font-mono text-[11.5px] tracking-[0.08em] text-muted">
              {isFiltered
                ? `Showing ${visible.length} of ${SHORTCUTS.length} shortcuts`
                : `${SHORTCUTS.length} shortcuts`}
            </p>
            <Badge variant="outline" className="hidden border-hairline bg-titlebar/60 text-[11.5px] text-muted sm:inline-flex">
              rPDF v0.0.1 · complete list
            </Badge>
          </div>
        </div>
      </div>

      {grouped.length === 0 ? (
        <Card className="mt-6 gap-0 rounded-card border-hairline bg-titlebar/75 py-0">
          <CardContent className="px-5 py-6 sm:px-6 sm:py-8">
            <p className="text-sm text-ink">
              No shortcuts match &ldquo;{query.trim()}&rdquo;.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 cursor-pointer text-sm font-medium text-accent-text underline-offset-4 transition-colors duration-200 hover:text-ink hover:underline"
            >
              Clear search and filters
            </button>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-6 columns-1 gap-4 lg:columns-2">
          {grouped.map((group) => (
            <Card
              key={group.id}
              className="card-sheen mb-4 gap-0 overflow-hidden rounded-card border-hairline bg-titlebar/70 py-0 break-inside-avoid hover:border-hairline-strong"
            >
              <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-hairline bg-white/[0.02] px-5 py-3.5 sm:px-6">
                <h3
                  id={`shortcuts-${group.id}`}
                  className="text-[15px] font-medium tracking-[-0.015em] text-ink"
                >
                  {group.label}
                </h3>
                <span
                  aria-hidden="true"
                  className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-accent/20 bg-accent-dim/40 px-1.5 font-mono text-[10.5px] text-accent-text"
                >
                  {String(group.index).padStart(2, "0")}
                </span>
              </CardHeader>
              <CardContent className="px-5 sm:px-6">
                <table className="w-full border-collapse text-left">
                  <tbody>
                    {group.items.map((shortcut) => (
                      <tr
                        key={`${shortcut.group}-${shortcut.action}`}
                        className="border-b border-hairline transition-colors duration-200 ease-out last:border-b-0 hover:bg-white/[0.03]"
                      >
                        <th
                          scope="row"
                          className={cn(
                            "w-[46%] py-3.5 pr-4 text-left align-top font-normal sm:w-[40%]",
                          )}
                        >
                          <span className="flex flex-wrap gap-1.5">
                            {shortcut.keys.map((key) => (
                              <kbd key={key} className="rpdf-kbd text-[11px] sm:text-xs">
                                {key}
                              </kbd>
                            ))}
                          </span>
                        </th>
                        <td className="py-3.5 align-top text-[14.5px] leading-[1.65] text-muted">
                          {shortcut.action}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
