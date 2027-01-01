"use client";
import "./animated-timeline.css";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";

export interface AnimatedTimelineItem {
  id: string;
  title: string;
  description?: string;
  date?: string;
  status?: "completed" | "current" | "upcoming";
  icon?: ReactNode;
}

export interface AnimatedTimelineProps extends Omit<ComponentProps<"ol">, "children"> {
  items?: readonly AnimatedTimelineItem[];
  orientation?: "vertical" | "horizontal";
  duration?: number;
  stagger?: number;
  ariaLabel?: string;
}

const defaultItems: readonly AnimatedTimelineItem[] = [
  { id: "design", title: "Design approved", description: "The visual direction is ready.", date: "May 12", status: "completed" },
  { id: "build", title: "Development", description: "Core interactions are in progress.", date: "May 18", status: "current" },
  { id: "launch", title: "Launch", description: "Ship the finished experience.", date: "May 26", status: "upcoming" },
];

const statusStyles = {
  completed: "border-emerald-300 bg-emerald-300 text-slate-950",
  current: "border-[#60a5fa] bg-slate-950 text-[#60a5fa] ring-4 ring-[#60a5fa]/15",
  upcoming: "border-white/20 bg-slate-950 text-slate-500",
} as const;

export function AnimatedTimeline({
  items = defaultItems,
  orientation = "vertical",
  duration = 0.45,
  stagger = 0.1,
  ariaLabel = "Project timeline",
  className,
  ...props
}: AnimatedTimelineProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const isHorizontal = orientation === "horizontal";
  return (
    <ol
      aria-label={ariaLabel}
      className={`reign-route-ledger relative before:pointer-events-none before:absolute before:bg-white/15 ${
        isHorizontal
          ? "flex min-w-max gap-6 overflow-visible px-1 pb-2 pt-1 before:left-3 before:right-3 before:top-[11px] before:h-px"
          : "flex flex-col gap-6 before:bottom-3 before:left-[11px] before:top-3 before:w-px"
      } ${className ?? ""}`}
      {...props}
    >
      {items.map((item, index) => {
        const status = item.status ?? "upcoming";
        const marker = (
          <span
            aria-hidden="true"
            className={`relative z-10 inline-flex size-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold ${statusStyles[status]}`}
          >
            {item.icon ?? index + 1}
          </span>
        );

        return (
          <motion.li
            key={item.id}
            data-milestone={status}
            className={
              isHorizontal
                ? "flex w-52 flex-col items-start gap-3"
                : "grid grid-cols-[24px_minmax(0,1fr)] gap-4"
            }
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: prefersReducedMotion ? 0 : Math.max(0, duration),
              delay: prefersReducedMotion ? 0 : Math.max(0, stagger) * index,
            }}
          >
            {marker}
            <div className={isHorizontal ? "min-w-0" : "min-w-0 pb-1"}>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className="text-sm font-semibold text-slate-100">{item.title}</h3>
                <span className="text-[10px] uppercase tracking-[0.12em] text-slate-500">
                  {status}
                </span>
              </div>
              {item.description && <details open className="reign-route-note"><summary>Milestone details</summary><p>{item.description}</p></details>}
              {item.date && (
                <time className="mt-2 block text-[11px] text-slate-500">{item.date}</time>
              )}
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
