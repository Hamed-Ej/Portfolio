'use client';

import { useEffect, useRef, useState } from 'react';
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
    uploads_count: number;
    uploads_bytes: number;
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
    total += d;
    if (k === 'idle' || k === 'iowait') idle += d;
  }
  if (total <= 0) return null;
  return Math.min(100, Math.max(0, Math.round((1 - idle / total) * 100)));
}

/**
 * Dashboard stats, polled every `pollMs` (paused while the tab is hidden).
 * Derives live per-core CPU % and network rates from consecutive samples,
 * plus rolling history buffers for charts.
 */
export function useLiveDashboard(pollMs = 5000) {
  const router = useRouter();
  const [dash, setDash] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dashErr, setDashErr] = useState('');
  const [hist, setHist] = useState<number[]>([]);
  const [cpuHist, setCpuHist] = useState<number[]>([]);
  const [memHist, setMemHist] = useState<number[]>([]);
  const [rxHist, setRxHist] = useState<number[]>([]);
  const [txHist, setTxHist] = useState<number[]>([]);
  const [cpuPerCore, setCpuPerCore] = useState<number[] | null>(null);
  const [cpuOverall, setCpuOverall] = useState<number | null>(null);
  const [netRates, setNetRates] = useState<{ rx: number; tx: number } | null>(null);
  const prev = useRef<{
    cpu: Record<string, Record<string, number>>;
    net: { rx_bytes: number; tx_bytes: number } | null;
    t: number;
  } | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function refresh(first = false) {
      try {
        const res = await fetch('/api/admin/dashboard', { credentials: 'include' });
        if (res.status === 401) {
          router.push('/admin/login');
          return;
        }
        if (!res.ok) {
          if (first) setDashErr('Server and site info are unavailable.');
          return;
        }
        const d = (await res.json()) as DashboardData;
        if (cancelled) return;
        setDashErr('');
        setDash(d);
        const load1 = d.server.load_average?.[0] ?? null;
        if (load1 !== null) setHist((h) => [...h.slice(-39), load1]);
        const { usedPct: mPct } = calcMemory(d.server.memory);
        if (mPct !== null) setMemHist((h) => [...h.slice(-39), Math.round(mPct * 10) / 10]);

        const p = prev.current;
        const nowMs = Date.parse(d.generated_at);
        if (p && d.server.cpu_times && Object.keys(d.server.cpu_times).length > 0) {
          const cores = Object.keys(d.server.cpu_times)
            .filter((k) => /^cpu\d+$/.test(k))
            .sort((a, b) => Number(a.slice(3)) - Number(b.slice(3)));
          setCpuPerCore(cores.map((k) => busyPct(p.cpu[k] ?? {}, d.server.cpu_times[k]) ?? 0));
          if (p.cpu.cpu && d.server.cpu_times.cpu) {
            const overall = busyPct(p.cpu.cpu, d.server.cpu_times.cpu);
            setCpuOverall(overall);
            if (overall !== null) setCpuHist((h) => [...h.slice(-39), overall]);
          }
        }
        if (p && p.net && d.server.network) {
          const dt = (nowMs - p.t) / 1000;
          if (dt > 0) {
            const rx = Math.max(0, (d.server.network.rx_bytes - p.net.rx_bytes) / dt);
            const tx = Math.max(0, (d.server.network.tx_bytes - p.net.tx_bytes) / dt);
            setNetRates({ rx, tx });
            setRxHist((h) => [...h.slice(-39), rx]);
            setTxHist((h) => [...h.slice(-39), tx]);
          }
        }
        prev.current = { cpu: d.server.cpu_times ?? {}, net: d.server.network, t: nowMs };
      } catch {
        if (first && !cancelled) setDashErr('Could not reach the backend API.');
      } finally {
        if (first && !cancelled) setLoading(false);
      }
    }

    refresh(true);
    const id = setInterval(() => {
      if (!document.hidden) refresh();
    }, pollMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pollMs, refreshTick]);

  return {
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
    refresh: () => setRefreshTick((t) => t + 1),
  };
}

export function useMetricHistory(range: 'live' | '1h' | '24h') {
  const [samples, setSamples] = useState<MetricSample[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (range === 'live') return;
    let cancelled = false;

    async function load(first = false) {
      if (first) setLoading(true);
      try {
        const res = await fetch(`/api/admin/metrics?range=${range}`, { credentials: 'include' });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.samples)) setSamples(data.samples);
      } catch {
        // keep prior samples intact on transient errors
      } finally {
        if (first && !cancelled) setLoading(false);
      }
    }

    load(true);
    const id = setInterval(() => {
      if (!document.hidden) load(false);
    }, 30000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [range]);

  return { samples, loading };
}
