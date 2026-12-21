'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ThemeToggle } from './ThemeToggle';
import { GithubIcon } from './SocialIcons';
import { Logo } from './Logo';

const links = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar() {
  const menuButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);

  // Close the mobile menu on navigation
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const close = () => setOpen(false);
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        menuButton.current?.focus();
      }
    }
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", onKey);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <nav aria-label="Primary" className="sticky top-0 z-50 bg-background/95 backdrop-blur-md"
    >
      <div className="flex items-center justify-between max-w-[1360px] mx-auto px-6 h-20 gap-4">
        <Link href="/" onClick={() => setOpen(false)} className="flex items-center h-16 shrink-0 hover:opacity-70" aria-label="Home">
          <Logo size={48} />
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-10 text-[15px] font-medium [font-family:var(--font-display)]">
          {links.map((l) => {
            const active = pathname === l.href || (l.href !== '/' && pathname.startsWith(l.href));
            return (
              <Link
                key={l.href}
                onClick={() => setOpen(false)}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                className={`leading-none py-2 ${active ? 'text-foreground underline underline-offset-8 decoration-2 decoration-[#ff602b]' : 'text-foreground/65 hover:text-foreground transition-colors'}`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
        <div className="hidden md:flex items-center gap-5">
          <a href="https://github.com/Hamed-Ej" aria-label="GitHub" className="p-2 hover:text-[#f54b18]"><GithubIcon size={20} /></a>
          <ThemeToggle />
        </div>

        {/* Mobile controls */}
        <div className="flex md:hidden items-center gap-3">
          <ThemeToggle />
          <button
            ref={menuButton}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="inline-flex flex-col items-center justify-center gap-[5px] size-10 rounded-full border border-foreground/15 text-foreground"
          >
            <span className={`block h-px w-4 bg-current transition-transform ${open ? 'translate-y-[3px] rotate-45' : ''}`} />
            <span className={`block h-px w-4 bg-current transition-transform ${open ? '-translate-y-[3px] -rotate-45' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, filter: 'blur(6px)' }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, filter: 'blur(6px)' }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden max-h-[calc(100dvh-5rem)] overflow-auto border-t border-foreground/15 bg-background/95 backdrop-blur-md"
          >
            <div className="px-6 py-4 flex flex-col text-lg [font-family:var(--font-display)]">
              {links.map((l, i) => {
                const active = pathname === l.href || (l.href !== '/' && pathname.startsWith(l.href));
                return (
                  <Link
                    key={l.href}
                    onClick={() => setOpen(false)}
                    href={l.href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center justify-between py-3.5 ${i !== 0 ? 'border-t border-foreground/15' : ''} ${active ? 'text-foreground' : 'text-gray-500'}`}
                  >
                    <span className="flex items-center gap-3">
                      {l.label}
                    </span>
                    <span aria-hidden>&rarr;</span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
