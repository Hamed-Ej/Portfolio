'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Notice, btnPrimary, inputCls } from '@/components/admin/ui';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(data.error || 'Invalid username or password.');
        setLoading(false);
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Network error');
      setLoading(false);
    }
  }

  return (
    <div data-admin-login="" className="min-h-[calc(100vh-var(--header-height)-12rem)] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3 mb-6">
          <Logo size={28} />
          <div>
            <h1 className="text-xl font-bold tracking-[-0.02em] leading-tight">Sign in</h1>
            <p className="text-sm text-[var(--admin-muted)]">ejbari.me admin workspace</p>
          </div>
        </div>

        <form
          onSubmit={submit}
          className="rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-5 space-y-4"
        >
          <div>
            <label htmlFor="login-username" className="block text-sm font-medium text-foreground mb-1.5">
              Username
            </label>
            <input
              id="login-username"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className={inputCls}
              placeholder="admin"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-foreground mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={`${inputCls} pr-10`}
                placeholder="Enter password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[var(--admin-muted)] hover:text-foreground cursor-pointer"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {err ? <Notice tone="danger">{err}</Notice> : null}

          <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="mt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-[var(--admin-muted)] hover:text-foreground"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Back to ejbari.me
          </Link>
        </div>
      </div>
    </div>
  );
}
