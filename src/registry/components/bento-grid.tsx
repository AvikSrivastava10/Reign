"use client";

import { motion, useReducedMotion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";

export interface BentoGridItem {
  id: string;
  title: string;
  description?: string;
  image?: { src: string; alt: string };
  content?: ReactNode;
  href?: string;
  span?: "small" | "wide" | "tall" | "large";
}
export interface BentoGridProps { items: readonly BentoGridItem[]; gap?: number; className?: string; ariaLabel?: string }

/** Asymmetric editorial tiles; one column on small screens, six tracks on larger screens. */
export function BentoGrid({ items, gap = 16, className = "", ariaLabel = "Featured collection" }: BentoGridProps) {
  const reduced = useReducedMotion();
  const spacing = Number.isFinite(gap) ? Math.max(0, Math.min(48, gap)) : 16;
  return <section aria-label={ariaLabel} className={`grid w-full min-w-0 grid-cols-1 auto-rows-[180px] sm:grid-cols-6 ${className}`} style={{ gap: spacing }}>
    {items.map(item => {
      const columns = item.span === "wide" || item.span === "large" ? 4 : 2;
      const rows = item.span === "tall" || item.span === "large" ? 2 : 1;
      return <motion.article key={item.id} layout={!reduced} initial={false} className="group relative isolate min-w-0 overflow-hidden rounded-3xl border border-white/15 bg-slate-900 text-white sm:[grid-column:span_var(--bento-columns)]" style={{ "--bento-columns": columns, gridRow: `span ${rows}` } as CSSProperties}>
        {item.image && <>
          {/* eslint-disable-next-line @next/next/no-img-element -- Installable in any React project. */}
          <img src={item.image.src} alt={item.image.alt} loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/95 via-black/20 to-black/10" />
        </>}
        <div className="flex h-full flex-col justify-end p-5">
          {item.content && <div className="relative z-10 mb-auto min-w-0">{item.content}</div>}
          <h3 className="text-xl font-medium leading-tight">{item.href ? <a href={item.href} className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200">{item.title}<span aria-hidden="true" className="ml-2">↗</span></a> : item.title}</h3>
          {item.description && <p className="mt-2 max-w-sm text-xs leading-relaxed text-white/70">{item.description}</p>}
        </div>
      </motion.article>;
    })}
  </section>;
}
