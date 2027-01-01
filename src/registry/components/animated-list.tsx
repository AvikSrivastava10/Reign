"use client";
import "./animated-list.css";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";

export interface AnimatedListItem {
  id: string;
  label: string;
  content?: ReactNode;
}

export interface AnimatedListProps extends Omit<ComponentProps<typeof motion.ul>, "children"> {
  items: readonly AnimatedListItem[];
  direction?: "vertical" | "horizontal";
  duration?: number;
  stagger?: number;
  gap?: number;
  ariaLabel?: string;
}

export function AnimatedList({
  items,
  direction = "vertical",
  duration = 0.32,
  stagger = 0.06,
  gap = 12,
  ariaLabel = "Animated items",
  className,
  ...props
}: AnimatedListProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const horizontal = direction === "horizontal";

  return (
    <motion.ul
      aria-label={ariaLabel}
      className={`reign-index-strips flex w-full ${horizontal ? "flex-row flex-wrap" : "flex-col"} ${className ?? ""}`}
      layout
      role="list"
      style={{ gap }}
      {...props}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((item, index) => (
          <motion.li
            key={item.id}
            className="min-w-0 rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-slate-200 shadow-sm"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
            layout
            transition={{
              duration: prefersReducedMotion ? 0 : Math.max(0, duration),
              delay: prefersReducedMotion ? 0 : Math.max(0, stagger) * index,
            }}
          >
            <span className="reign-index-strip-number" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>
            {item.content !== undefined && item.content !== null ? <details open className="reign-index-strip-details"><summary>{item.label}</summary><div>{item.content}</div></details> : <span>{item.label}</span>}
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  );
}
