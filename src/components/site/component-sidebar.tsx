"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
interface SidebarItem { id: string; name: string; category: string }
export function ComponentSidebar({ items }: { items: readonly SidebarItem[] }) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (menu.current) menu.current.open = true;
        search.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const categories = [...new Set(items.map(item => item.category))];
  const filtered = items.filter(item => `${item.name} ${item.category}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <aside className="component-library-sidebar" aria-label="Component library">
    <details ref={menu} className="component-mobile-menu" open><summary>Browse components</summary>
      <div className="component-library-sidebar-body">
        <label className="component-library-search">Search components<input ref={search} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a component…" /></label>
        <nav aria-label="Collections" className="component-install-links"><strong>Explore Reign</strong><Link href="/">Home</Link><Link href="/icons">Icons</Link><Link href="/backgrounds">Backgrounds</Link><Link href="/3d-components">3D components</Link></nav>
        <nav aria-label="Components by category">
          {categories.map(category => { const entries = filtered.filter(item => item.category === category); if (!entries.length) return null;
            return <details className="component-category-group" open key={`${category}:${query}`}><summary>{category}<span>{entries.length}</span></summary><div>{entries.map(item => <Link key={item.id} aria-current={pathname === `/components/${item.id}` ? "page" : undefined} href={`/components/${item.id}`}>{item.name}</Link>)}</div></details>;
          })}
          {!filtered.length && <p role="status" className="sidebar-copy">No matching components.</p>}
        </nav>
      </div>
    </details>
  </aside>;
}
