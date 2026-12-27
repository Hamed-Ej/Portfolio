'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCsrf } from './ui';
import type { Post } from '@/lib/blog';

export type PostStatus = 'draft' | 'published';

export type PostStatusResult =
  | { ok: true; post: Post }
  | { ok: false; unauthorized: boolean };

export async function patchPostStatus(id: number, status: PostStatus): Promise<PostStatusResult> {
  try {
    const res = await fetch(`/api/admin/posts/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrf() },
      body: JSON.stringify({ status }),
    });
    if (res.status === 401) return { ok: false, unauthorized: true };
    if (!res.ok) return { ok: false, unauthorized: false };
    const updated = (await res.json()) as Post | null;
    if (updated?.status !== status) return { ok: false, unauthorized: false };
    return { ok: true, post: updated };
  } catch {
    return { ok: false, unauthorized: false };
  }
}

export type UploadResult =
  | { ok: true; url: string }
  | { ok: false; unauthorized: boolean; error: string };

export async function uploadAdminImage(
  file: File,
  networkError = 'Upload failed.',
): Promise<UploadResult> {
  try {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: { 'X-CSRF-Token': getCsrf() },
      body: fd,
    });
    if (res.status === 401) {
      return { ok: false, unauthorized: true, error: 'Session expired. Please sign in again.' };
    }
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok) return { ok: false, unauthorized: false, error: data.error || 'Upload failed.' };
    if (!data.url) {
      return { ok: false, unauthorized: false, error: 'Upload did not return an image URL.' };
    }
    return { ok: true, url: data.url };
  } catch {
    return { ok: false, unauthorized: false, error: networkError };
  }
}

export function useAdminPost(id: string | undefined) {
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    let cancelled = false;
    setPost(null);
    setErr('');
    if (!/^\d+$/.test(id || '')) {
      setErr('Invalid post ID.');
      return;
    }
    async function load() {
      try {
        const res = await fetch(`/api/admin/posts/${id}`);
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
    void load();
    return () => {
      cancelled = true;
    };
  }, [id, router]);

  return { post, setPost, err, setErr };
}
