'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getCsrf } from '@/components/admin/ui';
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
        setErr('Invalid post ID');
        return;
      }
      try {
        const res = await fetch(`/api/admin/posts/${params.id}`, { credentials: 'include' });
        if (cancelled) return;
        if (res.status === 401) {
          router.push('/admin/login');
          return;
        }
        if (!res.ok) {
          setErr('Failed to load post');
          return;
        }
        const data = (await res.json()) as Post;
        if (!cancelled) setPost(data);
      } catch {
        if (!cancelled) setErr('Failed to load post');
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
      if (res.ok) {
        const updated = await res.json();
        setPost((prev) => (prev ? { ...prev, status: updated.status, published_at: updated.published_at } : prev));
      }
    } finally {
      setToggling(false);
    }
  }

  if (err) return <div className="py-12 text-sm text-red-600">{err}</div>;
  if (!post) return <div className="py-12 text-sm text-gray-500">Loading preview…</div>;

  const rtl = isRTL(post);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border border-gray-200 px-4 py-3 mb-8">
        <div className="flex items-center gap-3">
          <span className={post.status === 'draft' ? 'bg-foreground text-background px-2 py-0.5 text-[10px] tracking-widest uppercase' : 'border border-foreground px-2 py-0.5 text-[10px] tracking-widest uppercase'}>
            {post.status === 'draft' ? 'Draft preview' : 'Published preview'}
          </span>
          <span className="text-xs text-gray-500 truncate">/{post.slug}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/posts" className="border border-gray-200 px-3 py-1.5 text-[10px] tracking-widest uppercase hover:border-foreground">
            ← Posts
          </Link>
          <Link href={`/admin/edit/${post.id}`} className="border border-gray-200 px-3 py-1.5 text-[10px] tracking-widest uppercase hover:border-foreground">
            Edit
          </Link>
          <button
            type="button"
            onClick={toggleStatus}
            disabled={toggling}
            className="bg-foreground text-background px-3 py-1.5 text-[10px] tracking-widest uppercase hover:opacity-90 disabled:opacity-50"
          >
            {toggling ? 'Updating…' : post.status === 'published' ? 'Unpublish' : 'Publish'}
          </button>
          {post.status === 'published' ? (
            <Link href={`/blog/${post.slug}`} target="_blank" className="border border-gray-200 px-3 py-1.5 text-[10px] tracking-widest uppercase hover:border-foreground">
              Public link →
            </Link>
          ) : null}
        </div>
      </div>

      <article className="max-w-3xl" dir={rtl ? 'rtl' : 'ltr'} lang={rtl ? 'fa' : 'en'}>
        <div className="text-xs tracking-widest uppercase text-gray-400 mb-3">
          {post.published_at ? new Date(post.published_at).toLocaleDateString(rtl ? 'fa-IR' : 'en-US', { dateStyle: 'long' }) : 'Unpublished draft'} {rtl ? '• فارسی' : ''}
        </div>
        <h1 className={`text-4xl md:text-5xl font-black tracking-tighter mb-4 ${rtl ? 'font-lalezar font-normal leading-tight' : ''}`}>
          {post.title}
        </h1>
        <p className={`text-gray-500 dark:text-gray-400 border-foreground mb-8 ${rtl ? 'font-lalezar text-xl leading-relaxed border-r-2 border-l-0 pr-6' : 'border-l-2 pl-6'}`}>
          {post.excerpt}
        </p>
        {post.cover_image ? (
          <div className="mb-8 border border-foreground overflow-hidden">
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
