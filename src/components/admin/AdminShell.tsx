'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  ArrowUpRight,
  FilePlus2,
  FileText,
  Globe,
  HardDrive,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { getCsrf } from './ui';

interface NavCounts {
  drafts: number;
  alerts: number;
}

const WORKSPACE_NAV = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Posts', href: '/admin/posts', icon: FileText, countKey: 'drafts' as const },
  { label: 'New post', href: '/admin/new', icon: FilePlus2 },
];

const SYSTEM_NAV = [
  { label: 'Server', href: '/admin/server', icon: Activity, countKey: 'alerts' as const },
  { label: 'Site & uploads', href: '/admin/site', icon: HardDrive },
];

const PUBLIC_NAV = [
  { label: 'View site', href: '/' },
  { label: 'View blog', href: '/blog' },
];

function isActive(pathname: string, href: string): boolean {
  if (href === '/admin') return pathname === '/admin';
  if (href === '/admin/posts') {
    return (
      pathname.startsWith('/admin/posts') ||
      pathname.startsWith('/admin/edit') ||
      pathname.startsWith('/admin/preview')
    );
  }
  return pathname.startsWith(href);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState('admin');
  const [counts, setCounts] = useState<NavCounts>({ drafts: 0, alerts: 0 });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/admin/me', { credentials: 'include' })
      .then((r) => {
        if (r.status === 401) {
          router.push('/admin/login');
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then((d) => {
        if (!cancelled && d?.user) setUser(d.user);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/admin/dashboard', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !d) return;
        const drafts = Number(d.site?.posts_draft ?? 0);
        const alerts = Array.isArray(d.health?.issues)
          ? d.health.issues.filter(
              (i: { level?: string }) => i.level === 'warning' || i.level === 'critical',
            ).length
          : 0;
        setCounts({ drafts, alerts });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  async function logout() {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-CSRF-Token': getCsrf() },
      });
    } catch {
      // still route to login on network error
    } finally {
      router.push('/admin/login');
    }
  }

  function renderLink(item: {
    label: string;
    href: string;
    icon: React.ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean }>;
    countKey?: keyof NavCounts;
  }) {
    const active = isActive(pathname, item.href);
    const Icon = item.icon;
    const count = item.countKey ? counts[item.countKey] : 0;
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? 'page' : undefined}
        className={`flex items-center gap-2.5 rounded-[7px] px-3 py-2 text-sm font-medium transition-colors duration-150 ${
          active
            ? 'bg-foreground text-background'
            : 'text-[var(--admin-muted)] hover:bg-[var(--admin-surface-strong)] hover:text-foreground'
        }`}
      >
        <Icon size={16} aria-hidden className="shrink-0" />
        <span className="truncate">{item.label}</span>
        {count > 0 ? (
          <span
            className={`ml-auto rounded-[5px] px-1.5 py-0.5 font-mono text-[11px] tabular-nums leading-none ${
              item.countKey === 'alerts'
                ? active
                  ? 'bg-[var(--signal)] text-white'
                  : 'bg-[var(--admin-warn-bg)] text-[var(--admin-warn)]'
                : active
                  ? 'bg-background/20 text-background'
                  : 'bg-[var(--admin-surface-strong)] text-[var(--admin-muted)]'
            }`}
            title={
              item.countKey === 'alerts'
                ? `${count} active server warning${count === 1 ? '' : 's'}`
                : `${count} draft${count === 1 ? '' : 's'}`
            }
          >
            {count}
          </span>
        ) : null}
      </Link>
    );
  }

  return (
    <div data-admin-shell="" className="min-h-screen flex bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-col w-60 shrink-0 border-r border-[var(--admin-border)] bg-[var(--admin-surface)] sticky top-0 h-screen">
        <div className="flex items-center justify-between gap-3 px-4 h-16 border-b border-[var(--admin-border)]">
          <Link href="/admin" className="flex items-center gap-2.5 min-w-0 group">
            <Logo size={24} className="text-foreground group-hover:text-[var(--signal)] transition-colors" />
            <span className="font-semibold tracking-[-0.02em] text-base truncate">ejbari.me</span>
          </Link>
          <span className="rounded-[5px] border border-[var(--admin-border)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--admin-muted)]">
            admin
          </span>
        </div>

        <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div>
            <div className="px-3 mb-1.5 text-xs font-medium text-[var(--admin-faint)]">Workspace</div>
            <div className="space-y-0.5">{WORKSPACE_NAV.map(renderLink)}</div>
          </div>
          <div>
            <div className="px-3 mb-1.5 text-xs font-medium text-[var(--admin-faint)]">System</div>
            <div className="space-y-0.5">{SYSTEM_NAV.map(renderLink)}</div>
          </div>
          <div>
            <div className="px-3 mb-1.5 text-xs font-medium text-[var(--admin-faint)]">Public</div>
            <div className="space-y-0.5">
              {PUBLIC_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 rounded-[7px] px-3 py-2 text-sm text-[var(--admin-muted)] transition-colors duration-150 hover:bg-[var(--admin-surface-strong)] hover:text-foreground"
                >
                  <Globe size={16} aria-hidden="true" className="shrink-0" />
                  <span className="truncate">{item.label}</span>
                  <ArrowUpRight size={14} aria-hidden="true" className="ml-auto opacity-60 shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </nav>

        <div className="border-t border-[var(--admin-border)] p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{user}</div>
              <div className="text-xs text-[var(--admin-faint)]">Signed in</div>
            </div>
            <ThemeToggle />
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 rounded-[7px] border border-[var(--admin-border)] bg-background px-3 py-2 text-sm font-medium text-[var(--admin-muted)] transition-colors duration-150 hover:border-[var(--admin-border-strong)] hover:text-foreground cursor-pointer"
          >
            <LogOut size={15} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile header */}
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between gap-3 h-14 px-4 border-b border-[var(--admin-border)] bg-background">
          <Link href="/admin" className="flex items-center gap-2 min-w-0">
            <Logo size={22} />
            <span className="font-semibold tracking-[-0.02em] text-sm truncate">ejbari.me</span>
            <span className="font-mono text-[11px] text-[var(--admin-faint)]">admin</span>
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex items-center justify-center size-10 rounded-[7px] border border-[var(--admin-border)] cursor-pointer hover:bg-[var(--admin-surface)]"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </header>

        {/* Mobile expandable menu */}
        {mobileOpen ? (
          <nav
            aria-label="Admin"
            className="md:hidden border-b border-[var(--admin-border)] bg-[var(--admin-surface)] px-3 py-3 space-y-3"
          >
            <div className="space-y-0.5">{WORKSPACE_NAV.map(renderLink)}</div>
            <div className="space-y-0.5 pt-2 border-t border-[var(--admin-border)]">
              {SYSTEM_NAV.map(renderLink)}
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--admin-border)]">
              {PUBLIC_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-[7px] border border-[var(--admin-border)] bg-background px-3 py-1.5 text-sm text-[var(--admin-muted)]"
                >
                  {item.label}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              ))}
              <button
                type="button"
                onClick={logout}
                className="ml-auto inline-flex items-center gap-1.5 rounded-[7px] border border-[var(--admin-border)] bg-background px-3 py-1.5 text-sm font-medium text-foreground cursor-pointer"
              >
                <LogOut size={14} aria-hidden="true" />
                Sign out
              </button>
            </div>
          </nav>
        ) : null}

        {/* Mobile quick tab bar */}
        <nav
          aria-label="Admin sections"
          className="md:hidden flex gap-1.5 overflow-x-auto px-4 py-2.5 border-b border-[var(--admin-border)] bg-background"
        >
          {[...WORKSPACE_NAV, ...SYSTEM_NAV].map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-foreground text-background'
                    : 'text-[var(--admin-muted)] hover:bg-[var(--admin-surface)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </div>
      </div>
    </div>
  );
}
