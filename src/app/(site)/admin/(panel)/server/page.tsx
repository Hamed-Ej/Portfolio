'use client';

import { useState } from 'react';
import {
  BarRow,
  BtopBox,
  InfoRow,
  MetricHistoryChart,
  Panel,
  calcMemory,
  formatBytes,
  formatDateTime,
  formatRate,
  formatUptime,
} from '@/components/admin/ui';
import { useLiveDashboard, useMetricHistory } from '@/components/admin/useDashboard';

function MiniRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5 border-b border-dotted border-gray-200 last:border-b-0">
      <span className="text-[10px] tracking-widest uppercase text-gray-500">{label}</span>
      <span className="text-xs tabular-nums truncate">{value}</span>
    </div>
  );
}

export default function AdminServer() {
  const [range, setRange] = useState<'live' | '1h' | '24h'>('live');
  const { dash, loading, dashErr, hist, cpuHist, memHist, cpuPerCore, cpuOverall, netRates, refresh } =
    useLiveDashboard();
  const { samples: histSamples, loading: histLoading } = useMetricHistory(range);
  const server = dash?.server;
  const mem = server?.memory;
  const cpuCount = server?.cpu_count ?? null;

  const cpuSeries = range === 'live' ? cpuHist : histSamples.map((s) => s.cpu_pct);
  const memSeries = range === 'live' ? memHist : histSamples.map((s) => s.mem_pct);
  const loadSeries = range === 'live' ? hist : histSamples.map((s) => s.load_1m);
  const rangeLabel = range === 'live' ? 'Live (5s)' : range === '1h' ? 'Last 1h' : 'Last 24h';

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

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase">// Server_Monitor</h1>
          <p className="text-xs tracking-widest uppercase text-gray-500 mt-2">
            Live machine status — btop-style, refreshed every 5s
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0 items-start">
          <div className="flex border border-gray-200" role="group" aria-label="Chart time range">
            {(['live', '1h', '24h'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-3 py-2 text-[10px] tracking-widest uppercase transition-colors ${
                  range === r
                    ? 'bg-foreground text-background font-bold'
                    : 'text-gray-500 hover:text-foreground'
                }`}
              >
                {r === 'live' ? 'Live' : r.toUpperCase()}
              </button>
            ))}
          </div>
          <span className="border border-foreground px-3 py-2 text-[10px] tracking-widest uppercase">
            {dash ? '● Live' : loading ? 'Connecting…' : 'Offline'}
          </span>
          <button
            onClick={refresh}
            className="border border-gray-200 px-4 py-2 text-xs tracking-widest uppercase hover:border-foreground active:bg-foreground active:text-background"
          >
            Refresh
          </button>
        </div>
      </div>

      {dashErr && !dash ? (
        <div className="text-sm text-gray-500 border border-dashed border-gray-200 p-3 mb-6">
          Server info unavailable — {dashErr}
        </div>
      ) : null}
      {loading && !dash ? <div className="text-sm text-gray-500 mb-6">Loading live stats…</div> : null}

      {dash && server ? (
        <>
          {/* CPU + LOAD */}
          <div className="grid lg:grid-cols-3 gap-4 mb-4">
            <BtopBox title="CPU" className="lg:col-span-2">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-4xl font-black tracking-tighter tabular-nums">
                  {cpuOverall != null ? `${cpuOverall}%` : '—'}
                  <span className="text-xs font-normal tracking-widest uppercase text-gray-500 ml-3">Total</span>
                </span>
                <span className="text-xs tracking-widest uppercase text-gray-500 tabular-nums">
                  {cpuCount != null ? `${cpuCount} cores` : '—'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-3 pt-4">
                {(cpuPerCore ?? Array.from({ length: cpuCount ?? 0 }, () => null)).map((v, i) => (
                  <div key={i}>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[10px] tracking-widest uppercase text-gray-500">C{i}</span>
                      <span className="text-xs tabular-nums">{v != null ? `${v}%` : '—'}</span>
                    </div>
                    <div className="h-1.5 bg-foreground/10 mt-1">
                      <div className="h-full bg-foreground" style={{ width: `${v ?? 0}%` }} />
                    </div>
                  </div>
                ))}
                {(cpuCount ?? 0) === 0 ? (
                  <div className="text-xs text-gray-500">Per-core data unavailable on this OS.</div>
                ) : null}
              </div>
              <div className="pt-4 mt-4 border-t border-gray-200">
                <div className="text-[10px] tracking-widest uppercase text-gray-500 pb-1">
                  CPU history · {rangeLabel} {histLoading && range !== 'live' ? '(loading…)' : ''}
                </div>
                <MetricHistoryChart values={cpuSeries} label="CPU usage" unit="%" fixedMax={100} heightClass="h-14" />
              </div>
            </BtopBox>

            <BtopBox title="Load">
              <BarRow label="1 min" display={server.load_average?.[0].toFixed(2) ?? '—'} percent={loadPct(server.load_average?.[0])} />
              <BarRow label="5 min" display={server.load_average?.[1].toFixed(2) ?? '—'} percent={loadPct(server.load_average?.[1])} />
              <BarRow label="15 min" display={server.load_average?.[2].toFixed(2) ?? '—'} percent={loadPct(server.load_average?.[2])} />
              <div className="pt-3">
                <div className="text-[10px] tracking-widest uppercase text-gray-500 pb-1">
                  Load history · {rangeLabel}
                </div>
                <MetricHistoryChart values={loadSeries} label="Load average" threshold={cpuCount} heightClass="h-20" />
              </div>
            </BtopBox>
          </div>

          {/* MEMORY + NETWORK */}
          <div className="grid lg:grid-cols-3 gap-4 mb-4">
            <BtopBox title="Memory" className="lg:col-span-2">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-4xl font-black tracking-tighter tabular-nums">
                  {memPct != null ? `${Math.round(memPct)}%` : '—'}
                  <span className="text-xs font-normal tracking-widest uppercase text-gray-500 ml-3">Used</span>
                </span>
                <span className="text-xs tracking-widest uppercase text-gray-500 tabular-nums">
                  {formatBytes(memUsed)} / {formatBytes(memTotal)}
                </span>
              </div>
              <div className="flex h-3 w-full bg-foreground/10 mt-4" role="img" aria-label={`Memory used ${memPct != null ? Math.round(memPct) : 'unknown'} percent`}>
                <div className="h-full bg-foreground" style={{ width: `${memPct ?? 0}%` }} />
                <div className="h-full bg-gray-400" style={{ width: `${cachedPct}%` }} />
                <div className="h-full bg-gray-200" style={{ width: `${buffersPct}%` }} />
              </div>
              <div className="grid sm:grid-cols-2 gap-x-6 pt-3">
                <MiniRow label="Used" value={formatBytes(memUsed)} />
                <MiniRow label="Cached" value={formatBytes(mem?.cached_bytes)} />
                <MiniRow label="Buffers" value={formatBytes(mem?.buffers_bytes)} />
                <MiniRow label="Free" value={formatBytes(mem?.free_bytes)} />
                <MiniRow label="Available" value={formatBytes(mem?.available_bytes)} />
                <MiniRow label="Swap used" value={swapPct != null ? `${Math.round(swapPct)}%` : '—'} />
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
              <div className="pt-4 mt-3 border-t border-gray-200">
                <div className="text-[10px] tracking-widest uppercase text-gray-500 pb-1">
                  Memory history · {rangeLabel}
                </div>
                <MetricHistoryChart values={memSeries} label="Memory usage" unit="%" fixedMax={100} heightClass="h-14" />
              </div>
            </BtopBox>

            <BtopBox title="Network">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[10px] tracking-widest uppercase text-gray-500">↓ Down</div>
                  <div className="text-2xl font-black tracking-tighter tabular-nums mt-1">{formatRate(netRates?.rx ?? null)}</div>
                </div>
                <div>
                  <div className="text-[10px] tracking-widest uppercase text-gray-500">↑ Up</div>
                  <div className="text-2xl font-black tracking-tighter tabular-nums mt-1">{formatRate(netRates?.tx ?? null)}</div>
                </div>
              </div>
              <div className="pt-3">
                <MiniRow label="Total received" value={formatBytes(server.network?.rx_bytes)} />
                <MiniRow label="Total sent" value={formatBytes(server.network?.tx_bytes)} />
                <MiniRow label="Processes" value={server.processes ? `${server.processes.running} running / ${server.processes.total} total` : '—'} />
              </div>
              <p className="text-[10px] tracking-widest uppercase text-gray-500 pt-3">
                Rates from 5s samples · totals since boot
              </p>
            </BtopBox>
          </div>

          {/* DISK + SYSTEM */}
          <div className="grid lg:grid-cols-3 gap-4 mb-10">
            <BtopBox title="Disk">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-4xl font-black tracking-tighter tabular-nums">
                  {diskPct != null ? `${Math.round(diskPct)}%` : '—'}
                  <span className="text-xs font-normal tracking-widest uppercase text-gray-500 ml-3">Used</span>
                </span>
              </div>
              <div className="pt-2">
                <BarRow label="Usage" display={diskPct != null ? `${Math.round(diskPct)}%` : '—'} percent={diskPct} />
              </div>
              <div className="pt-1">
                <MiniRow label="Total" value={formatBytes(server.disk?.total_bytes)} />
                <MiniRow label="Used" value={formatBytes(server.disk?.used_bytes)} />
                <MiniRow label="Free" value={formatBytes(server.disk?.free_bytes)} />
              </div>
            </BtopBox>

            <BtopBox title="System" className="lg:col-span-2">
              <InfoRow label="Hostname">{server.hostname}</InfoRow>
              <InfoRow label="Platform">{server.platform}</InfoRow>
              <InfoRow label="Python">{server.python_version}</InfoRow>
              <InfoRow label="System uptime">
                {server.system_uptime_seconds != null ? formatUptime(server.system_uptime_seconds) : '—'}
              </InfoRow>
              <InfoRow label="API process uptime">{formatUptime(server.process_uptime_seconds)}</InfoRow>
              <InfoRow label="Database">
                {server.database.engine}
                {server.database.file ? ` · ${server.database.file}` : ''} · {formatBytes(server.database.size_bytes)}
              </InfoRow>
            </BtopBox>
          </div>

          {/* PROCESSES */}
          <BtopBox title="Processes" className="mb-10">
            <div className="flex items-baseline justify-between gap-3 mb-2">
              <span className="text-[10px] tracking-widest uppercase text-gray-500">
                Container worker processes (sandboxed)
              </span>
              <span className="text-[10px] tracking-widest uppercase text-gray-500 tabular-nums">
                {server.process_list?.length ?? 0} visible
              </span>
            </div>
            {server.process_list && server.process_list.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 text-[10px] tracking-widest uppercase text-gray-500">
                      <th className="py-2 pr-3 font-normal">PID</th>
                      <th className="py-2 pr-3 font-normal">Process</th>
                      <th className="py-2 pr-3 font-normal">St</th>
                      <th className="py-2 pr-3 font-normal text-right">Thr</th>
                      <th className="py-2 pr-3 font-normal text-right">CPU Time</th>
                      <th className="py-2 font-normal text-right">RSS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-xs tabular-nums">
                    {server.process_list.map((proc) => (
                      <tr key={proc.pid} className="hover:bg-gray-100">
                        <td className="py-2 pr-3 text-gray-500">{proc.pid}</td>
                        <td className="py-2 pr-3 max-w-md truncate" title={proc.cmd}>
                          <span className="font-bold">{proc.name}</span>
                          <span className="text-gray-500 ml-2 hidden sm:inline">{proc.cmd}</span>
                        </td>
                        <td className="py-2 pr-3">{proc.state}</td>
                        <td className="py-2 pr-3 text-right">{proc.threads}</td>
                        <td className="py-2 pr-3 text-right">{proc.cpu_seconds.toFixed(1)}s</td>
                        <td className="py-2 text-right">{formatBytes(proc.rss_bytes)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-xs text-gray-500 py-3">Process details unavailable.</div>
            )}
          </BtopBox>

          {/* UPTIME + HEALTH */}
          <div className="grid md:grid-cols-2 gap-6">
            <Panel title="// Uptime" id="uptime-info">
              <div className="grid grid-cols-2 gap-2 py-3">
                <div className="border border-gray-200 p-3">
                  <div className="text-[10px] tracking-widest uppercase text-gray-500">Last 24h</div>
                  <div className="text-3xl font-black tracking-tighter tabular-nums mt-1">
                    {dash.uptime.uptime_24h_percent.toFixed(2)}%
                  </div>
                </div>
                <div className="border border-gray-200 p-3">
                  <div className="text-[10px] tracking-widest uppercase text-gray-500">Last 7 days</div>
                  <div className="text-3xl font-black tracking-tighter tabular-nums mt-1">
                    {dash.uptime.uptime_7d_percent.toFixed(2)}%
                  </div>
                </div>
              </div>
              <InfoRow label="Tracking since">{formatDateTime(dash.uptime.tracked_since)}</InfoRow>
              <InfoRow label="Last boot">{formatDateTime(dash.uptime.last_boot_at)}</InfoRow>
              <InfoRow label="Last seen alive">{formatDateTime(dash.uptime.last_seen_at)}</InfoRow>
              <InfoRow label="Boots (24h / 7d)">
                {dash.uptime.boots_24h} / {dash.uptime.boots_7d}
              </InfoRow>
              <div className="border-t border-gray-200 mt-1 py-3">
                <div className="text-xs tracking-widest uppercase text-gray-500 mb-2">Recent downtime</div>
                {dash.uptime.downtimes.length === 0 ? (
                  <div className="text-sm text-gray-500 border border-dashed border-gray-200 p-3">
                    No downtime recorded since tracking began.
                  </div>
                ) : (
                  <ul className="divide-y divide-gray-200">
                    {dash.uptime.downtimes.map((d, i) => (
                      <li key={i} className="py-2 flex items-baseline justify-between gap-3">
                        <span className="text-xs tabular-nums text-gray-500">
                          {formatDateTime(d.started_at)} → {formatDateTime(d.ended_at)}
                        </span>
                        <span className="border border-foreground px-2 py-0.5 text-[10px] tracking-widest uppercase tabular-nums shrink-0">
                          {formatUptime(d.duration_seconds)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Panel>

            <Panel title="// Health" id="health-info">
              <div className="flex items-center justify-between py-3">
                <span className="text-xs tracking-widest uppercase text-gray-500">Status</span>
                {dash.health.status === 'ok' ? (
                  <span className="border border-foreground px-2 py-0.5 text-xs tracking-widest uppercase">● All systems ok</span>
                ) : dash.health.status === 'warning' ? (
                  <span className="border border-foreground px-2 py-0.5 text-xs tracking-widest uppercase">▲ Warnings present</span>
                ) : (
                  <span className="bg-foreground text-background px-2 py-0.5 text-xs tracking-widest uppercase">Critical issues</span>
                )}
              </div>
              {dash.health.issues.length === 0 ? (
                <>
                  <div className="text-sm text-gray-500 border border-dashed border-gray-200 p-3 mb-1">
                    All checks passed — load, memory, disk and restart history within limits.
                  </div>
                  <InfoRow label="Load (1m)">
                    {server.load_average ? `${server.load_average[0].toFixed(2)}${cpuCount ? ` / ${cpuCount} cores` : ''}` : '—'}
                  </InfoRow>
                  <InfoRow label="Memory available">{memAvailPct != null ? `${memAvailPct.toFixed(1)}% free` : '—'}</InfoRow>
                  <InfoRow label="Disk used">{diskPct != null ? `${Math.round(diskPct)}%` : '—'}</InfoRow>
                </>
              ) : (
                <ul className="divide-y divide-gray-200 border-t border-gray-200">
                  {dash.health.issues.map((issue, i) => (
                    <li key={i} className="py-3 flex items-start gap-3">
                      {issue.level === 'critical' ? (
                        <span className="bg-foreground text-background px-1.5 py-0.5 text-[10px] tracking-widest uppercase shrink-0 mt-0.5">Critical</span>
                      ) : issue.level === 'warning' ? (
                        <span className="border border-foreground px-1.5 py-0.5 text-[10px] tracking-widest uppercase shrink-0 mt-0.5">Warning</span>
                      ) : (
                        <span className="border border-gray-200 text-gray-500 px-1.5 py-0.5 text-[10px] tracking-widest uppercase shrink-0 mt-0.5">Info</span>
                      )}
                      <span className="min-w-0">
                        <span className="block text-sm font-bold">{issue.title}</span>
                        <span className="block text-xs text-gray-500 mt-0.5">{issue.detail}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </>
      ) : null}
    </div>
  );
}
