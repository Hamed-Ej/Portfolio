'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getCsrf } from './ui';

const NAV_ITEMS = [
  { label: 'Overview', href: '/admin' },
  { label: 'Server', href: '/admin/server' },
  { label: 'Site info', href: '/admin/site' },
  { label: 'Posts', href: '/admin/posts' },
  { label: 'New post', href: '/admin/new' },
  { label: 'View site', href: '/' },
  { label: 'View blog', href: '/blog' },
];

function isActive(pathname: string, href: string): boolean {
  if (href === '/admin') return pathname === '/admin';
  if (href === '/admin/posts') return pathname.startsWith('/admin/posts') || pathname.startsWith('/admin/edit');
  if (href === '/admin/new') return pathname.startsWith('/admin/new');
  if (href === '/' || href === '/blog') return pathname === href;
  return pathname.startsWith(href);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState('Admin');

  useEffect(() => {
    fetch('/api/admin/me', { credentials: 'include' })
      .then((r) => {
        if (r.status === 401) {
          router.push('/admin/login');
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, [router]);

  async function logout() {
    try {
      await fetch('/api/admin/logout', { method: 'POST', credentials: 'include', headers: { 'X-CSRF-Token': getCsrf() } });
    } catch {
      // ignore network error and still route to login
    } finally {
      router.push('/admin/login');
    }
  }

  return (
    <div className="py-8" data-admin-shell="">
      <div className="border border-gray-200">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-gray-200">
          <div className="font-black tracking-tighter uppercase truncate">
            Ejari.me <span className="text-gray-500 font-normal">// Admin</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 bg-foreground text-background flex items-center justify-center text-xs font-black" aria-hidden="true">
                HE
              </span>
              <span className="hidden sm:block leading-tight">
                <span className="block text-xs font-bold tracking-widest uppercase">{user}</span>
                <span className="block text-[10px] tracking-widest uppercase text-gray-500">Publisher</span>
              </span>
            </div>
            <button
              onClick={logout}
              className="border border-gray-200 px-3 py-1.5 text-[10px] tracking-widest uppercase hover:border-foreground active:bg-foreground active:text-background"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="flex">
          {/* Sidebar */}
          <aside
            className="hidden md:flex flex-col w-48 lg:w-56 shrink-0 bg-background text-foreground border-r border-gray-200"
            style={{ backgroundImage: 'linear-gradient(180deg, var(--background) 0%, var(--gray-100) 100%)' }}
          >
            <div className="p-5 border-b border-gray-200">
              <div className="relative w-14 h-14 bg-foreground text-background flex items-center justify-center text-lg font-black tracking-tighter">
                HE
                <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-background border-2 border-foreground" aria-hidden="true" />
              </div>
              <div className="mt-4 text-sm font-bold tracking-widest uppercase">Hamed Ejbari</div>
              <div className="text-[10px] tracking-widest uppercase text-gray-500 mt-1">● Online — {user}</div>
            </div>
            <nav aria-label="Admin" className="flex flex-col py-3">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`px-5 py-2.5 text-xs tracking-widest uppercase transition-colors ${
                    isActive(pathname, item.href)
                      ? 'bg-foreground text-background font-bold'
                      : 'text-gray-500 hover:bg-foreground/10 hover:text-foreground active:bg-foreground/15'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0 p-4 sm:p-6">
            {/* Mobile nav */}
            <nav aria-label="Admin" className="md:hidden flex gap-2 overflow-x-auto pb-4 -mx-1 px-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`shrink-0 border px-3 py-1.5 text-[10px] tracking-widest uppercase ${
                    isActive(pathname, item.href)
                      ? 'bg-foreground text-background border-foreground font-bold'
                      : 'border-gray-200'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
