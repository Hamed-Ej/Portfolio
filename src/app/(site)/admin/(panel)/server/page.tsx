'use client';

import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, RefreshCw, Search } from 'lucide-react';
import {
  BarRow,
  EmptyState,
  InfoRow,
  MetricHistoryChart,
  NetworkHistoryChart,
  Notice,
  PageHeader,
  Panel,
  StatusBadge,
  btnSecondary,
  calcMemory,
  formatBytes,
  formatDateTime,
  formatRate,
  formatUptime,
  inputCls,
} from '@/components/admin/ui';
import { useLiveDashboard, useMetricHistory } from '@/components/admin/useDashboard';

type ProcSortKey = 'rss_bytes' | 'cpu_seconds' | 'pid' | 'name';

export default function AdminServer() {
  const [range, setRange] = useState<'live' | '1h' | '24h'>('live');
  const [procQuery, setProcQuery] = useState('');
  const [procSort, setProcSort] = useState<ProcSortKey>('rss_bytes');
  const {
    dash,
    loading,
    dashErr,
    hist,
    cpuHist,
    memHist,
    rxHist,
    txHist,
    cpuPerCore,
    cpuOverall,
    netRates,
    refresh,
  } = useLiveDashboard();
  const {
    samples: histSamples,
    loading: histLoading,
    error: histError,
    refresh: refreshHistory,
  } = useMetricHistory(range);
  const server = dash?.server;
  const mem = server?.memory;
  const cpuCount = server?.cpu_count ?? null;

  const cpuSeries = range === 'live' ? cpuHist : histSamples.map((s) => s.cpu_pct);
  const memSeries = range === 'live' ? memHist : histSamples.map((s) => s.mem_pct);
  const loadSeries = range === 'live' ? hist : histSamples.map((s) => s.load_1m);
  const rxSeries = range === 'live' ? rxHist : histSamples.map((s) => s.rx_bps);
  const txSeries = range === 'live' ? txHist : histSamples.map((s) => s.tx_bps);
  const rangeLabel = range === 'live' ? (dashErr ? 'Stale' : 'Live (5s)') : `Last ${range}`;

  const { total: memTotal, used: memUsed, usedPct: memPct } = calcMemory(mem);
  const memAvailPct =
    memTotal && mem?.available_bytes != null ? (mem.available_bytes / memTotal) * 100 : null;
  const cachedPct = memTotal && mem?.cached_bytes ? (mem.cached_bytes / memTotal) * 100 : 0;
  const buffersPct = memTotal && mem?.buffers_bytes ? (mem.buffers_bytes / memTotal) * 100 : 0;
  const swapPct =
    mem?.swap_total_bytes && mem.swap_total_bytes > 0 && mem.swap_free_bytes != null
      ? ((mem.swap_total_bytes - mem.swap_free_bytes) / mem.swap_total_bytes) * 100
      : null;
  const diskPct =
    server?.disk && server.disk.total_bytes > 0
      ? (server.disk.used_bytes / server.disk.total_bytes) * 100
      : null;
  const loadPct = (v: number | undefined) =>
    v != null && cpuCount ? Math.min(100, (v / cpuCount) * 100) : null;

  const filteredProcesses = useMemo(() => {
    const rows = server?.process_list ?? [];
    const q = procQuery.trim().toLowerCase();
    const filtered = q
      ? rows.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.cmd.toLowerCase().includes(q) ||
            String(p.pid).includes(q),
        )
      : rows;
    return [...filtered].sort((a, b) => {
      if (procSort === 'name') return a.name.localeCompare(b.name);
      if (procSort === 'pid') return a.pid - b.pid;
      if (procSort === 'cpu_seconds') return b.cpu_seconds - a.cpu_seconds;
      return (b.rss_bytes ?? 0) - (a.rss_bytes ?? 0);
    });
  }, [server?.process_list, procQuery, procSort]);

  return (
    <div>
      <PageHeader
        title="Server"
        description={
          dash ? (
            <span>
              {dash.server.hostname} snapshot at{' '}
              <span className="font-mono text-[13px] tabular-nums">
                {formatDateTime(dash.generated_at)}
              </span>
            </span>
          ) : (
            'Live host metrics, worker processes, uptime, and health checks'
          )
        }
        actions={
          <>
            <div
              role="group"
              aria-label="Chart time range"
              className="inline-flex rounded-[7px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-0.5"
            >
              {(['live', '1h', '24h'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={range === r}
                  onClick={() => setRange(r)}
                  className={`rounded-[5px] px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    range === r
                      ? 'bg-background text-foreground border border-[var(--admin-border)]'
                      : 'text-[var(--admin-muted)] hover:text-foreground border border-transparent'
                  }`}
                >
                  {r === 'live' ? 'Live' : r.toUpperCase()}
                </button>
              ))}
            </div>
            {dash && !dashErr ? <StatusBadge status={dash.health.status} /> : null}
            <button
              type="button"
              onClick={() => {
                void refresh();
                void refreshHistory();
              }}
              className={btnSecondary}
            >
              <RefreshCw size={15} aria-hidden="true" />
              Refresh
            </button>
          </>
        }
      />

      {dashErr ? (
        <div className="mb-5">
          <Notice tone="warn">{dashErr}</Notice>
        </div>
      ) : null}
      {histError ? (
        <div className="mb-5">
          <Notice tone="warn">{histError}</Notice>
        </div>
      ) : null}
      {loading && !dash ? (
        <div className="text-sm text-[var(--admin-muted)] py-8">Loading server metrics...</div>
      ) : null}

      {dash && server ? (
        <div className="space-y-5">
          {/* CPU + Load */}
          <div className="grid lg:grid-cols-3 gap-5">
            <Panel
              title="CPU"
              className="lg:col-span-2"
              action={
                <span className="text-xs font-mono text-[var(--admin-faint)] tabular-nums">
                  {cpuCount != null ? `${cpuCount} cores` : '—'}
                </span>
              }
            >
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-bold font-mono tracking-tight tabular-nums">
                  {cpuOverall != null ? `${cpuOverall}%` : '—'}
                </span>
                <span className="text-sm text-[var(--admin-muted)]">total utilization</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-3 mt-4">
                {(cpuPerCore ?? Array.from({ length: cpuCount ?? 0 }, () => null)).map((v, i) => (
                  <div key={i}>
                    <div className="flex items-baseline justify-between text-xs font-mono">
                      <span className="text-[var(--admin-muted)]">C{i}</span>
                      <span className="tabular-nums text-foreground">{v != null ? `${v}%` : '—'}</span>
                    </div>
                    <div className="h-1.5 rounded-[2px] bg-[var(--admin-surface-strong)] mt-1 overflow-hidden">
                      <div
                        className={`h-full transition-[width] duration-300 ${
                          (v ?? 0) >= 85 ? 'bg-[var(--signal)]' : 'bg-foreground'
                        }`}
                        style={{ width: `${v ?? 0}%` }}
                      />
                    </div>
                  </div>
                ))}
                {(cpuCount ?? 0) === 0 ? (
                  <div className="text-sm text-[var(--admin-muted)] col-span-full">
                    Per-core metrics are unavailable on this OS.
                  </div>
                ) : null}
              </div>

              <div className="pt-4 mt-5 border-t border-[var(--admin-border)]">
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <span className="text-xs text-[var(--admin-muted)]">
                    CPU history ({rangeLabel})
                  </span>
                  {histLoading && range !== 'live' ? (
                    <span className="text-xs text-[var(--admin-faint)]">Loading...</span>
                  ) : null}
                </div>
                <MetricHistoryChart
                  values={cpuSeries}
                  label="CPU usage"
                  unit="%"
                  fixedMax={100}
                  heightClass="h-16"
                />
              </div>
            </Panel>

            <Panel title="Load average">
              <div className="space-y-1">
                <BarRow
                  label="1 min"
                  display={server.load_average?.[0].toFixed(2) ?? '—'}
                  percent={loadPct(server.load_average?.[0])}
                />
                <BarRow
                  label="5 min"
                  display={server.load_average?.[1].toFixed(2) ?? '—'}
                  percent={loadPct(server.load_average?.[1])}
                />
                <BarRow
                  label="15 min"
                  display={server.load_average?.[2].toFixed(2) ?? '—'}
                  percent={loadPct(server.load_average?.[2])}
                />
              </div>
              <div className="pt-4 mt-4 border-t border-[var(--admin-border)]">
                <div className="text-xs text-[var(--admin-muted)] mb-1.5">
                  Load history ({rangeLabel})
                </div>
                <MetricHistoryChart
                  values={loadSeries}
                  label="Load average"
                  threshold={cpuCount}
                  heightClass="h-20"
                />
              </div>
            </Panel>
          </div>

          {/* Memory + Network */}
          <div className="grid lg:grid-cols-3 gap-5">
            <Panel
              title="Memory"
              className="lg:col-span-2"
              action={
                <span className="text-xs font-mono text-[var(--admin-faint)] tabular-nums">
                  {formatBytes(memUsed)} / {formatBytes(memTotal)}
                </span>
              }
            >
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-bold font-mono tracking-tight tabular-nums">
                  {memPct != null ? `${Math.round(memPct)}%` : '—'}
                </span>
                <span className="text-sm text-[var(--admin-muted)]">used</span>
              </div>

              <div
                className="flex h-2.5 w-full rounded-[3px] bg-[var(--admin-surface-strong)] overflow-hidden mt-4 gap-px"
                role="img"
                aria-label={`Memory used ${memPct != null ? Math.round(memPct) : 'unknown'} percent`}
              >
                <div className="h-full bg-foreground" style={{ width: `${memPct ?? 0}%` }} />
                <div className="h-full bg-[var(--signal)]/75" style={{ width: `${cachedPct}%` }} />
                <div className="h-full bg-[var(--admin-muted)]/50" style={{ width: `${buffersPct}%` }} />
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-[var(--admin-muted)] mt-2">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-[2px] bg-foreground" aria-hidden="true" /> Active
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-[2px] bg-[var(--signal)]/75" aria-hidden="true" /> Cached
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-[2px] bg-[var(--admin-muted)]/50" aria-hidden="true" /> Buffers
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-x-8 mt-4">
                <div>
                  <InfoRow label="Used" mono>{formatBytes(memUsed)}</InfoRow>
                  <InfoRow label="Cached" mono>{formatBytes(mem?.cached_bytes)}</InfoRow>
                  <InfoRow label="Buffers" mono>{formatBytes(mem?.buffers_bytes)}</InfoRow>
                </div>
                <div>
                  <InfoRow label="Available" mono>{formatBytes(mem?.available_bytes)}</InfoRow>
                  <InfoRow label="Free" mono>{formatBytes(mem?.free_bytes)}</InfoRow>
                  <InfoRow label="Swap used" mono>
                    {swapPct != null ? `${Math.round(swapPct)}%` : '—'}
                  </InfoRow>
                </div>
              </div>

              {mem?.swap_total_bytes ? (
                <div className="pt-2">
                  <BarRow
                    label="Swap"
                    display={`${formatBytes((mem.swap_total_bytes ?? 0) - (mem.swap_free_bytes ?? 0))} / ${formatBytes(mem.swap_total_bytes)}`}
                    percent={swapPct}
                  />
                </div>
              ) : null}

              <div className="pt-4 mt-4 border-t border-[var(--admin-border)]">
                <div className="text-xs text-[var(--admin-muted)] mb-1.5">
                  Memory history ({rangeLabel})
                </div>
                <MetricHistoryChart
                  values={memSeries}
                  label="Memory usage"
                  unit="%"
                  fixedMax={100}
                  heightClass="h-16"
                />
              </div>
            </Panel>

            <Panel title="Network">
              <div className="grid grid-cols-2 gap-3 pb-4 border-b border-[var(--admin-border)]">
                <div>
                  <div className="inline-flex items-center gap-1 text-xs text-[var(--admin-muted)]">
                    <ArrowDown size={12} aria-hidden="true" /> Down
                  </div>
                  <div className="text-xl font-bold font-mono tabular-nums mt-1">
                    {formatRate(netRates?.rx ?? null)}
                  </div>
                </div>
                <div>
                  <div className="inline-flex items-center gap-1 text-xs text-[var(--admin-muted)]">
                    <ArrowUp size={12} aria-hidden="true" className="text-[var(--signal)]" /> Up
                  </div>
                  <div className="text-xl font-bold font-mono tabular-nums mt-1">
                    {formatRate(netRates?.tx ?? null)}
                  </div>
                </div>
              </div>

              <div className="py-4 border-b border-[var(--admin-border)]">
                <div className="text-xs text-[var(--admin-muted)] mb-1.5">
                  Throughput ({rangeLabel})
                </div>
                <NetworkHistoryChart rx={rxSeries} tx={txSeries} heightClass="h-20" />
              </div>

              <div className="mt-1">
                <InfoRow label="Received (boot)" mono>
                  {formatBytes(server.network?.rx_bytes)}
                </InfoRow>
                <InfoRow label="Sent (boot)" mono>
                  {formatBytes(server.network?.tx_bytes)}
                </InfoRow>
                <InfoRow label="Processes" mono>
                  {server.processes
                    ? `${server.processes.running} / ${server.processes.total}`
                    : '—'}
                </InfoRow>
              </div>
            </Panel>
          </div>

          {/* Disk + System */}
          <div className="grid lg:grid-cols-3 gap-5">
            <Panel title="Disk">
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-bold font-mono tracking-tight tabular-nums">
                  {diskPct != null ? `${Math.round(diskPct)}%` : '—'}
                </span>
                <span className="text-sm text-[var(--admin-muted)]">used</span>
              </div>
              <div className="mt-2">
                <BarRow
                  label="Storage"
                  display={diskPct != null ? `${Math.round(diskPct)}%` : '—'}
                  percent={diskPct}
                  warnAt={80}
                  criticalAt={92}
                />
              </div>
              <div className="mt-2">
                <InfoRow label="Total" mono>{formatBytes(server.disk?.total_bytes)}</InfoRow>
                <InfoRow label="Used" mono>{formatBytes(server.disk?.used_bytes)}</InfoRow>
                <InfoRow label="Free" mono>{formatBytes(server.disk?.free_bytes)}</InfoRow>
              </div>
            </Panel>

            <Panel title="System" className="lg:col-span-2">
              <InfoRow label="Hostname" mono>{server.hostname}</InfoRow>
              <InfoRow label="Platform" mono>{server.platform}</InfoRow>
              <InfoRow label="Python" mono>{server.python_version}</InfoRow>
              <InfoRow label="System uptime" mono>
                {server.system_uptime_seconds != null
                  ? formatUptime(server.system_uptime_seconds)
                  : '—'}
              </InfoRow>
              <InfoRow label="API process uptime" mono>
                {formatUptime(server.process_uptime_seconds)}
              </InfoRow>
              <InfoRow label="Database" mono>
                {server.database.engine}
                {server.database.file ? ` (${server.database.file})` : ''} /{' '}
                {formatBytes(server.database.size_bytes)}
              </InfoRow>
            </Panel>
          </div>

          {/* Processes */}
          <Panel
            title="Processes"
            action={
              <span className="text-xs font-mono text-[var(--admin-faint)] tabular-nums">
                {filteredProcesses.length} of {server.process_list?.length ?? 0}
              </span>
            }
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
              <div className="relative flex-1 sm:max-w-xs">
                <Search
                  size={15}
                  aria-hidden="true"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-faint)] pointer-events-none"
                />
                <input
                  type="search"
                  value={procQuery}
                  onChange={(e) => setProcQuery(e.target.value)}
                  placeholder="Filter by name, command, or PID"
                  aria-label="Filter processes"
                  className={`${inputCls} pl-9`}
                />
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="proc-sort" className="text-xs text-[var(--admin-muted)]">
                  Sort by
                </label>
                <select
                  id="proc-sort"
                  value={procSort}
                  onChange={(e) => setProcSort(e.target.value as ProcSortKey)}
                  className={`${inputCls} w-auto pr-7 cursor-pointer`}
                >
                  <option value="rss_bytes">Memory (RSS)</option>
                  <option value="cpu_seconds">CPU time</option>
                  <option value="pid">PID</option>
                  <option value="name">Name</option>
                </select>
              </div>
            </div>

            {filteredProcesses.length > 0 ? (
              <div className="overflow-x-auto -mx-4 px-4">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--admin-border)] text-xs font-medium text-[var(--admin-muted)]">
                      <th className="py-2 pr-4 font-medium">PID</th>
                      <th className="py-2 pr-4 font-medium">Process</th>
                      <th className="py-2 pr-4 font-medium">State</th>
                      <th className="py-2 pr-4 font-medium text-right">Threads</th>
                      <th className="py-2 pr-4 font-medium text-right">CPU time</th>
                      <th className="py-2 font-medium text-right">RSS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--admin-border)] text-sm">
                    {filteredProcesses.map((proc) => (
                      <tr key={proc.pid} className="hover:bg-[var(--admin-surface)]">
                        <td className="py-2.5 pr-4 font-mono text-xs text-[var(--admin-muted)] tabular-nums">
                          {proc.pid}
                        </td>
                        <td className="py-2.5 pr-4 max-w-md truncate" title={proc.cmd}>
                          <span className="font-medium text-foreground">{proc.name}</span>
                          <span className="text-[var(--admin-faint)] font-mono text-xs ml-2 hidden sm:inline">
                            {proc.cmd}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-xs text-[var(--admin-muted)]">
                          {proc.state}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-mono text-xs tabular-nums">
                          {proc.threads}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-mono text-xs tabular-nums">
                          {proc.cpu_seconds.toFixed(1)}s
                        </td>
                        <td className="py-2.5 text-right font-mono text-xs tabular-nums">
                          {formatBytes(proc.rss_bytes)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                title={
                  procQuery
                    ? 'No matching processes'
                    : 'Process details unavailable'
                }
                description={
                  procQuery
                    ? 'Clear the filter to see all visible worker processes.'
                    : 'Process listings require Linux /proc visibility.'
                }
              />
            )}
          </Panel>

          {/* Uptime + Health */}
          <div className="grid md:grid-cols-2 gap-5">
            <Panel title="Uptime" id="uptime-info">
              <div className="grid grid-cols-2 gap-3 pb-4 mb-2 border-b border-[var(--admin-border)]">
                <div className="rounded-[8px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-3">
                  <div className="text-xs text-[var(--admin-muted)]">Last 24h</div>
                  <div className="text-2xl font-bold font-mono tabular-nums mt-1">
                    {dash.uptime.uptime_24h_percent.toFixed(2)}%
                  </div>
                </div>
                <div className="rounded-[8px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-3">
                  <div className="text-xs text-[var(--admin-muted)]">Last 7 days</div>
                  <div className="text-2xl font-bold font-mono tabular-nums mt-1">
                    {dash.uptime.uptime_7d_percent.toFixed(2)}%
                  </div>
                </div>
              </div>
              <InfoRow label="Tracking since" mono>
                {formatDateTime(dash.uptime.tracked_since)}
              </InfoRow>
              <InfoRow label="Last boot" mono>
                {formatDateTime(dash.uptime.last_boot_at)}
              </InfoRow>
              <InfoRow label="Last seen alive" mono>
                {formatDateTime(dash.uptime.last_seen_at)}
              </InfoRow>
              <InfoRow label="Boots (24h / 7d)" mono>
                {dash.uptime.boots_24h} / {dash.uptime.boots_7d}
              </InfoRow>

              <div className="pt-4 mt-2 border-t border-[var(--admin-border)]">
                <h3 className="text-xs font-medium text-[var(--admin-muted)] mb-2">
                  Recent downtime
                </h3>
                {dash.uptime.downtimes.length === 0 ? (
                  <p className="text-sm text-[var(--admin-muted)]">
                    No downtime recorded since tracking began.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--admin-border)]">
                    {dash.uptime.downtimes.map((d, i) => (
                      <li key={i} className="py-2 flex items-center justify-between gap-3">
                        <span className="text-xs font-mono tabular-nums text-[var(--admin-muted)]">
                          {formatDateTime(d.started_at)} to {formatDateTime(d.ended_at)}
                        </span>
                        <span className="rounded-[5px] border border-[var(--admin-border)] px-2 py-0.5 text-xs font-mono tabular-nums shrink-0">
                          {formatUptime(d.duration_seconds)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Panel>

            <Panel
              title="Health checks"
              id="health-info"
              action={dashErr ? 'Stale' : <StatusBadge status={dash.health.status} />}
            >
              {dash.health.issues.length === 0 ? (
                <>
                  <p className="text-sm text-[var(--admin-muted)] pb-3 mb-1 border-b border-[var(--admin-border)]">
                    Load, memory, disk usage, and restart history are all within normal limits.
                  </p>
                  <InfoRow label="Load (1m)" mono>
                    {server.load_average
                      ? `${server.load_average[0].toFixed(2)}${cpuCount ? ` / ${cpuCount} cores` : ''}`
                      : '—'}
                  </InfoRow>
                  <InfoRow label="Memory available" mono>
                    {memAvailPct != null ? `${memAvailPct.toFixed(1)}%` : '—'}
                  </InfoRow>
                  <InfoRow label="Disk used" mono>
                    {diskPct != null ? `${Math.round(diskPct)}%` : '—'}
                  </InfoRow>
                </>
              ) : (
                <ul className="divide-y divide-[var(--admin-border)]">
                  {dash.health.issues.map((issue, i) => (
                    <li key={i} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                      <div className="shrink-0 mt-0.5">
                        <StatusBadge
                          status={
                            issue.level === 'critical'
                              ? 'critical'
                              : issue.level === 'warning'
                                ? 'warning'
                                : 'info'
                          }
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-foreground">{issue.title}</div>
                        <div className="text-sm text-[var(--admin-muted)] mt-0.5">{issue.detail}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </div>
      ) : null}
    </div>
  );
}
