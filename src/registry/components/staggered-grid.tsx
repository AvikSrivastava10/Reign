"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";

export interface StaggeredGridItem {
  id: string;
  label: string;
  content?: ReactNode;
}

export interface StaggeredGridProps extends Omit<ComponentProps<typeof motion.div>, "children"> {
  items: readonly StaggeredGridItem[];
  minItemWidth?: number;
  gap?: number;
  duration?: number;
  stagger?: number;
  ariaLabel?: string;
}

export function StaggeredGrid({
  items,
  minItemWidth = 220,
  gap = 16,
  duration = 0.32,
  stagger = 0.06,
  ariaLabel = "Animated grid",
  className,
  ...props
}: StaggeredGridProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const minWidth = Math.max(1, Number.isFinite(minItemWidth) ? minItemWidth : 220);

  return (
    <motion.div
      aria-label={ariaLabel}
      className={`grid w-full ${className ?? ""}`}
      layout
      role="list"
      style={{
        gap,
        gridTemplateColumns: `repeat(auto-fit, minmax(min(${minWidth}px, 100%), 1fr))`,
      }}
      {...props}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((item, index) => (
          <motion.div
            key={item.id}
            aria-label={item.label}
            className="flex min-h-28 min-w-0 items-end rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900 to-slate-950 p-4 text-sm font-medium text-slate-200 shadow-sm"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
            layout
            role="listitem"
            transition={{
              duration: prefersReducedMotion ? 0 : Math.max(0, duration),
              delay: prefersReducedMotion ? 0 : Math.max(0, stagger) * index,
            }}
          >
            {item.content ?? item.label}
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
