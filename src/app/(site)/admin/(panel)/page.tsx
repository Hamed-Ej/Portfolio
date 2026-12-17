'use client';

import Link from 'next/link';
import {
  AreaChart,
  BarRow,
  Donut,
  LoadSparkline,
  StatCell,
  Widget,
  calcMemory,
  formatBytes,
  formatDateTime,
} from '@/components/admin/ui';
import { useLiveDashboard } from '@/components/admin/useDashboard';

export default function AdminOverview() {
  const { dash, loading, dashErr, hist, refresh } = useLiveDashboard();
  const server = dash?.server;
  const site = dash?.site;
  const published = site?.posts_published ?? 0;
  const drafts = site?.posts_draft ?? 0;
  const total = site?.posts_total ?? 0;
  const { usedPct: memPct } = calcMemory(server?.memory);
  const diskPct =
    server?.disk && server.disk.total_bytes > 0
      ? (server.disk.used_bytes / server.disk.total_bytes) * 100
      : null;
  const loadPct =
    server?.load_average && server.cpu_count
      ? Math.min(100, (server.load_average[0] / server.cpu_count) * 100)
      : null;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase">// Admin_Dashboard</h1>
          <p className="text-xs tracking-widest uppercase text-gray-500 mt-2">
            Overview — drafts are private, published are public
          </p>
          {dash ? (
            <p className="text-xs tracking-widest uppercase text-gray-500 mt-1 tabular-nums">
              Snapshot {formatDateTime(dash.generated_at)}
            </p>
          ) : null}
        </div>
        <div className="flex gap-2 shrink-0">
          <Link href="/admin/new" className="bg-foreground text-background px-4 py-2 text-xs tracking-widest uppercase hover:opacity-90">
            + New Post
          </Link>
          <button
            onClick={refresh}
            className="border border-gray-200 px-4 py-2 text-xs tracking-widest uppercase hover:border-foreground active:bg-foreground active:text-background"
          >
            Refresh
          </button>
        </div>
      </div>

      {loading && !dash ? <div className="text-sm text-gray-500 mb-6">Loading…</div> : null}
      {dashErr && !dash ? (
        <div className="text-sm text-gray-500 border border-dashed border-gray-200 p-3 mb-6">
          Server info unavailable — post management still works from the Posts page.
        </div>
      ) : null}

      {/* Widget row 1: activity chart + donut */}
      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <Widget title="Publishing activity" sub="Posts created · last 12 months" className="lg:col-span-2">
          <AreaChart data={site?.posts_by_month ?? []} />
        </Widget>
        <Widget title="Content split" sub="Published vs drafts">
          <Donut published={published} draft={drafts} />
        </Widget>
      </div>

      {/* Health strip */}
      {dash ? (
        <Link
          href="/admin/server"
          className="flex items-center justify-between gap-3 border border-gray-200 px-4 py-3 mb-4 text-xs tracking-widest uppercase transition-colors hover:bg-foreground hover:text-background"
        >
          <span>
            {dash.health.status === 'ok'
              ? '● All systems ok'
              : dash.health.status === 'warning'
                ? '▲ Warnings present'
                : 'Critical issues present'}
            <span className="opacity-70 normal-case tracking-normal"> — {dash.health.issues.length} active check{dash.health.issues.length === 1 ? '' : 's'}</span>
          </span>
          <span>Server monitor →</span>
        </Link>
      ) : null}

      {/* Widget row 2: stats + vitals summary */}
      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <section id="overview" className="lg:col-span-2 scroll-mt-24">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-xs tracking-widest uppercase">// 01_Overview</h2>
            {site ? (
              <span className="text-xs tracking-widest uppercase text-gray-500 tabular-nums">
                EN {site.posts_by_lang.en} · FA {site.posts_by_lang.fa}
              </span>
            ) : null}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <StatCell label="Posts" value={String(total)} sub={`${published} published · ${drafts} drafts`} href="/admin/posts" />
            <StatCell
              label="Published"
              value={String(published)}
              sub={site?.latest_published_at ? `latest ${formatDateTime(site.latest_published_at)}` : 'nothing live yet'}
              href="/blog"
            />
            <StatCell label="Drafts" value={String(drafts)} sub="private until published" href="/admin/posts" />
            <StatCell
              label="Uploads"
              value={site ? String(site.uploads_count) : '—'}
              sub={site ? formatBytes(site.uploads_bytes) : 'cover images'}
              href="/admin/site"
            />
          </div>
        </section>

        <Widget title="Vitals" sub={dash ? 'Live · updates every 5s' : 'Waiting for API…'} className="flex flex-col">
          <BarRow label="Load (1m)" display={server?.load_average ? server.load_average[0].toFixed(2) : '—'} percent={loadPct} />
          <BarRow label="Memory" display={memPct != null ? `${Math.round(memPct)}%` : '—'} percent={memPct} />
          <BarRow label="Disk" display={diskPct != null ? `${Math.round(diskPct)}%` : '—'} percent={diskPct} />
          <div className="pt-3">
            <div className="flex items-baseline justify-between gap-3 pb-1">
              <span className="text-xs tracking-widest uppercase text-gray-500">Live load (1m)</span>
              <span className="text-[10px] tracking-widest uppercase text-gray-500 tabular-nums">
                {hist.length > 0 ? hist[hist.length - 1].toFixed(2) : '—'}
              </span>
            </div>
            <LoadSparkline hist={hist} cpu={server?.cpu_count ?? null} />
          </div>
          <div className="flex gap-2 mt-auto pt-4">
            <Link href="/admin/server" className="flex-1 text-center bg-foreground text-background px-3 py-2 text-[10px] tracking-widest uppercase hover:opacity-90">
              Server Monitor
            </Link>
            <Link href="/admin/site" className="flex-1 text-center border border-gray-200 px-3 py-2 text-[10px] tracking-widest uppercase hover:border-foreground active:bg-foreground active:text-background">
              Site Info
            </Link>
          </div>
        </Widget>
      </div>

      {/* Recent posts */}
      <Widget title="Recent posts" sub="Latest edits across the site">
        {site && site.recent_posts.length > 0 ? (
          <ul className="divide-y divide-gray-200 -my-2">
            {site.recent_posts.map((p) => (
              <li key={p.id} className="py-2.5 flex items-baseline justify-between gap-3">
                <Link
                  href={`/admin/edit/${p.id}`}
                  className={`text-sm truncate hover:underline underline-offset-4 ${p.lang === 'fa' ? 'font-lalezar text-[15px]' : ''}`}
                  dir={p.lang === 'fa' ? 'rtl' : 'ltr'}
                >
                  {p.title}
                </Link>
                <span className="text-xs tracking-widest uppercase text-gray-500 shrink-0 tabular-nums">
                  {p.status} · {formatDateTime(p.updated_at)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-sm text-gray-500 py-6 text-center">No posts yet.</div>
        )}
        <div className="pt-4">
          <Link href="/admin/posts" className="border border-gray-200 px-3 py-2 text-[10px] tracking-widest uppercase hover:border-foreground hover:bg-foreground hover:text-background active:bg-foreground active:text-background inline-block">
            All posts →
          </Link>
        </div>
      </Widget>
    </div>
  );
}
