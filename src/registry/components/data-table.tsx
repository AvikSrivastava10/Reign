"use client";
import "./data-table.css";

import { useMemo, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface DataTableColumn<T extends Record<string, unknown>> {
  key: string;
  header: string;
  sortable?: boolean;
  render?: (value: unknown, row: T) => ReactNode;
}

export interface DataTableProps<T extends Record<string, unknown>> {
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  ariaLabel?: string;
  className?: string;
  emptyMessage?: string;
  getRowId?: (row: T, index: number) => string;
  loading?: boolean;
  page?: number;
  pageSize?: number;
  searchable?: boolean;
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  onPageChange?: (page: number) => void;
  selectable?: boolean;
  selectedRowIds?: readonly string[];
  onSelectionChange?: (selectedIds: string[]) => void;
}

type SortDirection = "ascending" | "descending";

function compareValues(left: unknown, right: unknown): number {
  if (typeof left === "number" && typeof right === "number") return left - right;
  return String(left ?? "").localeCompare(String(right ?? ""), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  ariaLabel = "Data table",
  className = "",
  emptyMessage = "No results found.",
  getRowId = (row, index) =>
    typeof row.id === "string" && row.id.trim().length > 0 ? row.id : String(index),
  loading = false,
  page: controlledPage,
  pageSize = 8,
  searchable = true,
  searchQuery,
  onSearchQueryChange,
  onPageChange,
  selectable = false,
  selectedRowIds,
  onSelectionChange,
}: DataTableProps<T>) {
  const reducedMotion = useReducedMotion();
  const [compact, setCompact] = useState(false);
  const [internalQuery, setInternalQuery] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("ascending");
  const [internalPage, setInternalPage] = useState(1);
  const [internalSelection, setInternalSelection] = useState<string[]>([]);
  const query = searchQuery ?? internalQuery;
  const selection = selectedRowIds ?? internalSelection;
  const selectionSet = useMemo(() => new Set(selection), [selection]);
  const safePageSize = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 8;
  const originalIndices = useMemo(() => new Map(rows.map((row, index) => [row, index])), [rows]);

  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    if (!normalizedQuery) return [...rows];
    return rows.filter((row) => columns.some((column) =>
      String(row[column.key] ?? "").toLocaleLowerCase().includes(normalizedQuery),
    ));
  }, [columns, query, rows]);

  const sortedRows = useMemo(() => {
    if (!sortKey) return filteredRows;
    const column = columns.find((candidate) => candidate.key === sortKey);
    if (!column) return filteredRows;
    return [...filteredRows].sort((left, right) => {
      const compared = compareValues(left[sortKey], right[sortKey]);
      return sortDirection === "ascending" ? compared : -compared;
    });
  }, [columns, filteredRows, sortDirection, sortKey]);

  const pageCount = Math.max(1, Math.ceil(sortedRows.length / safePageSize));
  const currentPage = Math.max(1, Math.min(controlledPage ?? internalPage, pageCount));
  const visibleRows = sortedRows.slice((currentPage - 1) * safePageSize, currentPage * safePageSize);
  const visibleIds = visibleRows.map((row, index) =>
    getRowId(row, originalIndices.get(row) ?? index),
  );
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectionSet.has(id));

  function updateSelection(next: string[]) {
    if (selectedRowIds === undefined) setInternalSelection(next);
    onSelectionChange?.(next);
  }

  function changePage(nextPage: number) {
    const next = Math.max(1, Math.min(pageCount, nextPage));
    if (controlledPage === undefined) setInternalPage(next);
    onPageChange?.(next);
  }

  function toggleRow(id: string) {
    const next = new Set(selection);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    updateSelection([...next]);
  }

  function toggleVisibleRows() {
    const next = new Set(selection);
    if (allVisibleSelected) visibleIds.forEach((id) => next.delete(id));
    else visibleIds.forEach((id) => next.add(id));
    updateSelection([...next]);
  }

  function changeSort(key: string) {
    if (sortKey === key) {
      setSortDirection((direction) => direction === "ascending" ? "descending" : "ascending");
    } else {
      setSortKey(key);
      setSortDirection("ascending");
    }
    changePage(1);
  }

  return (
    <div className={`reign-record-cabinet w-full space-y-3 ${className}`} data-compact={compact}>
      <div className="reign-record-header"><span>{columns.length} columns / {rows.length} records</span><button type="button" aria-pressed={compact} onClick={()=>setCompact(!compact)}>Compact rows</button></div>
      {searchable && (
        <label className="block">
          <span className="sr-only">Search {ariaLabel.toLocaleLowerCase()}</span>
          <input
            className="w-full rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2 text-sm text-white outline-none placeholder:text-white/40 focus:border-blue-400/60"
            onChange={(event) => {
              const next = event.currentTarget.value;
              if (searchQuery === undefined) setInternalQuery(next);
              onSearchQueryChange?.(next);
              changePage(1);
            }}
            placeholder="Search rows..."
            type="search"
            value={query}
          />
        </label>
      )}

      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table aria-busy={loading || undefined} aria-label={ariaLabel} className="w-full min-w-[520px] border-collapse text-left text-sm">
          <thead className="bg-white/[0.035] text-xs uppercase tracking-wide text-white/55">
            <tr>
              {selectable && (
                <th className="w-10 px-3 py-3">
                  <input
                    aria-label="Select all rows on this page"
                    checked={allVisibleSelected}
                    onChange={toggleVisibleRows}
                    type="checkbox"
                  />
                </th>
              )}
              {columns.map((column) => (
                <th
                  aria-sort={sortKey === column.key ? sortDirection : undefined}
                  className="px-4 py-3 font-medium"
                  key={column.key}
                  scope="col"
                >
                  {column.sortable === false ? column.header : (
                    <button
                      className="inline-flex items-center gap-2 text-left hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                      onClick={() => changeSort(column.key)}
                      type="button"
                    >
                      {column.header}
                      <span aria-hidden="true">{sortKey === column.key ? (sortDirection === "ascending" ? "↑" : "↓") : "↕"}</span>
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.07]">
            {loading ? (
              <tr>
                <td className="px-4 py-8 text-center text-white/55" colSpan={columns.length + Number(selectable)}>
                  Loading rows...
                </td>
              </tr>
            ) : visibleRows.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-center text-white/55" colSpan={columns.length + Number(selectable)}>
                  {emptyMessage}
                </td>
              </tr>
            ) : visibleRows.map((row, index) => {
              const rowId = visibleIds[index];
              return (
                <motion.tr
                  animate={{ opacity: 1, y: 0 }}
                  className="text-white/80"
                  initial={reducedMotion ? false : { opacity: 0, y: 5 }}
                  key={rowId}
                  transition={{ duration: 0.18 }}
                >
                  {selectable && (
                    <td className="px-3 py-3">
                      <input
                        aria-label={`Select row ${rowId}`}
                        checked={selectionSet.has(rowId)}
                        onChange={() => toggleRow(rowId)}
                        type="checkbox"
                      />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td className="px-4 py-3" key={column.key}>
                      {column.render ? column.render(row[column.key], row) : String(row[column.key] ?? "—")}
                    </td>
                  ))}
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <nav aria-label={`${ariaLabel} pages`} className="flex items-center justify-between gap-3 text-xs text-white/55">
        <span aria-live="polite">
          {sortedRows.length === 0 ? "0 rows" : `${(currentPage - 1) * safePageSize + 1}–${Math.min(currentPage * safePageSize, sortedRows.length)} of ${sortedRows.length}`}
        </span>
        <div className="flex items-center gap-2">
          <button
            className="rounded-lg border border-white/10 px-3 py-1.5 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
            disabled={currentPage <= 1}
            onClick={() => changePage(currentPage - 1)}
            type="button"
          >
            Previous
          </button>
          <span aria-current="page" className="min-w-8 text-center text-white">{currentPage}</span>
          <button
            className="rounded-lg border border-white/10 px-3 py-1.5 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
            disabled={currentPage >= pageCount}
            onClick={() => changePage(currentPage + 1)}
            type="button"
          >
            Next
          </button>
        </div>
      </nav>
    </div>
  );
}
