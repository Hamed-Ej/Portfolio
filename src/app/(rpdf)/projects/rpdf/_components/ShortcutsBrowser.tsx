"use client";

import { useMemo, useState } from "react";
import { Input } from "@base-ui/react/input";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { SHORTCUT_GROUPS, SHORTCUTS, type ShortcutGroupId } from "../_lib/shortcuts";
import { SearchIcon } from "./icons";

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
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              id="shortcut-search"
              type="search"
              value={query}
              onValueChange={(value) => setQuery(value)}
              placeholder="e.g. zoom, bookmark, copy"
              autoComplete="off"
              className="h-11 w-full rounded-control border border-hairline bg-titlebar pr-3 pl-9 text-sm text-ink transition-colors duration-150 placeholder:text-muted hover:border-surface-raised"
            />
          </div>
        </div>

        <ToggleGroup
          value={[filter]}
          onValueChange={(values) => {
            const next = values[0] as Filter | undefined;
            setFilter(next ?? "all");
          }}
          aria-label="Filter shortcuts by group"
          className="flex flex-wrap gap-1.5"
        >
          {FILTERS.map((option) => (
            <Toggle
              key={option.id}
              value={option.id}
              className="inline-flex h-10 cursor-pointer items-center rounded-[7px] border border-hairline px-3 text-xs font-medium text-muted transition-colors duration-150 hover:text-ink data-pressed:border-accent data-pressed:bg-accent-dim data-pressed:text-ink"
            >
              {option.label}
            </Toggle>
          ))}
        </ToggleGroup>
      </div>

      <p className="mt-4 text-xs text-muted" aria-live="polite">
        {isFiltered
          ? `Showing ${visible.length} of ${SHORTCUTS.length} shortcuts`
          : `${SHORTCUTS.length} shortcuts`}
      </p>

      {grouped.length === 0 ? (
        <div className="mt-6 rounded-panel border border-hairline bg-titlebar p-6">
          <p className="text-sm text-ink">
            No shortcuts match &ldquo;{query.trim()}&rdquo;.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 cursor-pointer text-sm font-medium text-accent-text underline-offset-4 hover:underline"
          >
            Clear search and filters
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-8">
          {grouped.map((group) => (
            <section key={group.id} aria-labelledby={`shortcuts-${group.id}`}>
              <h3 id={`shortcuts-${group.id}`} className="text-sm font-medium text-ink">
                {group.label}
              </h3>
              <table className="mt-3 w-full border-collapse text-left">
                <tbody>
                  {group.items.map((shortcut) => (
                    <tr
                      key={`${shortcut.group}-${shortcut.action}`}
                      className="border-t border-hairline last:border-b"
                    >
                      <th
                        scope="row"
                        className="w-[50%] py-3 pr-3 text-left align-top font-normal sm:w-[44%]"
                      >
                        <span className="flex flex-wrap gap-1.5">
                          {shortcut.keys.map((key) => (
                            <kbd key={key} className="rpdf-kbd">
                              {key}
                            </kbd>
                          ))}
                        </span>
                      </th>
                      <td className="py-3 align-top text-sm text-muted">{shortcut.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
