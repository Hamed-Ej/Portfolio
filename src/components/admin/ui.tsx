'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Info,
  Trash2,
  X,
  XCircle,
  type LucideIcon,
} from 'lucide-react';

export const btnPrimary =
  'inline-flex items-center justify-center gap-1.5 rounded-[7px] bg-foreground text-background px-3.5 py-2 text-sm font-medium transition-opacity duration-150 hover:opacity-88 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

export const btnSecondary =
  'inline-flex items-center justify-center gap-1.5 rounded-[7px] border border-[var(--admin-border)] bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:border-[var(--admin-border-strong)] hover:bg-[var(--admin-surface)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

export const btnGhost =
  'inline-flex items-center justify-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-sm font-medium text-[var(--admin-muted)] transition-colors duration-150 hover:text-foreground hover:bg-[var(--admin-surface-strong)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

export const inputCls =
  'w-full rounded-[7px] border border-[var(--admin-border)] bg-background px-3 py-2 text-sm text-foreground placeholder:text-[var(--admin-faint)] transition-colors duration-150 hover:border-[var(--admin-border-strong)] focus:border-foreground focus:outline-none';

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

export function formatDateShort(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const diffSec = Math.round((Date.now() - Date.parse(iso)) / 1000);
  if (!Number.isFinite(diffSec)) return '—';
  if (diffSec < 60) return 'just now';
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  if (days < 30) return `${days}d ago`;
  return formatDateShort(iso);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatMonth(isoMonth: string): string {
  const [y = '', m = ''] = isoMonth.split('-');
  const label = MONTHS[Number(m) - 1] ?? m;
  return y ? `${label} ${y.slice(2)}` : label;
}

export function calcMemory(
  mem: {
    total_bytes: number | null;
    available_bytes: number | null;
    free_bytes: number | null;
    buffers_bytes: number | null;
    cached_bytes: number | null;
  } | null | undefined,
): { total: number | null; used: number | null; usedPct: number | null } {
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

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-6 border-b border-[var(--admin-border)]">
      <div className="min-w-0">
        <h1 className="text-2xl sm:text-[28px] font-bold tracking-[-0.03em] leading-tight text-foreground">
          {title}
        </h1>
        <p className="text-sm text-[var(--admin-muted)] mt-1">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div> : null}
    </div>
  );
}

export function Panel({
  title,
  action,
  id,
  className = '',
  bodyClassName = '',
  children,
}: {
  title: string;
  action?: React.ReactNode;
  id?: string;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={`rounded-[10px] border border-[var(--admin-border)] bg-background scroll-mt-20 ${className}`}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--admin-border)]">
        <h2 className="text-sm font-semibold tracking-[-0.01em] text-foreground">{title}</h2>
        {action ? <div className="flex items-center gap-2 shrink-0">{action}</div> : null}
      </div>
      <div className={bodyClassName || 'p-4'}>{children}</div>
    </section>
  );
}

export function InfoRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5 border-b border-[var(--admin-border)] last:border-b-0">
      <span className="text-sm text-[var(--admin-muted)] shrink-0">{label}</span>
      <span className="text-sm text-right text-foreground min-w-0 truncate font-mono text-[13px] tabular-nums">
        {children}
      </span>
    </div>
  );
}

type BadgeStatus = 'published' | 'draft' | 'ok' | 'warning' | 'critical' | 'info';

const STATUS_BADGE: Record<
  BadgeStatus,
  { icon: LucideIcon; className: string; label: string }
> = {
  published: {
    icon: CheckCircle2,
    className: 'text-[var(--admin-ok)] bg-[var(--admin-ok-bg)]',
    label: 'Published',
  },
  ok: {
    icon: CheckCircle2,
    className: 'text-[var(--admin-ok)] bg-[var(--admin-ok-bg)]',
    label: 'Healthy',
  },
  draft: {
    icon: CircleDashed,
    className: 'text-[var(--admin-muted)] bg-[var(--admin-surface-strong)]',
    label: 'Draft',
  },
  warning: {
    icon: AlertTriangle,
    className: 'text-[var(--admin-warn)] bg-[var(--admin-warn-bg)]',
    label: 'Warning',
  },
  critical: {
    icon: XCircle,
    className: 'text-[var(--admin-danger)] bg-[var(--admin-danger-bg)]',
    label: 'Critical',
  },
  info: {
    icon: Info,
    className: 'text-[var(--admin-muted)] bg-[var(--admin-surface-strong)]',
    label: 'Note',
  },
};

export function StatusBadge({
  status,
  label,
}: {
  status: BadgeStatus;
  label?: string;
}) {
  const meta = STATUS_BADGE[status];
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-xs font-medium whitespace-nowrap ${meta.className}`}
    >
      <Icon size={12} aria-hidden="true" className="shrink-0" />
      {label ?? meta.label}
    </span>
  );
}

export function LangBadge({ lang }: { lang?: string }) {
  const fa = lang === 'fa';
  return (
    <span className="inline-flex items-center rounded-[5px] border border-[var(--admin-border)] px-1.5 py-0.5 text-[11px] font-mono font-medium text-[var(--admin-muted)] whitespace-nowrap">
      {fa ? 'FA' : 'EN'}
    </span>
  );
}

export function Notice({
  tone,
  children,
  onDismiss,
}: {
  tone: 'ok' | 'danger' | 'warn';
  children: React.ReactNode;
  onDismiss?: () => void;
}) {
  const cls: Record<'ok' | 'danger' | 'warn', string> = {
    ok: 'border-[var(--admin-ok)]/30 bg-[var(--admin-ok-bg)] text-[var(--admin-ok)]',
    warn: 'border-[var(--admin-warn)]/35 bg-[var(--admin-warn-bg)] text-[var(--admin-warn)]',
    danger: 'border-[var(--admin-danger-border)] bg-[var(--admin-danger-bg)] text-[var(--admin-danger)]',
  };
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-[8px] border px-3.5 py-2.5 text-sm ${cls[tone]}`}
    >
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="shrink-0 opacity-70 hover:opacity-100 cursor-pointer p-0.5"
        >
          <X size={15} />
        </button>
      ) : null}
    </div>
  );
}

export function ConfirmDeleteButton({
  onConfirm,
  disabled,
  label = 'Delete',
  confirmLabel = 'Confirm delete',
}: {
  onConfirm: () => void | Promise<void>;
  disabled?: boolean;
  label?: string;
  confirmLabel?: string;
}) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4500);
    return () => clearTimeout(t);
  }, [armed]);

  if (armed) {
    return (
      <span className="inline-flex items-center gap-1">
        <button
          type="button"
          disabled={disabled}
          onClick={async () => {
            setArmed(false);
            await onConfirm();
          }}
          className="inline-flex items-center rounded-[6px] bg-[var(--admin-danger)] text-white font-medium cursor-pointer hover:opacity-90 disabled:opacity-50 px-2 py-1 text-xs"
        >
          {confirmLabel}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => setArmed(false)}
          className="inline-flex items-center rounded-[6px] border border-[var(--admin-border)] bg-background text-[var(--admin-muted)] cursor-pointer hover:text-foreground px-2 py-1 text-xs"
        >
          Cancel
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => setArmed(true)}
      className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--admin-danger-border)] bg-background px-2 py-1 text-xs font-medium text-[var(--admin-danger)] transition-colors duration-150 hover:bg-[var(--admin-danger-bg)] disabled:opacity-50 cursor-pointer"
      aria-label={label}
    >
      <Trash2 size={13} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-[10px] border border-dashed border-[var(--admin-border-strong)] bg-[var(--admin-surface)] px-6 py-10 text-center">
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="text-sm text-[var(--admin-muted)] mt-1 max-w-md mx-auto">{description}</p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function BarRow({
  label,
  display,
  percent,
  warnAt = 75,
  criticalAt = 90,
}: {
  label: string;
  display: string;
  percent: number | null;
  warnAt?: number;
  criticalAt?: number;
}) {
  const clamped = percent != null ? Math.min(100, Math.max(0, percent)) : null;
  const barColor =
    clamped == null
      ? 'bg-foreground'
      : clamped >= criticalAt
        ? 'bg-[var(--admin-danger)]'
        : clamped >= warnAt
          ? 'bg-[var(--signal)]'
          : 'bg-foreground';

  return (
    <div className="py-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm text-[var(--admin-muted)]">{label}</span>
        <span className="text-sm font-mono tabular-nums text-foreground">{display}</span>
      </div>
      <div
        className="h-1.5 rounded-[2px] bg-[var(--admin-surface-strong)] mt-1.5 overflow-hidden"
        role="img"
        aria-label={`${label} ${display}`}
      >
        {clamped != null ? (
          <div className={`h-full transition-[width] duration-300 ${barColor}`} style={{ width: `${clamped}%` }} />
        ) : null}
      </div>
    </div>
  );
}

export function SegmentedBar({
  items,
  label,
}: {
  items: { key: string; label: string; count: number; colorClass: string }[];
  label: string;
}) {
  const total = items.reduce((sum, item) => sum + item.count, 0);
  return (
    <div>
      <div
        className="flex h-2.5 w-full rounded-[3px] bg-[var(--admin-surface-strong)] overflow-hidden gap-px"
        role="img"
        aria-label={label}
      >
        {total > 0
          ? items
              .filter((i) => i.count > 0)
              .map((item) => (
                <div
                  key={item.key}
                  className={`h-full ${item.colorClass}`}
                  style={{ width: `${(item.count / total) * 100}%` }}
                />
              ))
          : null}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-3">
        {items.map((item) => {
          const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
          return (
            <div key={item.key} className="flex items-center gap-2 text-sm">
              <span className={`size-2.5 rounded-[2px] shrink-0 ${item.colorClass}`} aria-hidden="true" />
              <span className="text-[var(--admin-muted)]">{item.label}</span>
              <span className="font-mono text-[13px] tabular-nums text-foreground font-medium">
                {item.count}
              </span>
              {total > 0 ? (
                <span className="font-mono text-xs tabular-nums text-[var(--admin-faint)]">
                  {pct}%
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  label,
  size = 'md',
}: {
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: React.ReactNode }[];
  label: string;
  size?: 'sm' | 'md';
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-[7px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-0.5"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`rounded-[5px] text-xs font-medium transition-colors cursor-pointer ${
            size === 'sm' ? 'px-2.5 py-1' : 'px-2.5 py-1.5'
          } ${
            value === option.value
              ? 'bg-background text-foreground border border-[var(--admin-border)]'
              : 'text-[var(--admin-muted)] hover:text-foreground border border-transparent'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/* Posts created bar chart (12 months, counts created_at including drafts). */
export function ActivityChart({ data }: { data: { month: string; count: number }[] }) {
  if (data.length === 0) {
    return <div className="text-sm text-[var(--admin-muted)] py-10 text-center">No activity data yet.</div>;
  }
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const peak = Math.max(...data.map((d) => d.count));
  const W = 600;
  const H = 176;
  const padL = 28;
  const padR = 8;
  const top = 16;
  const base = 146;
  const plotW = W - padL - padR;
  const slotW = plotW / data.length;
  const barW = Math.min(28, slotW * 0.62);
  const yTicks = peak <= 1 ? [0, 1] : [0, Math.round(max / 2), max];

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto"
        role="img"
        aria-label={`${total} posts created over the last ${data.length} months`}
      >
        {yTicks.map((tick) => {
          const y = base - (tick / max) * (base - top);
          return (
            <g key={tick}>
              <line
                x1={padL}
                x2={W - padR}
                y1={y}
                y2={y}
                stroke="var(--admin-border)"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10"
                className="fill-[var(--admin-faint)] font-mono tabular-nums"
              >
                {tick}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const cx = padL + slotW * i + slotW / 2;
          const isZero = d.count === 0;
          const h = isZero ? 2 : Math.max(4, (d.count / max) * (base - top));
          const isCurrent = i === data.length - 1;
          const isPeak = peak > 0 && d.count === peak;
          const showLabel = i === 0 || i === Math.floor(data.length / 2) || i === data.length - 1 || i % 3 === 0;
          return (
            <g key={d.month}>
              <rect
                x={cx - barW / 2}
                y={isZero ? base - 2 : base - h}
                width={barW}
                height={h}
                rx={isZero ? 1 : 2}
                fill={isZero ? 'var(--admin-border)' : isPeak || isCurrent ? 'var(--signal)' : 'var(--foreground)'}
                fillOpacity={isZero ? undefined : isPeak ? 0.92 : isCurrent ? 0.85 : 0.72}
              >
                <title>{`${formatMonth(d.month)}: ${d.count} ${d.count === 1 ? 'post' : 'posts'}`}</title>
              </rect>
              {showLabel ? (
                <text
                  x={cx}
                  y={H - 8}
                  textAnchor="middle"
                  fontSize="10"
                  className="fill-[var(--admin-faint)] font-mono"
                >
                  {formatMonth(d.month)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* Monochrome + signal time-series chart with peak/avg footer. */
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
    return (
      <div className="text-xs text-[var(--admin-faint)] py-4 font-mono">
        Collecting samples ({clean.length}/2)
      </div>
    );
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
        className={`w-full ${heightClass}`}
        role="img"
        aria-label={`${label} history, latest ${fmt(clean[clean.length - 1])}`}
      >
        <path d={`${line} L${W},${H} L0,${H} Z`} fill="var(--foreground)" fillOpacity={0.09} stroke="none" />
        {threshold && threshold <= maxV ? (
          <line
            x1="0"
            x2={W}
            y1={y(threshold)}
            y2={y(threshold)}
            stroke="var(--signal)"
            strokeOpacity="0.6"
            strokeWidth="1"
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
        <path
          d={line}
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="flex justify-between text-xs font-mono text-[var(--admin-faint)] pt-1.5 tabular-nums">
        <span>Avg {fmt(avg)}</span>
        <span>Peak {fmt(peak)}</span>
      </div>
    </div>
  );
}

/* Dual series chart for network RX/TX rates. */
export function NetworkHistoryChart({
  rx,
  tx,
}: {
  rx: (number | null)[];
  tx: (number | null)[];
}) {
  const paired = rx
    .map((r, i) => ({ r: r ?? 0, t: tx[i] ?? 0, ok: r != null || tx[i] != null }))
    .filter((p) => p.ok);
  if (paired.length < 2) {
    return (
      <div className="text-xs text-[var(--admin-faint)] py-4 font-mono">
        Collecting samples ({paired.length}/2)
      </div>
    );
  }
  const W = 320;
  const H = 64;
  const peak = Math.max(0, ...paired.map((p) => Math.max(p.r, p.t)));
  const maxScale = Math.max(1, peak);
  const x = (i: number) => (i * W) / (paired.length - 1);
  const y = (v: number) => H - 4 - (Math.max(0, v) / maxScale) * (H - 10);
  const rxLine = paired.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.r).toFixed(1)}`).join(' ');
  const txLine = paired.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.t).toFixed(1)}`).join(' ');

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="w-full h-20"
        role="img"
        aria-label={`Network throughput history, peak ${formatRate(peak)}`}
      >
        <path d={`${rxLine} L${W},${H} L0,${H} Z`} fill="var(--foreground)" fillOpacity={0.08} stroke="none" />
        <path d={rxLine} fill="none" stroke="var(--foreground)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        <path d={txLine} fill="none" stroke="var(--signal)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="flex items-center justify-between text-xs font-mono text-[var(--admin-faint)] pt-1.5 tabular-nums">
        <span className="inline-flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-0.5 bg-foreground" aria-hidden="true" /> Down
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-0.5 bg-[var(--signal)]" aria-hidden="true" /> Up
          </span>
        </span>
        <span>Peak {formatRate(peak)}</span>
      </div>
    </div>
  );
}
