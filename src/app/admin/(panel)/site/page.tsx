'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { InfoRow, Panel, formatBytes, formatDateTime, getCsrf } from '@/components/admin/ui';
import { useLiveDashboard } from '@/components/admin/useDashboard';

interface UploadItem {
  name: string;
  url: string;
  size_bytes: number;
  modified_at: string;
  used_in: { id: number; title: string }[];
}

export default function AdminSite() {
  const { dash, loading, dashErr, refresh } = useLiveDashboard(30000);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [uploadsLoading, setUploadsLoading] = useState(true);
  const [uploadsErr, setUploadsErr] = useState('');
  const [copiedUrl, setCopiedUrl] = useState('');
  const [deletingName, setDeletingName] = useState('');
  const server = dash?.server;
  const site = dash?.site;
  const langTotal = site != null ? site.posts_by_lang.en + site.posts_by_lang.fa : 0;

  async function loadUploads() {
    setUploadsLoading(true);
    setUploadsErr('');
    try {
      const res = await fetch('/api/admin/uploads', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to load uploads');
      setUploads((await res.json()) as UploadItem[]);
    } catch {
      setUploadsErr('Uploads list unavailable');
    } finally {
      setUploadsLoading(false);
    }
  }

  useEffect(() => {
    loadUploads();
  }, []);

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl((c) => (c === url ? '' : c)), 1500);
    } catch {
      // ignore clipboard restrictions
    }
  }

  async function removeUpload(item: UploadItem) {
    const msg =
      item.used_in.length > 0
        ? `This file is referenced by ${item.used_in.length} post(s) (${item.used_in.map((p) => p.title).join(', ')}). Delete anyway?`
        : `Delete ${item.name}?`;
    if (!confirm(msg)) return;
    setDeletingName(item.name);
    setUploadsErr('');
    try {
      const res = await fetch(`/api/admin/uploads/${encodeURIComponent(item.name)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-CSRF-Token': getCsrf() },
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Delete failed');
      }
      await loadUploads();
      refresh();
    } catch (e: any) {
      setUploadsErr(e.message || 'Delete failed');
    } finally {
      setDeletingName('');
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-black tracking-tighter uppercase">// Site_Info</h1>
        <p className="text-xs tracking-widest uppercase text-gray-500 mt-2">
          Content, database, uploads and languages
        </p>
      </div>

      {loading && !dash ? <div className="text-sm text-gray-500 mb-6">Loading…</div> : null}
      {dashErr && !dash ? (
        <div className="text-sm text-gray-500 border border-dashed border-gray-200 p-3 mb-6">
          Site info unavailable — {dashErr}
        </div>
      ) : null}

      {dash && server && site ? (
        <div className="grid md:grid-cols-2 gap-6">
          <Panel title="// Content" id="content-info">
            <InfoRow label="Posts total">{site.posts_total}</InfoRow>
            <InfoRow label="Published">{site.posts_published}</InfoRow>
            <InfoRow label="Drafts">{site.posts_draft}</InfoRow>
            <InfoRow label="With cover image">
              {site.posts_with_cover} / {site.posts_total}
            </InfoRow>
            <InfoRow label="Content">{site.content_chars.toLocaleString()} chars (markdown)</InfoRow>
            <InfoRow label="Last published">{formatDateTime(site.latest_published_at)}</InfoRow>
            <div className="py-3">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-xs tracking-widest uppercase text-gray-500">Languages</span>
                <span className="text-sm text-right tabular-nums">
                  EN {site.posts_by_lang.en} · FA {site.posts_by_lang.fa}
                </span>
              </div>
              {langTotal > 0 ? (
                <div className="flex h-1.5 w-full mt-2 bg-foreground/10" role="img" aria-label={`${site.posts_by_lang.en} English, ${site.posts_by_lang.fa} Persian posts`}>
                  <div className="h-full bg-foreground" style={{ width: `${(site.posts_by_lang.en / langTotal) * 100}%` }} />
                  <div className="h-full bg-gray-400" style={{ width: `${(site.posts_by_lang.fa / langTotal) * 100}%` }} />
                </div>
              ) : null}
            </div>
          </Panel>

          <Panel title="// Database & Uploads" id="storage-info">
            <InfoRow label="Database engine">{server.database.engine}</InfoRow>
            <InfoRow label="Database file">{server.database.file ?? '—'}</InfoRow>
            <InfoRow label="Database size">{formatBytes(server.database.size_bytes)}</InfoRow>
            <InfoRow label="Uploads">
              {site.uploads_count} files · {formatBytes(site.uploads_bytes)}
            </InfoRow>
            <InfoRow label="Signed in as">{dash.user}</InfoRow>
            <InfoRow label="Snapshot">{formatDateTime(dash.generated_at)}</InfoRow>
            <div className="border-t border-gray-200 mt-1 py-3">
              <Link href="/admin/posts" className="border border-gray-200 px-3 py-2 text-[10px] tracking-widest uppercase hover:border-foreground hover:bg-foreground hover:text-background active:bg-foreground active:text-background inline-block">
                Manage posts →
              </Link>
            </div>
          </Panel>

          <Panel title="// Recent activity" id="recent-info" >
            {site.recent_posts.length === 0 ? (
              <div className="text-sm text-gray-500 py-4">No posts yet.</div>
            ) : (
              <ul className="divide-y divide-gray-200 -mt-1">
                {site.recent_posts.map((p) => (
                  <li key={p.id} className="py-3 flex items-baseline justify-between gap-3">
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
            )}
          </Panel>

          <Panel title="// Publishing rhythm" id="rhythm-info">
            {site.posts_by_month.filter((m) => m.count > 0).length === 0 ? (
              <div className="text-sm text-gray-500 py-4">No publishing activity in the last 12 months.</div>
            ) : (
              <ul className="divide-y divide-gray-200 -mt-1">
                {site.posts_by_month
                  .filter((m) => m.count > 0)
                  .map((m) => (
                    <li key={m.month} className="py-3 flex items-baseline justify-between gap-3">
                      <span className="text-sm tabular-nums">{m.month}</span>
                      <span className="border border-foreground px-2 py-0.5 text-[10px] tracking-widest uppercase tabular-nums">
                        {m.count} post{m.count === 1 ? '' : 's'}
                      </span>
                    </li>
                  ))}
              </ul>
            )}
          </Panel>
        </div>
      ) : null}

      <div className="mt-6">
        <Panel title="// Uploads" id="uploads-manager">
          <div className="flex items-center justify-between gap-3 py-3 border-b border-gray-200">
            <span className="text-xs tracking-widest uppercase text-gray-500 tabular-nums">
              {uploads.length} file{uploads.length === 1 ? '' : 's'} in storage
            </span>
            <button
              type="button"
              onClick={loadUploads}
              disabled={uploadsLoading}
              className="border border-gray-200 px-3 py-1 text-[10px] tracking-widest uppercase hover:border-foreground disabled:opacity-50"
            >
              {uploadsLoading ? 'Refreshing' : 'Refresh'}
            </button>
          </div>
          {uploadsErr ? (
            <div className="text-xs text-red-600 dark:text-red-400 py-3">{uploadsErr}</div>
          ) : null}
          {!uploadsLoading && uploads.length === 0 ? (
            <div className="text-sm text-gray-500 py-6 text-center">No uploaded files yet.</div>
          ) : null}
          {uploads.length > 0 ? (
            <ul className="divide-y divide-gray-200">
              {uploads.map((u) => (
                <li key={u.name} className="py-3 flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={u.url}
                    alt={u.name}
                    loading="lazy"
                    className="w-16 h-12 object-cover border border-gray-200 shrink-0 bg-foreground/5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold truncate">{u.name}</div>
                    <div className="text-[10px] tracking-widest uppercase text-gray-500 tabular-nums mt-0.5">
                      {formatBytes(u.size_bytes)} · {formatDateTime(u.modified_at)}
                    </div>
                    <div className="text-[10px] tracking-widest uppercase text-gray-500 mt-1 flex flex-wrap gap-2">
                      {u.used_in.length === 0 ? (
                        <span>Unused</span>
                      ) : (
                        u.used_in.map((p) => (
                          <Link key={p.id} href={`/admin/edit/${p.id}`} className="border border-gray-200 px-1.5 py-0.5 hover:border-foreground">
                            Used: {p.title}
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyUrl(u.url)}
                      className="border border-gray-200 px-3 py-1 text-[10px] tracking-widest uppercase hover:border-foreground hover:bg-foreground hover:text-background"
                    >
                      {copiedUrl === u.url ? 'Copied' : 'Copy URL'}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeUpload(u)}
                      disabled={deletingName === u.name}
                      className="border border-red-300 dark:border-red-800 text-red-600 px-3 py-1 text-[10px] tracking-widest uppercase hover:bg-red-600 hover:text-white disabled:opacity-50"
                    >
                      {deletingName === u.name ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </Panel>
      </div>
    </div>
  );
}
