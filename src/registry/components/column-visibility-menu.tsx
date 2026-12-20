"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

export interface ColumnVisibilityOption {
  id: string;
  label: string;
}

export interface ColumnVisibilityMenuProps {
  columns: readonly ColumnVisibilityOption[];
  visibleColumns?: readonly string[];
  defaultVisibleColumns?: readonly string[];
  ariaLabel?: string;
  className?: string;
  onVisibleColumnsChange?: (visibleColumns: string[]) => void;
}

export function ColumnVisibilityMenu({
  columns,
  visibleColumns: controlledVisibleColumns,
  defaultVisibleColumns,
  ariaLabel = "Column visibility",
  className = "",
  onVisibleColumnsChange,
}: ColumnVisibilityMenuProps) {
  const reducedMotion = useReducedMotion();
  const generatedId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [internalVisibleColumns, setInternalVisibleColumns] = useState<string[]>(
    () => [...(defaultVisibleColumns ?? columns.map((column) => column.id))],
  );
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (!open) return;
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [open]);
  const visible = controlledVisibleColumns ?? internalVisibleColumns;
  const visibleSet = new Set(visible);
  const filteredColumns = columns.filter((column) =>
    column.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );

  function updateVisible(next: string[]) {
    if (controlledVisibleColumns === undefined) setInternalVisibleColumns(next);
    onVisibleColumnsChange?.(next);
  }

  function toggleColumn(id: string) {
    updateVisible(visibleSet.has(id)
      ? visible.filter((columnId) => columnId !== id)
      : [...visible, id]);
  }

  function closeMenu() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div ref={rootRef} className={`relative inline-flex ${className}`}>
      <button
        aria-controls={open ? `${generatedId}-panel` : undefined}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.035] px-3 text-sm text-white/75 transition hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
        onClick={() => setOpen((current) => !current)}
        ref={triggerRef}
        type="button"
      >
        Columns <span className="text-xs text-white/45">{visible.length}/{columns.length}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="absolute right-0 top-full z-30 mt-2 w-64 rounded-xl border border-white/10 bg-slate-950 p-3 shadow-2xl"
            exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
            id={`${generatedId}-panel`}
            initial={reducedMotion ? false : { opacity: 0, y: -4 }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeMenu();
              }
            }}
            role="dialog"
            aria-label={ariaLabel}
            transition={{ duration: reducedMotion ? 0 : 0.16 }}
          >
            <label className="mb-3 block">
              <span className="sr-only">Search columns</span>
              <input
                autoFocus
                className="w-full rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-2 text-sm text-white outline-none placeholder:text-white/40 focus:border-blue-400/60"
                onChange={(event) => setQuery(event.currentTarget.value)}
                placeholder="Search columns"
                value={query}
              />
            </label>
            <div className="mb-2 flex gap-2 border-b border-white/10 pb-2">
              <button
                className="text-xs text-blue-300 hover:text-blue-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                onClick={() => updateVisible(columns.map((column) => column.id))}
                type="button"
              >
                Show all
              </button>
              <button
                className="text-xs text-white/60 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                onClick={() => updateVisible([])}
                type="button"
              >
                Hide all
              </button>
            </div>
            <div className="max-h-56 space-y-1 overflow-y-auto">
              {filteredColumns.map((column) => (
                <label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-white/80 hover:bg-white/[0.05]" key={column.id}>
                  <input
                    checked={visibleSet.has(column.id)}
                    onChange={() => toggleColumn(column.id)}
                    type="checkbox"
                  />
                  {column.label}
                </label>
              ))}
              {filteredColumns.length === 0 && (
                <p className="m-0 px-2 py-2 text-xs text-white/45">No columns match.</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
