---
name: frontend-design
description: Create distinctive production-grade frontend interfaces for Next.js + Tailwind brutalist sites. Guides token system (oklch), typography, motion, a11y, and anti-slop checks for this portfolio.
license: MIT
compatibility: opencode
---

# Frontend Design Skill — ejbari.me

Use for any UI work in this repo (Next 16 App Router, Tailwind 4, JetBrains Mono, monochrome brutalist).

## Design System for this Project

**Palette — Restrained monochrome (tinted Oklch, no pure #000/#fff):**
- `--background: oklch(0.985 0.002 0)` (#fafafa) / `.dark oklch(0.145 0 0)` (#0a0a0a)
- `--foreground: oklch(0.145 0 0)` / `.dark oklch(0.985 0.002 0)`
- `--gray-50..900` scale inverted for dark via CSS variables, mapped via `@theme inline`
- Accent: none — hover inverts `bg-foreground text-background` as signature
- Contrast: `text-gray-400` `#9ca3af` fails AA on light → use `gray-500`+ for body, `gray-400` only for labels

**Typography:**
- Display: JetBrains Mono variable (`--font-mono`), `tracking-tighter font-black`, `text-7xl/md:text-9xl` hero
- Body: same mono, `leading-relaxed`, `text-gray-500 dark:text-gray-400`
- Keep `tracking-widest uppercase text-xs` for labels, no second family

**Layout:**
- Max `5xl mx-auto px-6`, hairline `border-gray-200 dark:border-gray-800`, `backdrop-blur-md bg-background/80` nav, no radius, dense grid, whitespace over chrome
- Signature: reveal stagger `0.12` + inverted hover on cards

**Motion:**
- Framer Motion `LazyMotion domAnimation` or CSS `@keyframes` — respects `prefers-reduced-motion`
- 200ms hover, 300ms page transition, one orchestrated stagger per page

**Quality floor:**
- `suppressHydrationWarning` + blocking theme script, `aria-label`, focus-visible, responsive, `next/image` with sizes

## When to use

- New pages/components (`/blog`, `/admin`), theme work, any visual polish

## Hard rules

- No purple/cream defaults, no Inter/Roboto, no extra accent color
- Semantic tokens (`bg-background`) not scattered `dark:` overrides unless needed
- `@theme inline` not `@theme` (v4 dark mode gotcha)

## Admin dashboard patterns (`/admin`)

- Data from `GET /api/admin/dashboard` (see `backend/app/routes/admin.py`); page is a Client Component fetching with `credentials: 'include'`, posts list from `/api/admin/posts`
- `StatCard`: label + `text-3xl font-black tracking-tighter tabular-nums` value + muted sub-context; always a real `href` (hover invert must go somewhere), `group-hover:text-background/70` for label/sub on invert
- `Panel`: hairline border, numbered `// 02_SERVER` / `// 03_SITE` header row (`text-xs tracking-widest uppercase`, `px-4 py-3`), `InfoRow`s at `py-3` as ledger lines — label, dotted leader (`border-b border-dotted border-gray-300 dark:border-gray-700`), `tabular-nums` value right; `Meter` = `h-1.5` track (`bg-gray-100 dark:bg-gray-800`) + `bg-foreground` fill, value text always carries the % (never meter alone)
- Admin shell (structure from classic template, skin ours): bordered shell with top bar (brand left, square `HE` avatar/user chip + Logout right) and a **canvas-matched sidebar** (`bg-background` + hairline `border-r`; solid inverted blocks read patchy across themes — only the active nav item inverts `bg-foreground text-background`, inactive items are `text-gray-500` with token-flipping `hover:bg-gray-100`). Square avatar + `● Online` in the profile block, mobile = horizontal chip nav, posts search lives on the Posts page. Inside the root `max-w-5xl` container — no full-bleed hacks
- Widgets grid: `Publishing activity` SVG area chart (posts/month, last 12 — endpoint field `site.posts_by_month`; angular polyline, `currentColor` fill at 10% opacity, hairline gridlines via `var(--border)`, peak dot, first/last month labels) beside a `Content split` SVG donut (published vs drafts, center total, square-swatch legend); below, solid inverted 2×2 `StatCell`s beside a `Vitals` widget (labeled `BarRow`s for load/mem/disk + solid/bordered button pair)
- Live + reliability: dashboard polls `/api/admin/dashboard` every 5s (paused when tab hidden) feeding a `LoadSparkline` (dashed threshold at load == cpu count) in Vitals; `// 04_UPTIME` shows 24h/7d % + downtime windows from `Downtime` rows, `// 05_HEALTH` renders threshold issues from the endpoint (`ok` / `▲ warning` / solid-inverted `critical` chip — no colored dots). Hover lesson: this project's gray scale inverts in dark mode, so `dark:hover:bg-gray-900` is near-white — use token-flipping classes (`hover:bg-gray-100`) without `dark:` variants for hover surfaces
- Multi-page structure: admin is a route group `src/app/admin/(panel)/` — shared `AdminShell` (topbar + inverted sidebar, active state via `usePathname`) wraps separate pages: Overview `/admin`, Server `/admin/server`, Site `/admin/site`, Posts `/admin/posts` (login stays outside the shell). Each page uses `useLiveDashboard` (polls 5s, derives per-core CPU % + network rates from consecutive `cpu_times`/`network` samples, load-history buffer)
- Server page is btop-like: `BtopBox`es (title on the border) for CPU (per-core bars), Load (sparkline), Memory (stacked used/cached/buffers bar + swap), Network (↓/↑ rates + cumulative totals), Disk, System; Uptime/Health panels live at the bottom of this page, not on Overview
- Section numbering within pages: `// 01_OVERVIEW` (overview stats), `// 02_SERVER`/`// 03_SITE` were folded into their pages; posts catalog rows carry `01 02…` indexes
- States: loading text, dashed-box error for secondary data failing (posts keep working), `active:` invert press feedback on bordered buttons
