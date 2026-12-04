"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/components", label: "Components" },
  { href: "/docs", label: "Docs" },
];

export function SiteNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const menuButton = useRef<HTMLButtonElement>(null);

  function isActiveLink(href: string) {
    return pathname === href || (href === "/components" && pathname.startsWith("/components/"));
  }

  return (
    <header className="site-nav" onKeyDown={(event) => {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }}>
      <div className="site-nav-inner">
        <Link aria-label="Reign home" className="brand" href="/">
          <span aria-hidden="true" className="brand-mark">
            <span />
            <span />
            <span />
          </span>
          <span>reign<span className="brand-period">.</span></span>
        </Link>

        <nav aria-label="Main navigation" className="desktop-nav">
          {links.map((link) => (
            <Link
              aria-current={pathname === link.href ? "page" : isActiveLink(link.href) ? "location" : undefined}
              className={`nav-link${isActiveLink(link.href) ? " nav-link-active" : ""}`}
              href={link.href}
              key={link.href}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <a
            aria-label="Reign on GitHub"
            className="github-link"
            href="https://github.com/AvikSrivastava10/Reigns"
            rel="noreferrer"
            target="_blank"
          >
            GitHub <ArrowUpRight aria-hidden="true" size={13} />
          </a>
          <ThemeToggle />
          <button
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? "mobile-navigation" : undefined}
            ref={menuButton}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="icon-button mobile-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            type="button"
          >
            {menuOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav aria-label="Mobile navigation" className="mobile-nav" id="mobile-navigation">
          {links.map((link) => (
            <Link
              aria-current={pathname === link.href ? "page" : isActiveLink(link.href) ? "location" : undefined}
              className={`nav-link${isActiveLink(link.href) ? " nav-link-active" : ""}`}
              href={link.href}
              key={link.href}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <a
            className="nav-link"
            href="https://github.com/AvikSrivastava10/Reigns"
            rel="noreferrer"
            target="_blank"
          >
            GitHub <ArrowUpRight aria-hidden="true" size={13} />
          </a>
        </nav>
      )}
    </header>
  );
}
