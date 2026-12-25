"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ArrowUpRight, Plus, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { GithubIcon } from "./SocialIcons";
import { Logo } from "./Logo";
import styles from "./Navbar.module.css";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const menu = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    menu.current?.close();
  }, [pathname]);

  return (
    <nav aria-label="Primary" className={styles.nav}>
      <Link href="/" aria-label="Hamed Ejbari home" className={styles.brand}>
        <Logo size={48} />
      </Link>
      <Link href="/contact" className={styles.contact}>
        Get in touch <ArrowUpRight size={17} aria-hidden />
      </Link>
      <button type="button" onClick={() => menu.current?.showModal()}
        aria-haspopup="dialog" aria-controls="site-menu" className={styles.toggle}>
        Menu <Plus size={16} />
      </button>
      <dialog id="site-menu" ref={menu} aria-label="Site menu" className={styles.panel}
        onClick={event => {
          if (event.target === event.currentTarget) menu.current?.close();
        }}>
        <div>
          <button className={styles.toggle} onClick={() => menu.current?.close()}>
            Close <X size={16} />
          </button>
          <div className={styles.links}>
            {links.map(({ href, label }) => (
              <Link key={href} href={href} onClick={() => menu.current?.close()}
                aria-current={pathname === href ? "page" : undefined}>
                <span>{label}</span>
              </Link>
            ))}
          </div>
          <div className={styles.tools}>
            <a href="https://github.com/Hamed-Ej"><GithubIcon size={18} /> GitHub</a>
            <ThemeToggle />
          </div>
        </div>
      </dialog>
    </nav>
  );
}
