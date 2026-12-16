'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getCsrf } from '@/components/admin/ui';
import type { Post } from '@/lib/blog';

export default function AdminPosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const router = useRouter();

  async function load() {
    setLoading(true);
    setErr('');
    try {
      const res = await fetch('/api/admin/posts', { credentials: 'include' });
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      if (!res.ok) throw new Error('Failed to load posts');
      setPosts(await res.json());
    } catch (e: any) {
      setErr(e.message || 'Error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function del(id: number) {
    if (!confirm('Delete this post?')) return;
    try {
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-CSRF-Token': getCsrf() },
      });
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      if (res.ok) load();
      else setErr('Delete failed');
    } catch {
      setErr('Delete failed');
    }
  }

  async function toggleStatus(p: Post) {
    const next = p.status === 'published' ? 'draft' : 'published';
    setTogglingId(p.id);
    setErr('');
    try {
      const res = await fetch(`/api/admin/posts/${p.id}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrf() },
        body: JSON.stringify({ status: next }),
      });
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      if (!res.ok) throw new Error('Status update failed');
      const updated = await res.json();
      setPosts((prev) => prev.map((row) => (row.id === p.id ? { ...row, status: updated.status, published_at: updated.published_at } : row)));
    } catch {
      setErr('Status update failed');
    } finally {
      setTogglingId(null);
    }
  }

  const publishedCount = posts.filter((p) => p.status === 'published').length;
  const draftCount = posts.filter((p) => p.status !== 'published').length;
  const visiblePosts = posts.filter((p) => {
    if (statusFilter === 'published' && p.status !== 'published') return false;
    if (statusFilter === 'draft' && p.status === 'published') return false;
    return !query || `${p.title} ${p.slug} ${p.excerpt}`.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase">// Posts</h1>
          <p className="text-xs tracking-widest uppercase text-gray-500 mt-2">
            Publisher — drafts are private, published are public
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Link href="/admin/new" className="bg-foreground text-background px-4 py-2 text-xs tracking-widest uppercase hover:opacity-90">
            + New Post
          </Link>
          <button
            onClick={load}
            disabled={loading}
            className="border border-gray-200 px-4 py-2 text-xs tracking-widest uppercase hover:border-foreground active:bg-foreground active:text-background disabled:opacity-50"
          >
            {loading ? 'Refreshing' : 'Refresh'}
          </button>
        </div>
      </div>

      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex-1">
          <label htmlFor="posts-search" className="text-[10px] tracking-widest uppercase text-gray-500">
            Search posts
          </label>
          <input
            id="posts-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title, slug, excerpt…"
            className="mt-1.5 w-full sm:max-w-sm block bg-transparent border border-gray-200 focus:border-foreground outline-none px-3 py-2 text-sm placeholder:text-gray-400 placeholder:uppercase placeholder:text-[10px] placeholder:tracking-widest"
          />
        </div>
        <div className="flex border border-gray-200 self-start" role="group" aria-label="Filter by status">
          {(
            [
              { key: 'all', label: `All (${posts.length})` },
              { key: 'published', label: `Published (${publishedCount})` },
              { key: 'draft', label: `Drafts (${draftCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-2 text-[10px] tracking-widest uppercase transition-colors ${
                statusFilter === tab.key ? 'bg-foreground text-background font-bold' : 'text-gray-500 hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? <div className="text-sm text-gray-500 mb-6">Loading…</div> : null}
      {err ? <div className="text-sm text-red-600 border border-red-300 dark:border-red-800 p-3 mb-6">{err}</div> : null}

      <div id="all-posts" className="flex items-baseline justify-between mb-4 scroll-mt-24">
        <h2 className="text-xs tracking-widest uppercase">// All_Posts</h2>
        <span className="text-xs tracking-widest uppercase text-gray-500 tabular-nums">
          {query ? `${visiblePosts.length} of ${posts.length}` : `${posts.length} total`}
        </span>
      </div>

      {!loading && posts.length === 0 ? (
        <div className="border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500">
          No posts yet. Create one.
        </div>
      ) : null}

      {!loading && posts.length > 0 && visiblePosts.length === 0 ? (
        <div className="border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500">
          No posts match your search.
        </div>
      ) : null}

      <div className="border border-gray-200 divide-y divide-gray-200">
        {visiblePosts.map((p, i) => (
          <div key={p.id} className={`p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 transition-colors duration-200 hover:bg-gray-100 ${p.lang === 'fa' ? 'font-lalezar' : ''}`} dir={p.lang === 'fa' ? 'rtl' : 'ltr'}>
            <span className="text-xs tabular-nums text-gray-400 shrink-0 w-6 hidden sm:block" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="min-w-0 flex-1">
              <div className={`font-bold truncate ${p.lang === 'fa' ? 'font-lalezar font-normal text-[15px]' : ''}`}>{p.title}</div>
              <div className="text-xs tracking-widest uppercase text-gray-500 truncate">/{p.slug} — {p.status} {p.lang === 'fa' ? '• FA • RTL' : '• EN'} {p.published_at ? `• ${new Date(p.published_at).toLocaleDateString()}` : ''}</div>
              <div className="text-sm text-gray-500 line-clamp-1">{p.excerpt}</div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link href={`/admin/edit/${p.id}`} className="border border-gray-200 px-3 py-1 text-xs tracking-widest uppercase hover:border-foreground hover:bg-foreground hover:text-background active:bg-foreground active:text-background">Edit</Link>
              <button
                type="button"
                onClick={() => toggleStatus(p)}
                disabled={togglingId === p.id}
                className="border border-gray-200 px-3 py-1 text-xs tracking-widest uppercase hover:border-foreground hover:bg-foreground hover:text-background active:bg-foreground active:text-background disabled:opacity-50"
              >
                {togglingId === p.id ? '…' : p.status === 'published' ? 'Unpublish' : 'Publish'}
              </button>
              {p.status === 'published' ? (
                <Link href={`/blog/${p.slug}`} target="_blank" className="border border-gray-200 px-3 py-1 text-xs tracking-widest uppercase hover:border-foreground hover:bg-foreground hover:text-background active:bg-foreground active:text-background">View</Link>
              ) : (
                <Link href={`/admin/preview/${p.id}`} className="border border-gray-200 px-3 py-1 text-xs tracking-widest uppercase hover:border-foreground hover:bg-foreground hover:text-background active:bg-foreground active:text-background">Preview</Link>
              )}
              <button onClick={() => del(p.id)} className="border border-red-300 dark:border-red-800 text-red-600 px-3 py-1 text-xs tracking-widest uppercase hover:bg-red-600 hover:text-white">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
