'use client';

import { useMemo } from 'react';
import { useParams } from 'next/navigation';
import { PostForm } from '@/components/admin/PostForm';
import { Notice } from '@/components/admin/ui';
import { useAdminPost } from '@/components/admin/api';
import type { PostFormInitial } from '@/components/admin/draft';

export default function EditPage() {
  const params = useParams<{ id: string }>();
  const { post, err } = useAdminPost(params.id);
  const initial = useMemo<PostFormInitial | null>(() => {
    if (!post || typeof post.content_md !== 'string') return null;
    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content_md: post.content_md,
      cover_image: post.cover_image ?? '',
      status: post.status,
      lang: post.lang ?? 'en',
    };
  }, [post]);

  if (err) {
    return (
      <div className="max-w-xl py-8">
        <Notice tone="danger">{err}</Notice>
      </div>
    );
  }
  if (!post) return <div className="py-12 text-sm text-[var(--admin-muted)]">Loading post...</div>;
  if (!initial) {
    return (
      <div className="max-w-xl py-8">
        <Notice tone="danger">
          This post could not be loaded because its Markdown content is missing.
        </Notice>
      </div>
    );
  }
  return <PostForm initial={initial} mode="edit" />;
}
