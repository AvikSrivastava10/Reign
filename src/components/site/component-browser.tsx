"use client";

import { ArrowUpRight, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CatalogPreview } from "@/components/previews/catalog-preview";
import type { RegistryItem } from "@/lib/registry-schema";

export function ComponentBrowser({ items }: { items: RegistryItem[] }) {
  const searchParams = useSearchParams();
  const requestedCategory = searchParams.get("category");
  const categories = ["All", ...new Set(items.map((item) => item.category))];
  const [query, setQuery] = useState("");
  const category = categories.find((name) => name === requestedCategory) ?? "All";
  function setCategory(name: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (name === "All") params.delete("category");
    else params.set("category", name);
    window.history.pushState(null, "", `${window.location.pathname}${params.size ? `?${params}` : ""}`);
  }
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleSearchShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.current?.focus();
      }
    }

    window.addEventListener("keydown", handleSearchShortcut);
    return () => window.removeEventListener("keydown", handleSearchShortcut);
  }, []);

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory = category === "All" || item.category === category;
      const searchableText = `${item.name} ${item.description} ${item.category} ${item.tags.join(" ")}`.toLowerCase();
      return matchesCategory && searchableText.includes(normalizedQuery);
    });
  }, [category, items, query]);

  return (
    <div className="browser">
      <div className="browser-toolbar">
        <label className="search-field">
          <Search aria-hidden="true" size={16} />
          <input
            aria-label="Search components"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search components..."
            ref={searchInput}
            type="search"
            value={query}
          />
          <span aria-hidden="true" className="search-hint">Ctrl / ⌘ K</span>
        </label>
        <div aria-label="Filter by category" className="category-filters" role="group">
          {categories.map((name) => (
            <button
              aria-pressed={category === name}
              className={`filter-chip ${category === name ? "filter-chip-active" : ""}`}
              key={name}
              onClick={() => setCategory(name)}
              type="button"
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="results-count">
        {filteredItems.length} {filteredItems.length === 1 ? "component" : "components"}
      </p>

      {filteredItems.length ? (
        <div className="component-grid">
          {filteredItems.map((item, index) => (
            <article className="component-card" key={item.id} style={{ animationDelay: `${index * 70}ms` }}>
              <div className="component-card-preview">
                <CatalogPreview item={item} />
              </div>
              <div className="component-card-info">
                <div className="component-card-heading">
                  <div>
                    <span className="component-category">{item.category}</span>
                    <h2>{item.name}</h2>
                  </div>
                  <Link
                    aria-label={`Open ${item.name}`}
                    className="card-arrow"
                    href={item.documentation.route}
                  >
                    <ArrowUpRight aria-hidden="true" size={16} />
                  </Link>
                </div>
                <p>{item.description}</p>
                <div className="card-install-row">
                  <Link href={`${item.documentation.route}#installation`}>View source and installation</Link>
                  <Sparkles aria-hidden="true" size={14} />
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-state-icon"><Search aria-hidden="true" size={19} /></span>
          <h2>No components found</h2>
          <p>Try a different search or clear the category filter.</p>
          <button
            className="text-button"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
            type="button"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
