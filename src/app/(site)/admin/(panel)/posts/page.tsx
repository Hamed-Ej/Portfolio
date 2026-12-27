'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  FilePlus2,
  ImageOff,
  Link2,
  Pencil,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  ConfirmDeleteButton,
  EmptyState,
  LangBadge,
  Notice,
  PageHeader,
  StatusBadge,
  btnGhost,
  btnPrimary,
  btnSecondary,
  formatDateShort,
  getCsrf,
  inputCls,
} from '@/components/admin/ui';
import { invalidateDashboard } from '@/components/admin/useDashboard';
import type { Post } from '@/lib/blog';
import { slugify } from '@/lib/utils';

type StatusFilter = 'all' | 'published' | 'draft';
type LangFilter = 'all' | 'en' | 'fa';
type SortMode = 'updated' | 'created' | 'title';

export default function AdminPosts() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'danger'; text: string } | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [langFilter, setLangFilter] = useState<LangFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('updated');
  const [busyIds, setBusyIds] = useState<number[]>([]);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const router = useRouter();

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const res = await fetch('/api/admin/posts', { credentials: 'include', signal });
      if (signal?.aborted) return;
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (!res.ok) throw new Error('Failed to load posts.');
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Invalid post list.');
      if (!signal?.aborted) setPosts(data);
    } catch {
      if (!signal?.aborted) setLoadFailed(true);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  async function runAction(id: number, action: () => Promise<void>) {
    setBusyIds((ids) => [...ids, id]);
    setNotice(null);
    try {
      await action();
    } catch (e) {
      setNotice({
        tone: 'danger',
        text: e instanceof Error ? e.message : 'Post action failed.',
      });
    } finally {
      setBusyIds((ids) => ids.filter((busyId) => busyId !== id));
    }
  }

  function deletePost(post: Post) {
    return runAction(post.id, async () => {
      const res = await fetch(`/api/admin/posts/${post.id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-CSRF-Token': getCsrf() },
      });
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (!res.ok) throw new Error('Could not delete post.');
      invalidateDashboard();
      setPosts((prev) => prev?.filter((row) => row.id !== post.id) ?? null);
      setNotice({ tone: 'ok', text: `Deleted "${post.title}".` });
    });
  }

  function toggleStatus(p: Post) {
    const next = p.status === 'published' ? 'draft' : 'published';
    return runAction(p.id, async () => {
      const res = await fetch(`/api/admin/posts/${p.id}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrf() },
        body: JSON.stringify({ status: next }),
      });
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (!res.ok) throw new Error('Status update failed.');
      invalidateDashboard();
      const updated = (await res.json()) as Post;
      if (updated?.status !== next) throw new Error('Status update failed.');
      setPosts((prev) =>
        prev?.map((row) =>
          row.id === p.id
            ? { ...row, status: updated.status, published_at: updated.published_at, updated_at: updated.updated_at }
            : row,
        ) ?? null,
      );
      setNotice({
        tone: 'ok',
        text: next === 'published' ? `Published "${p.title}".` : `Unpublished "${p.title}".`,
      });
    });
  }

  function duplicatePost(p: Post) {
    return runAction(p.id, async () => {
      const detailRes = await fetch(`/api/admin/posts/${p.id}`, { credentials: 'include' });
      if (detailRes.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (!detailRes.ok) throw new Error('Could not read original post.');
      const full = (await detailRes.json()) as Post;
      const suffix = Math.random().toString(36).slice(2, 6);
      const baseSlug = slugify(full.slug || full.title) || 'post';
      const payload = {
        title: `${full.title} (copy)`.slice(0, 120),
        slug: `${baseSlug.slice(0, 68)}-copy-${suffix}`,
        excerpt: full.excerpt || '',
        content_md: full.content_md || '',
        cover_image: full.cover_image || null,
        status: 'draft',
        lang: full.lang || 'en',
      };
      const createRes = await fetch('/api/admin/posts', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrf() },
        body: JSON.stringify(payload),
      });
      if (createRes.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (!createRes.ok) {
        const errData = await createRes.json().catch(() => ({}));
        throw new Error(errData.error || 'Could not duplicate post.');
      }
      invalidateDashboard();
      const created = (await createRes.json()) as Post;
      if (!created?.id) throw new Error('Could not read the new draft.');
      setPosts((prev) => prev && [created, ...prev]);
      setNotice({ tone: 'ok', text: `Created draft copy "${created.title}".` });
    });
  }

  async function copyLink(p: Post) {
    try {
      const url = `${window.location.origin}/blog/${p.slug}`;
      await navigator.clipboard.writeText(url);
      setCopiedId(p.id);
      setTimeout(() => setCopiedId((id) => (id === p.id ? null : id)), 1500);
    } catch {
      setNotice({ tone: 'danger', text: 'Clipboard access was blocked by the browser.' });
    }
  }

  const currentPosts = loading || loadFailed ? null : posts;
  const publishedCount = currentPosts?.filter((p) => p.status === 'published').length;
  const draftCount = currentPosts?.filter((p) => p.status === 'draft').length;
  const enCount = currentPosts?.filter((p) => (p.lang || 'en') === 'en').length;
  const faCount = currentPosts?.filter((p) => p.lang === 'fa').length;

  const visiblePosts = useMemo(() => {
    if (!posts) return [];
    const q = query.trim().toLowerCase();
    const filtered = posts.filter((p) => {
      if (statusFilter === 'published' && p.status !== 'published') return false;
      if (statusFilter === 'draft' && p.status === 'published') return false;
      if (langFilter === 'en' && p.lang === 'fa') return false;
      if (langFilter === 'fa' && p.lang !== 'fa') return false;
      if (!q) return true;
      return `${p.title} ${p.slug} ${p.excerpt}`.toLowerCase().includes(q);
    });
    return [...filtered].sort((a, b) => {
      if (sortMode === 'title') return a.title.localeCompare(b.title);
      if (sortMode === 'created') {
        return Date.parse(b.created_at || '') - Date.parse(a.created_at || '');
      }
      return Date.parse(b.updated_at || '') - Date.parse(a.updated_at || '');
    });
  }, [posts, query, statusFilter, langFilter, sortMode]);

  const isFiltered = query.trim().length > 0 || statusFilter !== 'all' || langFilter !== 'all';

  return (
    <div>
      <PageHeader
        title="Posts"
        description={
          loading
            ? 'Loading posts...'
            : !currentPosts
              ? 'Post counts unavailable'
              : isFiltered
                ? `Showing ${visiblePosts.length} of ${currentPosts.length} posts`
                : `${currentPosts.length} total (${publishedCount} published, ${draftCount} drafts)`
        }
        actions={
          <>
            <button type="button" onClick={() => load()} disabled={loading || busyIds.length > 0} className={btnSecondary}>
              <RefreshCw size={15} aria-hidden="true" />
              {loading ? 'Refreshing' : 'Refresh'}
            </button>
            <Link href="/admin/new" className={btnPrimary}>
              <FilePlus2 size={15} aria-hidden="true" />
              New post
            </Link>
          </>
        }
      />

      {loadFailed ? (
        <div className="mb-5">
          <Notice tone="danger">
            {posts ? 'Refresh failed. Showing the previous post list.' : 'Failed to load posts. Try refreshing.'}
          </Notice>
        </div>
      ) : null}

      {notice ? (
        <div className="mb-5">
          <Notice tone={notice.tone} onDismiss={() => setNotice(null)}>
            {notice.text}
          </Notice>
        </div>
      ) : null}

      {/* Filter & sort controls */}
      <div className="flex flex-col lg:flex-row lg:items-end gap-3 mb-5">
        <div className="flex-1 min-w-0">
          <label htmlFor="posts-search" className="block text-xs font-medium text-[var(--admin-muted)] mb-1.5">
            Search
          </label>
          <div className="relative">
            <Search
              size={15}
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-faint)] pointer-events-none"
            />
            <input
              id="posts-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, slug, or excerpt"
              className={`${inputCls} pl-9`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <span className="block text-xs font-medium text-[var(--admin-muted)] mb-1.5">Status</span>
            <div
              role="group"
              aria-label="Filter by status"
              className="inline-flex rounded-[7px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-0.5"
            >
              {(
                [
                  { key: 'all', label: `All ${currentPosts?.length ?? '—'}` },
                  { key: 'published', label: `Live ${publishedCount ?? '—'}` },
                  { key: 'draft', label: `Drafts ${draftCount ?? '—'}` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={statusFilter === tab.key}
                  onClick={() => setStatusFilter(tab.key)}
                  className={`rounded-[5px] px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    statusFilter === tab.key
                      ? 'bg-background text-foreground border border-[var(--admin-border)]'
                      : 'text-[var(--admin-muted)] hover:text-foreground border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--admin-muted)] mb-1.5">Language</span>
            <div
              role="group"
              aria-label="Filter by language"
              className="inline-flex rounded-[7px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-0.5"
            >
              {(
                [
                  { key: 'all', label: 'All' },
                  { key: 'en', label: `EN ${enCount ?? '—'}` },
                  { key: 'fa', label: `FA ${faCount ?? '—'}` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={langFilter === tab.key}
                  onClick={() => setLangFilter(tab.key)}
                  className={`rounded-[5px] px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    langFilter === tab.key
                      ? 'bg-background text-foreground border border-[var(--admin-border)]'
                      : 'text-[var(--admin-muted)] hover:text-foreground border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="posts-sort" className="block text-xs font-medium text-[var(--admin-muted)] mb-1.5">
              Sort
            </label>
            <select
              id="posts-sort"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className={`${inputCls} w-auto pr-7 cursor-pointer`}
            >
              <option value="updated">Last updated</option>
              <option value="created">Date created</option>
              <option value="title">Title A-Z</option>
            </select>
          </div>
        </div>
      </div>

      {currentPosts?.length === 0 ? (
        <EmptyState
          title="No posts yet"
          description="Create your first blog post in English or Persian."
          action={
            <Link href="/admin/new" className={btnPrimary}>
              <FilePlus2 size={15} aria-hidden="true" />
              New post
            </Link>
          }
        />
      ) : null}

      {currentPosts && currentPosts.length > 0 && visiblePosts.length === 0 ? (
        <EmptyState
          title="No matching posts"
          description="Try clearing the search query or changing the status and language filters."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('all');
                setLangFilter('all');
              }}
              className={btnSecondary}
            >
              Reset filters
            </button>
          }
        />
      ) : null}

      {visiblePosts.length > 0 ? (
        <div className="rounded-[10px] border border-[var(--admin-border)] bg-background overflow-hidden">
          <div className="hidden lg:grid lg:grid-cols-[minmax(0,1fr)_110px_64px_128px_auto] items-center gap-4 px-4 py-2.5 border-b border-[var(--admin-border)] bg-[var(--admin-surface)] text-xs font-medium text-[var(--admin-muted)]">
            <span>Post</span>
            <span>Status</span>
            <span>Lang</span>
            <span>Date</span>
            <span className="text-right">Actions</span>
          </div>

          <ul className="divide-y divide-[var(--admin-border)]">
            {visiblePosts.map((p) => {
              const rtl = p.lang === 'fa';
              const isBusy = loading || busyIds.includes(p.id);
              return (
                <li
                  key={p.id}
                  className="px-4 py-3.5 flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_110px_64px_128px_auto] lg:items-center gap-3 lg:gap-4 transition-colors hover:bg-[var(--admin-surface)]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <Link
                        href={`/admin/edit/${p.id}`}
                        dir={rtl ? 'rtl' : 'ltr'}
                        className={`font-semibold text-foreground hover:underline underline-offset-4 truncate ${rtl ? 'font-lalezar font-normal text-base leading-relaxed' : 'text-sm'}`}
                      >
                        {p.title}
                      </Link>
                      {!p.cover_image ? (
                        <span
                          title="No cover image"
                          className="shrink-0 text-[var(--admin-faint)]"
                        >
                          <ImageOff size={13} aria-label="No cover image" />
                        </span>
                      ) : null}
                    </div>
                    <div className="font-mono text-xs text-[var(--admin-faint)] truncate mt-0.5">
                      /blog/{p.slug}
                    </div>
                    {p.excerpt ? (
                      <p
                        dir={rtl ? 'rtl' : 'ltr'}
                        className={`text-xs text-[var(--admin-muted)] line-clamp-1 mt-1 ${rtl ? 'font-lalezar text-[13px]' : ''}`}
                      >
                        {p.excerpt}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2 lg:contents">
                    <div>
                      <StatusBadge status={p.status === 'published' ? 'published' : 'draft'} />
                    </div>
                    <div>
                      <LangBadge lang={p.lang} />
                    </div>
                    <div className="text-xs font-mono text-[var(--admin-muted)] tabular-nums ml-auto lg:ml-0">
                      {formatDateShort(p.status === 'published' ? p.published_at || p.updated_at : p.updated_at)}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 lg:justify-end">
                    <Link
                      href={`/admin/edit/${p.id}`}
                      className={`${btnGhost} text-xs px-2`}
                      title="Edit post"
                    >
                      <Pencil size={14} aria-hidden="true" />
                      <span>Edit</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleStatus(p)}
                      disabled={isBusy}
                      className={`${btnGhost} text-xs px-2`}
                    >
                      {p.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>

                    {p.status === 'published' ? (
                      <>
                        <Link
                          href={`/blog/${p.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`${btnGhost} text-xs px-2`}
                          title="Open live post"
                          aria-label={`View ${p.title}`}
                        >
                          <ExternalLink size={14} aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => copyLink(p)}
                          className={`${btnGhost} text-xs px-2`}
                          title="Copy public URL"
                          aria-label={`Copy link for ${p.title}`}
                        >
                          {copiedId === p.id ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
                        </button>
                      </>
                    ) : (
                      <Link
                        href={`/admin/preview/${p.id}`}
                        className={`${btnGhost} text-xs px-2`}
                        title="Preview draft"
                        aria-label={`Preview ${p.title}`}
                      >
                        <Eye size={14} aria-hidden="true" />
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => duplicatePost(p)}
                      disabled={isBusy}
                      className={`${btnGhost} text-xs px-2`}
                      title="Duplicate as draft"
                      aria-label={`Duplicate ${p.title}`}
                    >
                      <Copy size={14} aria-hidden="true" />
                    </button>

                    <ConfirmDeleteButton
                      compact
                      disabled={isBusy}
                      label="Delete"
                      confirmLabel="Delete"
                      onConfirm={() => deletePost(p)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
