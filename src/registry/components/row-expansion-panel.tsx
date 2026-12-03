"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import type { ComponentProps, ReactNode } from "react";

export interface RowExpansionPanelProps extends Omit<ComponentProps<"section">, "title" | "children"> {
  title: string;
  children: ReactNode;
  expanded?: boolean;
  defaultExpanded?: boolean;
  expandLabel?: string;
  collapseLabel?: string;
  onExpandedChange?: (expanded: boolean) => void;
}

export function RowExpansionPanel({
  title,
  children,
  expanded,
  defaultExpanded = false,
  expandLabel = "Show details",
  collapseLabel = "Hide details",
  onExpandedChange,
  className = "",
  ...sectionProps
}: RowExpansionPanelProps) {
  const reducedMotion = useReducedMotion();
  const panelId = useId();
  const controlled = expanded !== undefined;
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const isExpanded = controlled ? expanded : internalExpanded;

  function toggle() {
    const next = !isExpanded;
    if (!controlled) setInternalExpanded(next);
    onExpandedChange?.(next);
  }

  return (
    <section
      {...sectionProps}
      className={`overflow-hidden rounded-xl border border-white/10 bg-white/[0.025] text-white ${className}`}
    >
      <h3 className="m-0">
        <button
          aria-controls={panelId}
          aria-expanded={isExpanded}
          className="flex min-h-14 w-full items-center justify-between gap-4 px-4 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-400"
          id={`${panelId}-trigger`}
          onClick={toggle}
          type="button"
        >
          <span className="font-medium">{title}</span>
          <span aria-hidden="true" className="text-xs text-white/55">
            {isExpanded ? collapseLabel : expandLabel}
          </span>
        </button>
      </h3>
      <motion.div
        animate={{ gridTemplateRows: isExpanded ? "1fr" : "0fr" }}
        aria-hidden={!isExpanded}
        aria-labelledby={`${panelId}-trigger`}
        className="grid"
        id={panelId}
        inert={!isExpanded}
        initial={false}
        role="region"
        transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeInOut" }}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-white/10 px-4 py-4 text-sm leading-relaxed text-white/70">
            {children}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
