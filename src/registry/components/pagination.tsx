"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface PaginationProps {
  totalPages: number;
  page?: number;
  defaultPage?: number;
  siblingCount?: number;
  showFirstLast?: boolean;
  ariaLabel?: string;
  className?: string;
  onPageChange?: (page: number) => void;
}

type PageItem = number | "ellipsis-start" | "ellipsis-end";

function getPageItems(page: number, totalPages: number, siblingCount: number): PageItem[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
  const siblings = Math.max(0, Math.floor(siblingCount));
  const start = Math.max(2, page - siblings);
  const end = Math.min(totalPages - 1, page + siblings);
  if (start <= 3) {
    return [1, 2, 3, 4, 5, "ellipsis-end", totalPages];
  }
  if (end >= totalPages - 2) {
    return [1, "ellipsis-start", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "ellipsis-start", ...Array.from({ length: end - start + 1 }, (_, index) => start + index), "ellipsis-end", totalPages];
}

export function Pagination({
  totalPages,
  page,
  defaultPage = 1,
  siblingCount = 1,
  showFirstLast = true,
  ariaLabel = "Pagination",
  className = "",
  onPageChange,
}: PaginationProps) {
  const reducedMotion = useReducedMotion();
  const [internalPage, setInternalPage] = useState(defaultPage);
  const count = Number.isFinite(totalPages) ? Math.max(1, Math.floor(totalPages)) : 1;
  const currentPage = Math.max(1, Math.min(count, page ?? internalPage));
  const pageItems = getPageItems(currentPage, count, siblingCount);

  function changePage(nextPage: number) {
    const next = Math.max(1, Math.min(count, nextPage));
    if (next === currentPage) return;
    if (page === undefined) setInternalPage(next);
    onPageChange?.(next);
  }

  function pageButton(targetPage: number, label?: string) {
    const active = targetPage === currentPage;
    return (
      <button
        aria-current={active ? "page" : undefined}
        aria-label={label ?? `Page ${targetPage}`}
        className={`relative flex size-9 items-center justify-center rounded-lg text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 ${active ? "font-semibold text-slate-950" : "text-white/65 hover:bg-white/[0.07] hover:text-white"}`}
        key={targetPage}
        onClick={() => changePage(targetPage)}
        type="button"
      >
        {active && (
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-lg bg-blue-400"
            layoutId={`pagination-active-${ariaLabel}`}
            transition={{ duration: reducedMotion ? 0 : 0.18 }}
          />
        )}
        <span className="relative z-10">{targetPage}</span>
      </button>
    );
  }

  return (
    <nav aria-label={ariaLabel} className={`flex flex-wrap items-center justify-center gap-1 ${className}`}>
      {showFirstLast && (
        <button
          aria-label="First page"
          className="flex size-9 items-center justify-center rounded-lg text-white/55 hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-30"
          disabled={currentPage === 1}
          onClick={() => changePage(1)}
          type="button"
        >
          <span aria-hidden="true">«</span>
        </button>
      )}
      <button
        aria-label="Previous page"
        className="flex size-9 items-center justify-center rounded-lg text-white/55 hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-30"
        disabled={currentPage === 1}
        onClick={() => changePage(currentPage - 1)}
        type="button"
      >
        <span aria-hidden="true">‹</span>
      </button>
      {pageItems.map((item) => typeof item === "number"
        ? pageButton(item)
        : <span aria-hidden="true" className="flex size-9 items-center justify-center text-sm text-white/35" key={item}>…</span>)}
      <button
        aria-label="Next page"
        className="flex size-9 items-center justify-center rounded-lg text-white/55 hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-30"
        disabled={currentPage === count}
        onClick={() => changePage(currentPage + 1)}
        type="button"
      >
        <span aria-hidden="true">›</span>
      </button>
      {showFirstLast && (
        <button
          aria-label="Last page"
          className="flex size-9 items-center justify-center rounded-lg text-white/55 hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-30"
          disabled={currentPage === count}
          onClick={() => changePage(count)}
          type="button"
        >
          <span aria-hidden="true">»</span>
        </button>
      )}
    </nav>
  );
}
