'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  Check,
  Copy,
  RefreshCw,
  Upload,
} from 'lucide-react';
import {
  ConfirmDeleteButton,
  EmptyState,
  InfoRow,
  Notice,
  PageHeader,
  Panel,
  SegmentedBar,
  btnGhost,
  btnPrimary,
  btnSecondary,
  formatBytes,
  formatDateShort,
  formatDateTime,
  getCsrf,
} from '@/components/admin/ui';
import { useLiveDashboard } from '@/components/admin/useDashboard';

interface UploadItem {
  name: string;
  url: string;
  size_bytes: number;
  modified_at: string;
  used_in: { id: number; title: string }[];
}

type UploadFilter = 'all' | 'used' | 'unused';

const QUICK_LINKS = [
  { label: 'Home page', href: '/' },
  { label: 'Projects index', href: '/projects' },
  { label: 'Public blog', href: '/blog' },
  { label: 'XML sitemap', href: '/sitemap.xml' },
  { label: 'API status', href: '/api/status' },
];

export default function AdminSite() {
  const router = useRouter();
  const { dash, loading, dashErr, refresh } = useLiveDashboard(30000);
  const [uploads, setUploads] = useState<UploadItem[] | null>(null);
  const [uploadsLoading, setUploadsLoading] = useState(true);
  const [uploadsFailed, setUploadsFailed] = useState(false);
  const uploadsRequest = useRef<AbortController | null>(null);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'danger'; text: string } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState('');
  const [deletingNames, setDeletingNames] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadFilter, setUploadFilter] = useState<UploadFilter>('all');

  const server = dash?.server;
  const site = dash?.site;

  const loadUploads = useCallback(async () => {
    uploadsRequest.current?.abort();
    const controller = new AbortController();
    uploadsRequest.current = controller;
    const { signal } = controller;
    setUploadsLoading(true);
    setUploadsFailed(false);
    try {
      const res = await fetch('/api/admin/uploads', { credentials: 'include', signal });
      if (signal.aborted) return;
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (!res.ok) throw new Error('Failed to load uploads.');
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Invalid uploads list.');
      if (!signal.aborted) setUploads(data);
    } catch {
      if (!signal.aborted) setUploadsFailed(true);
    } finally {
      if (!signal.aborted) {
        uploadsRequest.current = null;
        setUploadsLoading(false);
      }
    }
  }, [router]);

  useEffect(() => {
    void loadUploads();
    return () => uploadsRequest.current?.abort();
  }, [loadUploads]);

  async function handleUpload(file: File) {
    if (uploading) return;
    setUploading(true);
    setDragActive(false);
    setNotice(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-CSRF-Token': getCsrf() },
        body: fd,
      });
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Upload failed.');
      }
      setNotice({ tone: 'ok', text: `Uploaded "${file.name}".` });
      void refresh();
      await loadUploads();
    } catch (e) {
      setNotice({
        tone: 'danger',
        text: e instanceof Error ? e.message : 'Upload failed.',
      });
    } finally {
      setUploading(false);
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl((c) => (c === url ? '' : c)), 1500);
    } catch {
      setNotice({ tone: 'danger', text: 'Clipboard access was blocked by the browser.' });
    }
  }

  async function removeUpload(item: UploadItem) {
    setDeletingNames((names) => [...names, item.name]);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/uploads/${encodeURIComponent(item.name)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-CSRF-Token': getCsrf() },
      });
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Delete failed.');
      }
      setUploads((prev) => prev?.filter((u) => u.name !== item.name) ?? null);
      // A pending refresh (including one after an upload) may still contain this file.
      if (uploadsRequest.current) void loadUploads();
      setNotice({ tone: 'ok', text: `Deleted "${item.name}".` });
      refresh();
    } catch (e) {
      setNotice({
        tone: 'danger',
        text: e instanceof Error ? e.message : 'Delete failed.',
      });
    } finally {
      setDeletingNames((names) => names.filter((name) => name !== item.name));
    }
  }

  const currentUploads = uploadsLoading || uploadsFailed ? null : uploads;
  const unused = currentUploads?.filter((u) => u.used_in.length === 0);
  const usedCount = currentUploads && unused ? currentUploads.length - unused.length : null;
  const unusedBytes = unused?.reduce((sum, u) => sum + u.size_bytes, 0);

  const visibleUploads = useMemo(() => {
    if (!uploads) return [];
    if (uploadFilter === 'used') return uploads.filter((u) => u.used_in.length > 0);
    if (uploadFilter === 'unused') return uploads.filter((u) => u.used_in.length === 0);
    return uploads;
  }, [uploads, uploadFilter]);

  return (
    <div>
      <PageHeader
        title="Site & uploads"
        description="Storage, database details, media library, and live routes"
        actions={
          <button
            type="button"
            onClick={() => {
              refresh();
              loadUploads();
            }}
            className={btnSecondary}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Refresh
          </button>
        }
      />

      {notice ? (
        <div className="mb-5">
          <Notice tone={notice.tone} onDismiss={() => setNotice(null)}>
            {notice.text}
          </Notice>
        </div>
      ) : null}

      {dashErr ? (
        <div className="mb-5">
          <Notice tone="warn">{dashErr}</Notice>
        </div>
      ) : null}
      {loading && !dash ? (
        <div className="text-sm text-[var(--admin-muted)] mb-5">Loading site information...</div>
      ) : null}

      {dash && server && site ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
          <Panel title="Content" id="content-info">
            <InfoRow label="Posts total" mono>{site.posts_total}</InfoRow>
            <InfoRow label="Published" mono>{site.posts_published}</InfoRow>
            <InfoRow label="Drafts" mono>{site.posts_draft}</InfoRow>
            <InfoRow label="With cover image" mono>
              {site.posts_with_cover} / {site.posts_total}
            </InfoRow>
            <InfoRow label="Markdown length" mono>
              {site.content_chars.toLocaleString()} chars
            </InfoRow>
            <div className="pt-4 mt-2 border-t border-[var(--admin-border)]">
              <div className="text-xs text-[var(--admin-muted)] mb-2">Languages</div>
              <SegmentedBar
                label={`${site.posts_by_lang.en} English and ${site.posts_by_lang.fa} Persian posts`}
                items={[
                  { key: 'en', label: 'English', count: site.posts_by_lang.en, colorClass: 'bg-foreground' },
                  { key: 'fa', label: 'Persian', count: site.posts_by_lang.fa, colorClass: 'bg-[var(--signal)]' },
                ]}
              />
            </div>
          </Panel>

          <Panel title="Database & storage" id="storage-info">
            <InfoRow label="Engine" mono>{server.database.engine}</InfoRow>
            <InfoRow label="File" mono>{server.database.file ?? '—'}</InfoRow>
            <InfoRow label="Database size" mono>{formatBytes(server.database.size_bytes)}</InfoRow>
            <InfoRow label="Uploads" mono>
              {site.uploads_count === null ? 'Unavailable' : `${site.uploads_count} files (${formatBytes(site.uploads_bytes)})`}
            </InfoRow>
            <InfoRow label="Unused storage" mono>
              {unused ? `${unused.length} files (${formatBytes(unusedBytes)})` : '—'}
            </InfoRow>
            <InfoRow label="Snapshot" mono>{formatDateTime(dash.generated_at)}</InfoRow>
          </Panel>

          <Panel title="Quick links">
            <ul className="divide-y divide-[var(--admin-border)]">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 py-2.5 text-sm text-foreground hover:text-[var(--signal)] transition-colors"
                  >
                    <span>{item.label}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--admin-faint)]">
                      {item.href}
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      ) : null}

      {/* Uploads library */}
      <Panel
        title="Uploads library"
        id="uploads-manager"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter uploads"
              className="inline-flex rounded-[7px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-0.5"
            >
              {(
                [
                  { key: 'all', label: `All ${currentUploads?.length ?? '—'}` },
                  { key: 'used', label: `Used ${usedCount ?? '—'}` },
                  { key: 'unused', label: `Unused ${unused?.length ?? '—'}` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={uploadFilter === tab.key}
                  onClick={() => setUploadFilter(tab.key)}
                  className={`rounded-[5px] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    uploadFilter === tab.key
                      ? 'bg-background text-foreground border border-[var(--admin-border)]'
                      : 'text-[var(--admin-muted)] hover:text-foreground border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <label className={`${btnPrimary} py-1.5 text-xs focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--signal)] has-disabled:opacity-50`}>
              <Upload size={14} aria-hidden="true" />
              <span>{uploading ? 'Uploading...' : 'Upload'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="sr-only"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        }
      >
        {/* Drag and drop zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!uploading) setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            if (uploading) return;
            const file = e.dataTransfer.files?.[0];
            if (file) handleUpload(file);
          }}
          className={`mb-5 rounded-[8px] border border-dashed px-4 py-4 text-center text-sm transition-colors ${
            dragActive
              ? 'border-[var(--signal)] bg-[var(--signal)]/5 text-foreground'
              : 'border-[var(--admin-border-strong)] bg-[var(--admin-surface)] text-[var(--admin-muted)]'
          }`}
        >
          {uploading
            ? 'Uploading image...'
            : 'Drop a PNG, JPEG, WebP, or GIF image here to upload directly.'}
        </div>

        {uploadsFailed ? (
          <Notice tone="danger">
            {uploads ? 'Refresh failed. Showing the previous uploads list.' : 'Failed to load uploads. Try refreshing.'}
          </Notice>
        ) : uploadsLoading ? (
          <div role="status" className="text-sm text-[var(--admin-muted)]">Loading uploads...</div>
        ) : null}

        {currentUploads?.length === 0 ? (
          <EmptyState
            title="No uploaded files yet"
            description="Images uploaded from the post editor or above appear here."
          />
        ) : null}

        {currentUploads && currentUploads.length > 0 && visibleUploads.length === 0 ? (
          <EmptyState
            title={uploadFilter === 'unused' ? 'No unused uploads' : 'No referenced uploads'}
            description="Every uploaded file is accounted for under this filter."
            action={
              <button
                type="button"
                onClick={() => setUploadFilter('all')}
                className={btnSecondary}
              >
                Show all files
              </button>
            }
          />
        ) : null}

        {visibleUploads.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleUploads.map((u) => (
              <div
                key={u.name}
                className="rounded-[8px] border border-[var(--admin-border)] bg-background overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[var(--admin-surface)] border-b border-[var(--admin-border)] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={u.url}
                    alt={u.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 flex-1 flex flex-col gap-2">
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-medium truncate text-foreground" title={u.name}>
                      {u.name}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--admin-faint)] tabular-nums mt-0.5">
                      {formatBytes(u.size_bytes)} / {formatDateShort(u.modified_at)}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 min-h-[22px]">
                    {u.used_in.length === 0 ? (
                      <span className="inline-flex items-center rounded-[5px] bg-[var(--admin-warn-bg)] text-[var(--admin-warn)] px-1.5 py-0.5 text-[11px] font-medium">
                        Unused
                      </span>
                    ) : (
                      u.used_in.map((p) => (
                        <Link
                          key={p.id}
                          href={`/admin/edit/${p.id}`}
                          className="inline-flex items-center rounded-[5px] border border-[var(--admin-border)] px-1.5 py-0.5 text-[11px] text-[var(--admin-muted)] hover:border-[var(--admin-border-strong)] hover:text-foreground truncate max-w-full"
                          title={`Used in: ${p.title}`}
                        >
                          {p.title}
                        </Link>
                      ))
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 mt-auto border-t border-[var(--admin-border)]">
                    <button
                      type="button"
                      onClick={() => copyUrl(u.url)}
                      className={`${btnGhost} text-xs px-2 py-1`}
                    >
                      {copiedUrl === u.url ? (
                        <>
                          <Check size={13} aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy size={13} aria-hidden="true" />
                          Copy URL
                        </>
                      )}
                    </button>
                    <ConfirmDeleteButton
                      compact
                      label="Delete"
                      confirmLabel={u.used_in.length > 0 ? 'Delete anyway' : 'Confirm'}
                      disabled={deletingNames.includes(u.name)}
                      onConfirm={() => removeUpload(u)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </Panel>
    </div>
  );
}
