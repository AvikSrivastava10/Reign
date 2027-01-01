"use client";
import "./virtualized-data-table.css";

import { useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

export interface VirtualizedDataTableColumn<T extends Record<string, unknown>> {
  key: Extract<keyof T, string>;
  header: string;
  sortable?: boolean;
  render?: (row: T) => ReactNode;
}

export interface VirtualizedDataTableProps<T extends Record<string, unknown>> {
  columns: readonly VirtualizedDataTableColumn<T>[];
  rows: readonly T[];
  ariaLabel?: string;
  className?: string;
  emptyMessage?: string;
  getRowId?: (row: T, index: number) => string;
  height?: number;
  loading?: boolean;
  overscan?: number;
  page?: number;
  pageSize?: number;
  rowHeight?: number;
  searchQuery?: string;
  onPageChange?: (page: number) => void;
  onSearchQueryChange?: (query: string) => void;
}

function compareValues(left: unknown, right: unknown): number {
  if (typeof left === "number" && typeof right === "number") return left - right;
  return String(left ?? "").localeCompare(String(right ?? ""), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

export function VirtualizedDataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  ariaLabel = "Virtualized data table",
  className = "",
  emptyMessage = "No matching rows.",
  getRowId = (row, index) =>
    typeof row.id === "string" && row.id.trim() ? row.id : String(index),
  height = 360,
  loading = false,
  overscan = 4,
  page: controlledPage,
  pageSize = 100,
  rowHeight = 42,
  searchQuery,
  onPageChange,
  onSearchQueryChange,
}: VirtualizedDataTableProps<T>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [internalQuery, setInternalQuery] = useState("");
  const [internalPage, setInternalPage] = useState(1);
  const [scrollTop, setScrollTop] = useState(0);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"ascending" | "descending">("ascending");
  const query = searchQuery ?? internalQuery;
  const safeRowHeight = Number.isFinite(rowHeight) ? Math.max(24, rowHeight) : 42;
  const safeHeight = Number.isFinite(height) ? Math.max(safeRowHeight, height) : 360;
  const safePageSize = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 100;
  const safeOverscan = Number.isFinite(overscan) ? Math.max(0, Math.floor(overscan)) : 4;
  const originalIndices = useMemo(() => new Map(rows.map((row, index) => [row, index])), [rows]);

  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return normalizedQuery
      ? rows.filter((row) => columns.some((column) =>
        String(row[column.key] ?? "").toLocaleLowerCase().includes(normalizedQuery),
      ))
      : [...rows];
  }, [columns, query, rows]);

  const sortedRows = useMemo(() => {
    if (!sortKey) return filteredRows;
    return [...filteredRows].sort((left, right) => {
      const compared = compareValues(left[sortKey], right[sortKey]);
      return sortDirection === "ascending" ? compared : -compared;
    });
  }, [filteredRows, sortDirection, sortKey]);

  const pageCount = Math.max(1, Math.ceil(sortedRows.length / safePageSize));
  const currentPage = Math.max(1, Math.min(controlledPage ?? internalPage, pageCount));
  const pageRows = sortedRows.slice((currentPage - 1) * safePageSize, currentPage * safePageSize);
  const visibleCount = Math.ceil(safeHeight / safeRowHeight) + safeOverscan * 2;
  const maxStartIndex = Math.max(0, pageRows.length - visibleCount);
  const startIndex = Math.min(
    maxStartIndex,
    Math.max(0, Math.floor(scrollTop / safeRowHeight) - safeOverscan),
  );
  const endIndex = Math.min(pageRows.length, startIndex + visibleCount);
  const visibleRows = pageRows.slice(startIndex, endIndex);
  const topSpacer = startIndex * safeRowHeight;
  const bottomSpacer = Math.max(0, (pageRows.length - endIndex) * safeRowHeight);

  function changePage(nextPage: number) {
    const next = Math.max(1, Math.min(pageCount, nextPage));
    if (controlledPage === undefined) setInternalPage(next);
    setScrollTop(0);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    onPageChange?.(next);
  }

  function changeQuery(next: string) {
    if (searchQuery === undefined) setInternalQuery(next);
    onSearchQueryChange?.(next);
    changePage(1);
  }

  function toggleSort(key: string) {
    if (sortKey === key) {
      setSortDirection((direction) => direction === "ascending" ? "descending" : "ascending");
    } else {
      setSortKey(key);
      setSortDirection("ascending");
    }
    changePage(1);
  }

  return (
    <div className={`reign-record-reel w-full space-y-3 ${className}`}>
      <label className="block">
        <span className="sr-only">Search {ariaLabel.toLocaleLowerCase()}</span>
        <input
          aria-label={`Search ${ariaLabel.toLocaleLowerCase()}`}
          className="w-full rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2 text-sm text-white outline-none placeholder:text-white/40 focus:border-blue-400/60"
          onChange={(event) => changeQuery(event.currentTarget.value)}
          placeholder="Search rows..."
          type="search"
          value={query}
        />
      </label>

      <div
        aria-label={`${ariaLabel} rows`}
        className="overflow-auto rounded-xl border border-white/10"
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        ref={scrollRef}
        style={{ height: safeHeight }}
      >
        <table
          aria-busy={loading || undefined}
          aria-label={ariaLabel}
          aria-rowcount={sortedRows.length + 1}
          className="w-full border-collapse text-left text-sm"
          style={{ tableLayout: "fixed" }}
        >
          <thead className="sticky top-0 z-10 bg-slate-950 text-xs uppercase tracking-wide text-white/55">
            <tr aria-rowindex={1}>
              {columns.map((column) => (
                <th
                  aria-sort={sortKey === column.key ? sortDirection : undefined}
                  className="px-4 py-3 font-medium"
                  key={column.key}
                  scope="col"
                >
                  {column.sortable === false ? column.header : (
                    <button
                      className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                      onClick={() => toggleSort(column.key)}
                      type="button"
                    >
                      {column.header}
                      <span aria-hidden="true" className="ml-1">{sortKey === column.key ? (sortDirection === "ascending" ? "↑" : "↓") : "↕"}</span>
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {topSpacer > 0 && (
              <tr aria-hidden="true">
                <td colSpan={columns.length} style={{ height: topSpacer, padding: 0 }} />
              </tr>
            )}
            {visibleRows.map((row, index) => {
              const rowIndex = (currentPage - 1) * safePageSize + startIndex + index;
              return (
                <tr
                  aria-rowindex={rowIndex + 2}
                  className="border-t border-white/10 text-white/80"
                  key={getRowId(row, originalIndices.get(row) ?? rowIndex)}
                  style={{ height: safeRowHeight }}
                >
                  {columns.map((column) => (
                    <td className="overflow-hidden px-4 py-2 text-ellipsis whitespace-nowrap" key={column.key}>
                      {column.render ? column.render(row) : String(row[column.key] ?? "—")}
                    </td>
                  ))}
                </tr>
              );
            })}
            {bottomSpacer > 0 && (
              <tr aria-hidden="true">
                <td colSpan={columns.length} style={{ height: bottomSpacer, padding: 0 }} />
              </tr>
            )}
          </tbody>
        </table>
        {!loading && pageRows.length === 0 && (
          <p className="p-5 text-center text-sm text-white/55">{emptyMessage}</p>
        )}
        {loading && <p className="p-5 text-center text-sm text-white/55" role="status">Loading rows…</p>}
      </div>

      {pageCount > 1 && (
        <nav aria-label={`${ariaLabel} pages`} className="flex items-center justify-between text-sm text-white/60">
          <span>
            {(currentPage - 1) * safePageSize + 1}–{Math.min(currentPage * safePageSize, sortedRows.length)} of {sortedRows.length}
          </span>
          <div className="flex gap-2">
            <button
              className="rounded-md border border-white/10 px-3 py-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-40"
              disabled={currentPage === 1}
              onClick={() => changePage(currentPage - 1)}
              type="button"
            >
              Previous
            </button>
            <button
              className="rounded-md border border-white/10 px-3 py-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-40"
              disabled={currentPage === pageCount}
              onClick={() => changePage(currentPage + 1)}
              type="button"
            >
              Next
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
