import Link from 'next/link';

export function getCsrf() {
  const m = document.cookie.match(/(?:^|; )csrf_token=([^;]*)/);
  return m ? decodeURIComponent(m[1]) : '';
}

export function formatBytes(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—';
  if (n < 1024) return `${n} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = n / 1024;
  let unit = units[0];
  for (let i = 1; i < units.length && value >= 1024; i++) {
    value /= 1024;
    unit = units[i];
  }
  return `${value >= 100 ? Math.round(value) : value.toFixed(1)} ${unit}`;
}

export function formatRate(bytesPerSec: number | null): string {
  return bytesPerSec === null ? '—' : `${formatBytes(Math.round(bytesPerSec))}/s`;
}

export function formatUptime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m}m ${seconds % 60}s`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ${m % 60}m`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatMonth(isoMonth: string): string {
  const [y = '', m = ''] = isoMonth.split('-');
  const label = MONTHS[Number(m) - 1] ?? m;
  return y ? `${label} ${y.slice(2)}` : label;
}

export function calcMemory(mem: {
  total_bytes: number | null;
  available_bytes: number | null;
  free_bytes: number | null;
  buffers_bytes: number | null;
  cached_bytes: number | null;
} | null | undefined): { total: number | null; used: number | null; usedPct: number | null } {
  const total = mem?.total_bytes ?? null;
  if (!total || total <= 0) return { total: null, used: null, usedPct: null };
  const used =
    mem?.free_bytes != null && mem?.buffers_bytes != null && mem?.cached_bytes != null
      ? Math.max(0, total - mem.free_bytes - mem.buffers_bytes - mem.cached_bytes)
      : mem?.available_bytes != null
        ? Math.max(0, total - mem.available_bytes)
        : null;
  const usedPct = used != null ? Math.min(100, Math.max(0, (used / total) * 100)) : null;
  return { total, used, usedPct };
}

/* Solid inverted stat cell — always a link so hover means something. */
export function StatCell({
  label,
  value,
  sub,
  href,
}: {
  label: string;
  value: string;
  sub: string;
  href: string;
}) {
  return (
    <Link href={href} className="block bg-foreground text-background p-4 transition-opacity duration-200 hover:opacity-85">
      <div className="text-[10px] tracking-widest uppercase opacity-70">{label}</div>
      <div className="text-3xl font-black tracking-tighter tabular-nums mt-2">{value}</div>
      <div className="text-xs opacity-70 mt-1 truncate">{sub}</div>
    </Link>
  );
}

export function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-3 py-3">
      <span className="text-xs tracking-widest uppercase text-gray-500 shrink-0">{label}</span>
      <span aria-hidden="true" className="flex-1 border-b border-dotted border-gray-200 mb-1 min-w-4" />
      <span className="text-sm text-right tabular-nums truncate">{children}</span>
    </div>
  );
}

export function Meter({ percent }: { percent: number | null }) {
  if (percent === null) return null;
  const clamped = Math.min(100, Math.max(0, percent));
  return (
    <div className="h-1.5 bg-foreground/10 w-full mt-2" role="img" aria-label={`${Math.round(clamped)}% used`}>
      <div className="h-full bg-foreground" style={{ width: `${clamped}%` }} />
    </div>
  );
}

export function Panel({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="border border-gray-200 scroll-mt-24">
      <h2 className="text-xs tracking-widest uppercase px-4 py-3 border-b border-gray-200">
        {title}
      </h2>
      <div className="px-4">{children}</div>
    </section>
  );
}

/* btop-style box: title sits on the border. */
export function BtopBox({
  title,
  children,
  className = '',
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`relative border border-gray-200 px-4 pb-4 pt-5 ${className}`}>
      <h3 className="absolute -top-2.5 left-3 bg-background px-1.5 text-xs tracking-widest uppercase">{title}</h3>
      {children}
    </section>
  );
}

/* Labeled horizontal bar. */
export function BarRow({
  label,
  display,
  percent,
}: {
  label: string;
  display: string;
  percent: number | null;
}) {
  const clamped = percent != null ? Math.min(100, Math.max(0, percent)) : null;
  return (
    <div className="py-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs tracking-widest uppercase text-gray-500">{label}</span>
        <span className="text-xs tabular-nums">{display}</span>
      </div>
      <div className="h-2 bg-foreground/10 mt-1.5" role="img" aria-label={`${label} ${display}`}>
        {clamped != null ? <div className="h-full bg-foreground" style={{ width: `${clamped}%` }} /> : null}
      </div>
    </div>
  );
}

/* Publishing activity — posts created per month, last 12 months (SVG area chart). */
export function AreaChart({ data }: { data: { month: string; count: number }[] }) {
  if (data.length < 2) {
    return <div className="text-sm text-gray-500 py-16 text-center">Loading activity…</div>;
  }
  const W = 560;
  const H = 190;
  const padL = 30;
  const padR = 10;
  const top = 18;
  const base = 158;
  const max = Math.max(1, ...data.map((d) => d.count));
  const x = (i: number) => padL + (i * (W - padL - padR)) / (data.length - 1);
  const y = (v: number) => base - (v / max) * (base - top);
  const peak = data.reduce((acc, d, i) => (d.count > acc.count ? { count: d.count, i } : acc), { count: -1, i: 0 });
  const line = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d.count).toFixed(1)}`).join(' ');
  const area = `${line} L${x(data.length - 1).toFixed(1)},${base} L${x(0).toFixed(1)},${base} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto text-foreground" role="img" aria-label="Posts created per month, last 12 months">
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={padL} x2={W - padR} y1={base - f * (base - top)} y2={base - f * (base - top)} stroke="var(--border)" strokeWidth="1" />
      ))}
      <path d={area} fill="currentColor" fillOpacity={0.1} stroke="none" />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx={x(peak.i)} cy={y(peak.count)} r="3" fill="currentColor" />
      <text x={padL - 6} y={top + 4} textAnchor="end" fontSize="10" fill="currentColor" className="fill-gray-500 tabular-nums">
        {max}
      </text>
      <text x={x(0)} y={H - 8} fontSize="10" fill="currentColor" className="fill-gray-500">
        {formatMonth(data[0].month)}
      </text>
      <text x={x(data.length - 1)} y={H - 8} textAnchor="end" fontSize="10" fill="currentColor" className="fill-gray-500">
        {formatMonth(data[data.length - 1].month)}
      </text>
    </svg>
  );
}

/* Published vs drafts donut (SVG stroke arcs, monochrome). */
export function Donut({ published, draft }: { published: number; draft: number }) {
  const total = published + draft;
  const R = 52;
  const C = 2 * Math.PI * R;
  const pubLen = total > 0 ? (published / total) * C : 0;
  return (
    <div>
      <div className="relative w-[140px] mx-auto">
        <svg viewBox="0 0 140 140" className="w-full h-auto text-foreground" role="img" aria-label={`${published} published, ${draft} drafts`}>
          <circle cx="70" cy="70" r={R} fill="none" strokeWidth="18" stroke="currentColor" strokeOpacity={0.12} />
          {total > 0 ? (
            <>
              <circle cx="70" cy="70" r={R} fill="none" strokeWidth="18" stroke="currentColor" strokeDasharray={`${pubLen} ${C - pubLen}`} transform="rotate(-90 70 70)" />
              <circle cx="70" cy="70" r={R} fill="none" strokeWidth="18" strokeDasharray={`${C - pubLen} ${pubLen}`} strokeDashoffset={-pubLen} transform="rotate(-90 70 70)" className="stroke-gray-400" />
            </>
          ) : null}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black tracking-tighter tabular-nums">{total}</span>
          <span className="text-[10px] tracking-widest uppercase text-gray-500">Posts</span>
        </div>
      </div>
      <div className="mt-4 space-y-1.5 text-xs tracking-widest uppercase">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-foreground inline-block" aria-hidden="true" /> Published
          </span>
          <span className="tabular-nums">{published}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-gray-400 inline-block" aria-hidden="true" /> Drafts
          </span>
          <span className="tabular-nums">{draft}</span>
        </div>
      </div>
    </div>
  );
}

export function Widget({
  title,
  sub,
  children,
  className = '',
}: {
  title: string;
  sub: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`border border-gray-200 p-4 ${className}`}>
      <header className="pb-3 border-b border-gray-200 mb-4">
        <h2 className="text-xs tracking-widest uppercase">{title}</h2>
        <p className="text-[10px] tracking-widest uppercase text-gray-500 mt-1">{sub}</p>
      </header>
      {children}
    </section>
  );
}

/* Live load sparkline — client-side samples polled every 5s; dashed line = load == cpu count. */
export function LoadSparkline({ hist, cpu, heightClass = 'h-16' }: { hist: number[]; cpu: number | null; heightClass?: string }) {
  if (hist.length < 2) {
    return <div className="text-xs text-gray-500 py-3">Collecting live samples…</div>;
  }
  const W = 300;
  const H = 64;
  const maxV = Math.max(cpu ?? 0, ...hist, 0.1);
  const x = (i: number) => (i * W) / (hist.length - 1);
  const y = (v: number) => H - 4 - (v / maxV) * (H - 12);
  const line = hist.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={`w-full ${heightClass} text-foreground`} role="img" aria-label={`Load history, currently ${hist[hist.length - 1].toFixed(2)}`}>
      <path d={`${line} L${W},${H} L0,${H} Z`} fill="currentColor" fillOpacity={0.1} stroke="none" />
      {cpu ? (
        <line x1="0" x2={W} y1={y(cpu)} y2={y(cpu)} stroke="var(--border)" strokeWidth="1" strokeDasharray="3 3" />
      ) : null}
      <path d={line} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* Monochrome btop history chart with optional ceiling/threshold and peak/avg stats. */
export function MetricHistoryChart({
  values,
  label,
  unit = '',
  fixedMax,
  threshold,
  heightClass = 'h-16',
}: {
  values: (number | null)[];
  label: string;
  unit?: string;
  fixedMax?: number;
  threshold?: number | null;
  heightClass?: string;
}) {
  const clean = values.filter((v): v is number => v !== null && Number.isFinite(v));
  if (clean.length < 2) {
    return <div className="text-[11px] text-gray-500 py-4">Collecting samples…</div>;
  }
  const W = 320;
  const H = 64;
  const peak = Math.max(...clean);
  const avg = clean.reduce((a, b) => a + b, 0) / clean.length;
  const maxV = fixedMax ?? Math.max(threshold ?? 0, peak, 0.1);
  const x = (i: number) => (i * W) / (clean.length - 1);
  const y = (v: number) => H - 4 - (Math.min(maxV, Math.max(0, v)) / maxV) * (H - 10);
  const line = clean.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const fmt = (n: number) => (unit === '%' ? `${Math.round(n)}%` : `${n.toFixed(2)}${unit}`);
  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className={`w-full ${heightClass} text-foreground`}
        role="img"
        aria-label={`${label} history, latest ${fmt(clean[clean.length - 1])}`}
      >
        <path d={`${line} L${W},${H} L0,${H} Z`} fill="currentColor" fillOpacity={0.1} stroke="none" />
        {threshold && threshold <= maxV ? (
          <line x1="0" x2={W} y1={y(threshold)} y2={y(threshold)} stroke="var(--border)" strokeWidth="1" strokeDasharray="3 3" />
        ) : null}
        <path d={line} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="flex justify-between text-[10px] tracking-widest uppercase text-gray-500 pt-1 tabular-nums">
        <span>Avg {fmt(avg)}</span>
        <span>Peak {fmt(peak)}</span>
      </div>
    </div>
  );
}
