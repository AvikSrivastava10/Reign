"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";

export interface DataTableToolbarAction {
  id: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

export interface DataTableToolbarProps {
  query?: string;
  onQueryChange?: (query: string) => void;
  selectedCount?: number;
  onClearSelection?: () => void;
  actions?: readonly DataTableToolbarAction[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function DataTableToolbar({
  query: controlledQuery,
  onQueryChange,
  selectedCount = 0,
  onClearSelection,
  actions = [],
  placeholder = "Search rows...",
  ariaLabel = "Data table toolbar",
  className = "",
}: DataTableToolbarProps) {
  const reducedMotion = useReducedMotion();
  const inputId = useId();
  const [internalQuery, setInternalQuery] = useState("");
  const safeSelectedCount = Number.isFinite(selectedCount) ? Math.max(0, Math.floor(selectedCount)) : 0;
  const query = controlledQuery ?? internalQuery;

  return (
    <div
      aria-label={ariaLabel}
      className={`flex w-full flex-wrap items-center justify-between gap-3 ${className}`}
      role="group"
    >
      <label className="min-w-[12rem] flex-1">
        <span className="sr-only">Search table rows</span>
        <input
          className="w-full rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2 text-sm text-white outline-none placeholder:text-white/40 focus:border-blue-400/60"
          id={inputId}
          onChange={(event) => {
            const nextQuery = event.currentTarget.value;
            if (controlledQuery === undefined) setInternalQuery(nextQuery);
            onQueryChange?.(nextQuery);
          }}
          placeholder={placeholder}
          type="search"
          value={query}
        />
      </label>

      <AnimatePresence initial={false}>
        {safeSelectedCount > 0 && (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            aria-label="Selected row actions"
            className="flex flex-wrap items-center gap-2 rounded-lg border border-blue-400/20 bg-blue-400/[0.07] p-1.5"
            exit={reducedMotion ? undefined : { opacity: 0, y: 4 }}
            initial={reducedMotion ? false : { opacity: 0, y: 4 }}
            key="selected-actions"
            role="group"
            transition={{ duration: reducedMotion ? 0 : 0.16 }}
          >
            <span aria-live="polite" className="px-2 text-xs text-white/65">
              {safeSelectedCount} selected
            </span>
            {actions.map((action) => (
              <button
                className="min-h-8 rounded-md border border-white/10 px-2.5 text-xs text-white/80 transition hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
                disabled={action.disabled}
                key={action.id}
                onClick={action.onSelect}
                type="button"
              >
                {action.label}
              </button>
            ))}
            {onClearSelection && (
              <button
                className="min-h-8 rounded-md px-2.5 text-xs text-white/55 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                onClick={onClearSelection}
                type="button"
              >
                Clear
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
