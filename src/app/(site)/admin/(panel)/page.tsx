'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Eye,
  FilePlus2,
  Pencil,
  RefreshCw,
} from 'lucide-react';
import {
  ActivityChart,
  BarRow,
  EmptyState,
  LangBadge,
  MetricHistoryChart,
  Notice,
  PageHeader,
  Panel,
  SegmentedBar,
  StatusBadge,
  btnGhost,
  btnPrimary,
  btnSecondary,
  calcMemory,
  formatBytes,
  formatDateTime,
  formatRelativeTime,
  getCsrf,
} from '@/components/admin/ui';
import { useLiveDashboard } from '@/components/admin/useDashboard';
import type { Post } from '@/lib/blog';

export default function AdminOverview() {
  const router = useRouter();
  const { dash, loading, dashErr, hist, refresh } = useLiveDashboard();
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'danger'; text: string } | null>(null);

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

  const activeAlerts =
    dash?.health.issues.filter((i) => i.level === 'warning' || i.level === 'critical') ?? [];

  async function toggleStatus(post: Post) {
    const next = post.status === 'published' ? 'draft' : 'published';
    setTogglingId(post.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/posts/${post.id}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrf() },
        body: JSON.stringify({ status: next }),
      });
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      if (!res.ok) throw new Error('Could not update post status.');
      setNotice({
        tone: 'ok',
        text: next === 'published' ? `Published "${post.title}".` : `Moved "${post.title}" back to drafts.`,
      });
      refresh();
    } catch (e) {
      setNotice({
        tone: 'danger',
        text: e instanceof Error ? e.message : 'Status update failed.',
      });
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="Overview"
        description={
          dash ? (
            <span>
              Last updated <span className="font-mono text-[13px] tabular-nums">{formatDateTime(dash.generated_at)}</span>
            </span>
          ) : (
            'Writing, uploads, and live server health'
          )
        }
        actions={
          <>
            <button type="button" onClick={refresh} className={btnSecondary}>
              <RefreshCw size={15} aria-hidden="true" />
              Refresh
            </button>
            <Link href="/admin/new" className={btnPrimary}>
              <FilePlus2 size={15} aria-hidden="true" />
              New post
            </Link>
          </>
        }
      />

      {notice ? (
        <div className="mb-5">
          <Notice tone={notice.tone} onDismiss={() => setNotice(null)}>
            {notice.text}
          </Notice>
        </div>
      ) : null}

      {dashErr && !dash ? (
        <div className="mb-5">
          <Notice tone="warn">
            {dashErr} You can still manage posts from the{' '}
            <Link href="/admin/posts" className="underline underline-offset-4">
              Posts page
            </Link>
            .
          </Notice>
        </div>
      ) : null}

      {/* Inline summary strip */}
      {dash && site && server ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--admin-border)] rounded-[10px] border border-[var(--admin-border)] overflow-hidden mb-6">
          <Link href="/admin/posts" className="bg-background px-4 py-3.5 transition-colors hover:bg-[var(--admin-surface)]">
            <div className="text-xs text-[var(--admin-muted)]">Total posts</div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold font-mono tabular-nums tracking-tight">{total}</span>
              <span className="text-xs text-[var(--admin-faint)] font-mono tabular-nums">
                {published} live / {drafts} draft
              </span>
            </div>
          </Link>
          <Link href="/admin/site" className="bg-background px-4 py-3.5 transition-colors hover:bg-[var(--admin-surface)]">
            <div className="text-xs text-[var(--admin-muted)]">Uploads</div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold font-mono tabular-nums tracking-tight">
                {site.uploads_count}
              </span>
              <span className="text-xs text-[var(--admin-faint)] font-mono tabular-nums">
                {formatBytes(site.uploads_bytes)}
              </span>
            </div>
          </Link>
          <Link href="/admin/server" className="bg-background px-4 py-3.5 transition-colors hover:bg-[var(--admin-surface)]">
            <div className="text-xs text-[var(--admin-muted)]">Uptime (7d)</div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-bold font-mono tabular-nums tracking-tight">
                {dash.uptime.uptime_7d_percent.toFixed(1)}%
              </span>
              <span className="text-xs text-[var(--admin-faint)] font-mono tabular-nums">
                {dash.uptime.boots_7d} boot{dash.uptime.boots_7d === 1 ? '' : 's'}
              </span>
            </div>
          </Link>
          <Link href="/admin/server" className="bg-background px-4 py-3.5 transition-colors hover:bg-[var(--admin-surface)]">
            <div className="text-xs text-[var(--admin-muted)]">Server health</div>
            <div className="mt-1.5 flex items-center gap-2">
              <StatusBadge
                status={dash.health.status}
                label={
                  dash.health.status === 'ok'
                    ? 'Healthy'
                    : `${activeAlerts.length} alert${activeAlerts.length === 1 ? '' : 's'}`
                }
              />
            </div>
          </Link>
        </div>
      ) : loading ? (
        <div className="h-[78px] rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-surface)] mb-6 flex items-center px-4 text-sm text-[var(--admin-muted)]">
          Loading dashboard...
        </div>
      ) : null}

      {/* Active server alerts surfaced directly when present */}
      {activeAlerts.length > 0 ? (
        <div className="mb-6 rounded-[10px] border border-[var(--admin-warn)]/35 bg-[var(--admin-warn-bg)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--admin-warn)]">
              <AlertTriangle size={16} aria-hidden="true" />
              Active server checks requiring attention
            </span>
            <Link
              href="/admin/server"
              className="inline-flex items-center gap-1 text-sm font-medium text-foreground hover:underline underline-offset-4"
            >
              Inspect server <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <ul className="space-y-1.5 text-sm">
            {activeAlerts.map((issue) => (
              <li key={issue.code} className="flex flex-wrap items-baseline gap-2">
                <StatusBadge status={issue.level === 'critical' ? 'critical' : 'warning'} />
                <span className="font-medium text-foreground">{issue.title}</span>
                <span className="text-[var(--admin-muted)]">{issue.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Primary row: Recent posts (content first) + Server vitals */}
      <div className="grid lg:grid-cols-3 gap-5 mb-5">
        <Panel
          title="Recent posts"
          className="lg:col-span-2"
          bodyClassName="p-0"
          action={
            <Link
              href="/admin/posts"
              className="inline-flex items-center gap-1 text-sm text-[var(--admin-muted)] hover:text-foreground"
            >
              All posts <ArrowRight size={14} aria-hidden="true" />
            </Link>
          }
        >
          {site && site.recent_posts.length > 0 ? (
            <ul className="divide-y divide-[var(--admin-border)]">
              {site.recent_posts.map((p) => (
                <li
                  key={p.id}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 transition-colors hover:bg-[var(--admin-surface)]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <Link
                        href={`/admin/edit/${p.id}`}
                        dir={p.lang === 'fa' ? 'rtl' : 'ltr'}
                        className={`font-medium text-foreground truncate hover:underline underline-offset-4 ${p.lang === 'fa' ? 'font-lalezar font-normal text-base' : 'text-sm'}`}
                      >
                        {p.title}
                      </Link>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <StatusBadge status={p.status === 'published' ? 'published' : 'draft'} />
                      <LangBadge lang={p.lang} />
                      <span className="text-xs font-mono text-[var(--admin-faint)] tabular-nums">
                        {formatRelativeTime(p.updated_at)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleStatus(p)}
                      disabled={togglingId === p.id}
                      className={`${btnGhost} text-xs`}
                    >
                      {togglingId === p.id
                        ? 'Updating...'
                        : p.status === 'published'
                          ? 'Unpublish'
                          : 'Publish'}
                    </button>
                    <Link
                      href={`/admin/edit/${p.id}`}
                      className={`${btnGhost} text-xs`}
                      aria-label={`Edit ${p.title}`}
                    >
                      <Pencil size={14} aria-hidden="true" />
                      <span className="hidden sm:inline">Edit</span>
                    </Link>
                    {p.status === 'published' ? (
                      <Link
                        href={`/blog/${p.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${btnGhost} text-xs`}
                        aria-label={`View ${p.title} on blog`}
                      >
                        <ExternalLink size={14} aria-hidden="true" />
                      </Link>
                    ) : (
                      <Link
                        href={`/admin/preview/${p.id}`}
                        className={`${btnGhost} text-xs`}
                        aria-label={`Preview ${p.title}`}
                      >
                        <Eye size={14} aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-5">
              <EmptyState
                title="No posts yet"
                description="Write your first post in English or Persian to see it here."
                action={
                  <Link href="/admin/new" className={btnPrimary}>
                    <FilePlus2 size={15} aria-hidden="true" />
                    New post
                  </Link>
                }
              />
            </div>
          )}
        </Panel>

        <Panel
          title="Server vitals"
          action={
            <Link
              href="/admin/server"
              className="inline-flex items-center gap-1 text-sm text-[var(--admin-muted)] hover:text-foreground"
            >
              Details <ArrowRight size={14} aria-hidden="true" />
            </Link>
          }
          className="flex flex-col"
        >
          <div className="space-y-1">
            <BarRow
              label="Load (1m)"
              display={
                server?.load_average
                  ? `${server.load_average[0].toFixed(2)}${server.cpu_count ? ` / ${server.cpu_count}` : ''}`
                  : '—'
              }
              percent={loadPct}
            />
            <BarRow
              label="Memory"
              display={memPct != null ? `${Math.round(memPct)}%` : '—'}
              percent={memPct}
            />
            <BarRow
              label="Disk"
              display={diskPct != null ? `${Math.round(diskPct)}%` : '—'}
              percent={diskPct}
              warnAt={80}
              criticalAt={92}
            />
          </div>
          <div className="pt-4 mt-3 border-t border-[var(--admin-border)]">
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <span className="text-xs text-[var(--admin-muted)]">Live load (1m)</span>
              <span className="text-xs font-mono text-[var(--admin-faint)] tabular-nums">
                {hist.length > 0 ? hist[hist.length - 1].toFixed(2) : '—'}
              </span>
            </div>
            <MetricHistoryChart
              values={hist}
              label="Load average"
              threshold={server?.cpu_count ?? null}
              heightClass="h-14"
            />
          </div>
        </Panel>
      </div>

      {/* Secondary row: Publishing activity + Content breakdown */}
      <div className="grid lg:grid-cols-3 gap-5">
        <Panel
          title="Publishing activity"
          action={<span className="text-xs text-[var(--admin-faint)]">Last 12 months</span>}
          className="lg:col-span-2"
        >
          <ActivityChart data={site?.posts_by_month ?? []} />
        </Panel>

        <Panel
          title="Content breakdown"
          action={
            <Link
              href="/admin/site"
              className="inline-flex items-center gap-1 text-sm text-[var(--admin-muted)] hover:text-foreground"
            >
              Site info <ArrowRight size={14} aria-hidden="true" />
            </Link>
          }
        >
          <div className="space-y-5">
            <div>
              <div className="text-xs text-[var(--admin-muted)] mb-2">Status</div>
              <SegmentedBar
                label={`${published} published and ${drafts} draft posts`}
                items={[
                  { key: 'published', label: 'Published', count: published, colorClass: 'bg-foreground' },
                  { key: 'draft', label: 'Drafts', count: drafts, colorClass: 'bg-[var(--signal)]' },
                ]}
              />
            </div>

            <div className="pt-4 border-t border-[var(--admin-border)]">
              <div className="text-xs text-[var(--admin-muted)] mb-2">Language</div>
              <SegmentedBar
                label={`${site?.posts_by_lang.en ?? 0} English and ${site?.posts_by_lang.fa ?? 0} Persian posts`}
                items={[
                  { key: 'en', label: 'English', count: site?.posts_by_lang.en ?? 0, colorClass: 'bg-foreground' },
                  { key: 'fa', label: 'Persian', count: site?.posts_by_lang.fa ?? 0, colorClass: 'bg-[var(--admin-muted)]' },
                ]}
              />
            </div>

            {site ? (
              <div className="pt-4 border-t border-[var(--admin-border)] space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--admin-muted)]">Cover images</span>
                  <span className="font-mono text-[13px] tabular-nums">
                    {site.posts_with_cover} / {total}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--admin-muted)]">Latest published</span>
                  <span className="font-mono text-[13px] tabular-nums">
                    {site.latest_published_at ? formatRelativeTime(site.latest_published_at) : 'None yet'}
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        </Panel>
      </div>
    </div>
  );
}
