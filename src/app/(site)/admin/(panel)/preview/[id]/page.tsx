'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, ExternalLink, Pencil } from 'lucide-react';
import {
  LangBadge,
  Notice,
  StatusBadge,
  btnPrimary,
  btnSecondary,
  getCsrf,
} from '@/components/admin/ui';
import { invalidateDashboard } from '@/components/admin/useDashboard';
import { isRTL, type Post } from '@/lib/blog';

export default function AdminPostPreview() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [err, setErr] = useState('');
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!/^\d+$/.test(params.id || '')) {
        setErr('Invalid post ID.');
        return;
      }
      try {
        const res = await fetch(`/api/admin/posts/${params.id}`, { credentials: 'include' });
        if (cancelled) return;
        if (res.status === 401) {
          router.replace('/admin/login');
          return;
        }
        if (!res.ok) {
          setErr('Failed to load post.');
          return;
        }
        const data = (await res.json()) as Post;
        if (!cancelled) setPost(data);
      } catch {
        if (!cancelled) setErr('Failed to load post.');
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [params.id, router]);

  async function toggleStatus() {
    if (!post) return;
    const next = post.status === 'published' ? 'draft' : 'published';
    setToggling(true);
    setErr('');
    try {
      const res = await fetch(`/api/admin/posts/${post.id}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrf() },
        body: JSON.stringify({ status: next }),
      });
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (!res.ok) throw new Error();
      invalidateDashboard();
      const updated = (await res.json()) as Post;
      if (updated?.status !== next) throw new Error();
      setPost((prev) =>
        prev?.id === post.id ? { ...prev, status: updated.status, published_at: updated.published_at } : prev,
      );
    } catch {
      setErr('Could not update post status.');
    } finally {
      setToggling(false);
    }
  }

  if (err && !post) {
    return (
      <div className="max-w-xl py-8">
        <Notice tone="danger">{err}</Notice>
      </div>
    );
  }
  if (!post) {
    return <div className="py-12 text-sm text-[var(--admin-muted)]">Loading preview...</div>;
  }

  const rtl = isRTL(post);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-surface)] px-4 py-3 mb-8">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <StatusBadge
            status={post.status === 'published' ? 'published' : 'draft'}
            label={post.status === 'published' ? 'Published preview' : 'Draft preview'}
          />
          <LangBadge lang={post.lang} />
          <span className="font-mono text-xs text-[var(--admin-muted)] truncate">
            /blog/{post.slug}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/posts" className={`${btnSecondary} py-1.5 text-xs`}>
            <ArrowLeft size={14} aria-hidden="true" />
            Posts
          </Link>
          <Link href={`/admin/edit/${post.id}`} className={`${btnSecondary} py-1.5 text-xs`}>
            <Pencil size={14} aria-hidden="true" />
            Edit
          </Link>
          <button
            type="button"
            onClick={toggleStatus}
            disabled={toggling}
            className={`${btnPrimary} py-1.5 text-xs`}
          >
            {toggling ? 'Updating...' : post.status === 'published' ? 'Unpublish' : 'Publish'}
          </button>
          {post.status === 'published' ? (
            <Link
              href={`/blog/${post.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${btnSecondary} py-1.5 text-xs`}
            >
              <ExternalLink size={14} aria-hidden="true" />
              Public link
            </Link>
          ) : null}
        </div>
      </div>

      {err ? (
        <div className="mb-6">
          <Notice tone="danger" onDismiss={() => setErr('')}>
            {err}
          </Notice>
        </div>
      ) : null}

      <article className="max-w-3xl mx-auto" dir={rtl ? 'rtl' : 'ltr'} lang={rtl ? 'fa' : 'en'}>
        <div className="text-sm text-[var(--admin-muted)] mb-3">
          {post.published_at
            ? new Date(post.published_at).toLocaleDateString(rtl ? 'fa-IR' : 'en-US', {
                dateStyle: 'long',
              })
            : 'Unpublished draft'}
        </div>
        <h1
          className={`text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-tight mb-4 ${
            rtl ? 'font-lalezar font-normal' : ''
          }`}
        >
          {post.title}
        </h1>
        {post.excerpt ? (
          <p
            className={`text-lg text-[var(--admin-muted)] border-[var(--signal)] mb-8 ${
              rtl
                ? 'font-lalezar leading-relaxed border-r-2 pr-5'
                : 'border-l-2 pl-5'
            }`}
          >
            {post.excerpt}
          </p>
        ) : null}
        {post.cover_image ? (
          <div className="mb-8 rounded-[10px] border border-[var(--admin-border)] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.cover_image} alt={post.title} className="w-full" />
          </div>
        ) : null}
        <div
          dir={rtl ? 'rtl' : 'ltr'}
          className={`prose max-w-none ${rtl ? 'font-lalezar' : ''}`}
          dangerouslySetInnerHTML={{ __html: post.content_html || '' }}
        />
      </article>
    </div>
  );
}
