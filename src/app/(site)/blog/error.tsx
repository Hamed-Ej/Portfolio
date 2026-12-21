'use client';

import { useTransition } from 'react';

export default function BlogError({ retry }: { retry: () => void }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="py-24" role="alert">
      <h1 className="text-3xl font-black tracking-tighter">Couldn’t load the blog</h1>
      <button
        className="mt-6 border border-foreground px-4 py-2 text-sm disabled:opacity-50"
        disabled={pending}
        onClick={() => startTransition(retry)}
      >
        {pending ? 'Retrying…' : 'Try again'}
      </button>
    </div>
  );
}
