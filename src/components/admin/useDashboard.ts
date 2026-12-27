'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { calcMemory } from './ui';
import type { Post } from '@/lib/blog';

export interface ProcessInfo {
  pid: number;
  name: string;
  cmd: string;
  state: string;
  threads: number;
  cpu_seconds: number;
  rss_bytes: number | null;
}

export interface MetricSample {
  t: string;
  cpu_pct: number | null;
  mem_pct: number | null;
  load_1m: number | null;
  rx_bps: number | null;
  tx_bps: number | null;
}

export interface DashboardData {
  user: string;
  generated_at: string;
  server: {
    hostname: string;
    platform: string;
    python_version: string;
    process_uptime_seconds: number;
    system_uptime_seconds: number | null;
    cpu_count: number | null;
    cpu_times: Record<string, Record<string, number>>;
    network: { rx_bytes: number; tx_bytes: number } | null;
    processes: { running: number; total: number } | null;
    process_list?: ProcessInfo[];
    load_average: number[] | null;
    memory: {
      total_bytes: number | null;
      available_bytes: number | null;
      free_bytes: number | null;
      buffers_bytes: number | null;
      cached_bytes: number | null;
      swap_total_bytes: number | null;
      swap_free_bytes: number | null;
    } | null;
    disk: { total_bytes: number; used_bytes: number; free_bytes: number } | null;
    database: { engine: string; file: string | null; size_bytes: number | null };
  };
  site: {
    posts_total: number;
    posts_published: number;
    posts_draft: number;
    posts_by_lang: { en: number; fa: number };
    posts_with_cover: number;
    content_chars: number;
    uploads_count: number | null;
    uploads_bytes: number | null;
    latest_published_at: string | null;
    posts_by_month: { month: string; count: number }[];
    recent_posts: Post[];
  };
  uptime: {
    tracked_since: string | null;
    last_seen_at: string | null;
    last_boot_at: string | null;
    uptime_24h_percent: number;
    uptime_7d_percent: number;
    boots_24h: number;
    boots_7d: number;
    downtimes: { started_at: string; ended_at: string; duration_seconds: number }[];
  };
  health: {
    status: 'ok' | 'warning' | 'critical';
    issues: { level: string; code: string; title: string; detail: string }[];
  };
}

function busyPct(
  prev: Record<string, number>,
  curr: Record<string, number>,
): number | null {
  let total = 0;
  let idle = 0;
  for (const k of Object.keys(curr)) {
    const d = (curr[k] ?? 0) - (prev[k] ?? 0);
    if (d < 0) return null;
    total += d;
    if (k === 'idle' || k === 'iowait') idle += d;
  }
  if (total <= 0) return null;
  return Math.min(100, Math.max(0, Math.round((1 - idle / total) * 100)));
}

// Manual refresh supersedes a pending request. Timer ticks wait for it instead.
function useSnapshot<T>(url: string | null) {
  const router = useRouter();
  const active = useRef<AbortController | null>(null);
  const [result, setResult] = useState<{ url: string; data: T | null; failed: boolean } | null>(null);

  const refresh = useCallback(async () => {
    if (!url) return;
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    try {
      const response = await fetch(url, { signal, cache: 'no-store' });
      if (signal.aborted) return;
      if (response.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (!response.ok) throw new Error(response.statusText);
      const data = await response.json() as T;
      if (!signal.aborted) setResult({ url, data, failed: false });
    } catch {
      if (!signal.aborted) {
        setResult((prev) => ({ url, data: prev?.url === url ? prev.data : null, failed: true }));
      }
    } finally {
      if (active.current === controller) active.current = null;
    }
  }, [router, url]);

  useEffect(() => {
    setResult(null);
    void refresh();
    return () => active.current?.abort();
  }, [refresh]);

  const poll = useCallback(() => {
    if (!document.hidden && !active.current) void refresh();
  }, [refresh]);

  // Effects run after rendering. Never show the previous range under a new label.
  const current = result?.url === url ? result : null;
  return { data: current?.data ?? null, failed: !!current?.failed, loading: !!url && !current, refresh, poll };
}

function usePolling(poll: () => void, interval: number) {
  useEffect(() => {
    if (!interval) return;
    const timer = setInterval(poll, interval);
    document.addEventListener('visibilitychange', poll);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', poll);
    };
  }, [interval, poll]);
}

export function invalidateDashboard() {
  window.dispatchEvent(new Event('admin:dashboard-changed'));
}

// The shell owns the snapshot. Only pages displaying live data start a timer.
export function useDashboardSnapshot() {
  const snapshot = useSnapshot<DashboardData>('/api/admin/dashboard');
  const { refresh } = snapshot;
  useEffect(() => {
    window.addEventListener('admin:dashboard-changed', refresh);
    return () => window.removeEventListener('admin:dashboard-changed', refresh);
  }, [refresh]);
  return snapshot;
}

export const DashboardContext = createContext<ReturnType<typeof useDashboardSnapshot> | null>(null);

export function useLiveDashboard(pollMs = 5000) {
  const snapshot = useContext(DashboardContext);
  if (!snapshot) throw new Error('Dashboard requires AdminShell');
  const { data: dash, loading, failed, refresh, poll } = snapshot;
  usePolling(poll, pollMs);

  const [hist, setHist] = useState<number[]>([]);
  const [cpuHist, setCpuHist] = useState<number[]>([]);
  const [memHist, setMemHist] = useState<number[]>([]);
  const [rxHist, setRxHist] = useState<number[]>([]);
  const [txHist, setTxHist] = useState<number[]>([]);
  const [cpuPerCore, setCpuPerCore] = useState<(number | null)[] | null>(null);
  const [cpuOverall, setCpuOverall] = useState<number | null>(null);
  const [netRates, setNetRates] = useState<{ rx: number; tx: number } | null>(null);
  const prev = useRef<DashboardData | null>(null);

  useEffect(() => {
    const last = prev.current;
    prev.current = failed ? null : dash;
    if (!dash || failed) {
      setCpuOverall(null);
      setCpuPerCore(null);
      setNetRates(null);
      return;
    }
    const server = dash.server;
    const load = server.load_average?.[0];
    setHist((h) => load == null ? [] : [...h.slice(-39), load]);
    const { usedPct } = calcMemory(server.memory);
    setMemHist((h) => usedPct === null ? [] : [...h.slice(-39), Math.round(usedPct * 10) / 10]);

    const dt = last ? (Date.parse(dash.generated_at) - Date.parse(last.generated_at)) / 1000 : 0;
    const before = last?.server.cpu_times;
    const cpu = server.cpu_times;
    const usage = (key: string) =>
      dt > 0 && before?.[key] && cpu?.[key] ? busyPct(before[key], cpu[key]) : null;
    const overall = usage('cpu');
    const cores = Object.keys(cpu ?? {})
      .filter((key) => /^cpu\d+$/.test(key))
      .sort((a, b) => Number(a.slice(3)) - Number(b.slice(3)));
    setCpuPerCore(cores.length ? cores.map(usage) : null);
    setCpuOverall(overall);
    setCpuHist((h) => overall === null ? [] : [...h.slice(-39), overall]);

    const a = last?.server.network;
    const b = server.network;
    if (dt > 0 && a && b && b.rx_bytes >= a.rx_bytes && b.tx_bytes >= a.tx_bytes) {
      const rx = (b.rx_bytes - a.rx_bytes) / dt;
      const tx = (b.tx_bytes - a.tx_bytes) / dt;
      setNetRates({ rx, tx });
      setRxHist((h) => [...h.slice(-39), rx]);
      setTxHist((h) => [...h.slice(-39), tx]);
    } else {
      setNetRates(null);
      setRxHist([]);
      setTxHist([]);
    }
  }, [dash, failed]);

  return {
    dash,
    loading,
    dashErr: failed
      ? dash ? 'Refresh failed. Showing the last available snapshot.' : 'Server and site info are unavailable.'
      : '',
    hist,
    cpuHist,
    memHist,
    rxHist,
    txHist,
    cpuPerCore,
    cpuOverall,
    netRates,
    refresh,
  };
}

export function useMetricHistory(range: 'live' | '1h' | '24h') {
  const url = range === 'live' ? null : `/api/admin/metrics?range=${range}`;
  const { data, loading, failed, refresh, poll } = useSnapshot<{
    range: string;
    samples: MetricSample[];
  }>(url);
  usePolling(poll, url ? 30000 : 0);
  const valid = data?.range === range && Array.isArray(data.samples);
  return {
    samples: valid ? data.samples : [],
    loading,
    error: !url || loading ? '' : !valid
      ? `Could not load ${range} history.`
      : failed ? `Could not refresh ${range} history. Showing the previous samples.` : '',
    refresh,
  };
}
