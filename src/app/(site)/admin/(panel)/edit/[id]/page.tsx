'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PostForm } from '@/components/admin/PostForm';
import { Notice } from '@/components/admin/ui';

export default function EditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState('');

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
          router.push('/admin/login');
          return;
        }
        if (!res.ok) {
          setErr('Failed to load post.');
          return;
        }
        const json = await res.json();
        if (!cancelled) setData(json);
      } catch {
        if (!cancelled) setErr('Failed to load post.');
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [params.id, router]);

  if (err) {
    return (
      <div className="max-w-xl py-8">
        <Notice tone="danger">{err}</Notice>
      </div>
    );
  }
  if (!data) return <div className="py-12 text-sm text-[var(--admin-muted)]">Loading post...</div>;
  return <PostForm initial={data} mode="edit" />;
}
