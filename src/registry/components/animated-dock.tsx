"use client";
import "./animated-dock.css";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { useState } from "react";

export interface AnimatedDockItem {
  label: string;
  href: string;
  icon: ReactNode;
}

export interface AnimatedDockProps extends Omit<ComponentProps<"nav">, "children" | "onKeyDown"> {
  items: readonly AnimatedDockItem[];
  ariaLabel?: string;
  magnification?: number;
  showLabels?: boolean;
  onKeyDown?: ComponentProps<"nav">["onKeyDown"];
}

export function AnimatedDock({
  items,
  ariaLabel = "Quick navigation",
  className = "",
  magnification = 1.4,
  onKeyDown,
  showLabels = true,
  ...props
}: AnimatedDockProps) {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeScale = Number.isFinite(magnification) ? Math.max(1, Math.min(magnification, 1.8)) : 1.4;

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;

    const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>("[data-dock-item]"));
    if (links.length === 0) return;
    event.preventDefault();

    const currentIndex = links.findIndex((link) => link === event.currentTarget.ownerDocument.activeElement);
    const nextIndex = event.key === "Home"
      ? 0
      : event.key === "End"
        ? links.length - 1
        : currentIndex < 0
          ? event.key === "ArrowRight" ? 0 : links.length - 1
          : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + links.length) % links.length;
    links[nextIndex]?.focus();
  }

  return (
    <nav
      {...props}
      aria-label={ariaLabel}
      className={`reign-cartridge-dock w-fit max-w-full rounded-2xl border border-white/10 bg-slate-950/90 p-2 text-white shadow-xl shadow-black/25 backdrop-blur ${className}`}
      onKeyDown={handleKeyDown}
    >
      <ul
        className="flex max-w-full items-end gap-2 overflow-x-auto px-1 pb-1 pt-3"
        onPointerLeave={() => setActiveIndex(null)}
      >
        {items.map((item, index) => {
          const distance = activeIndex === null ? Infinity : Math.abs(activeIndex - index);
          const scale = reduceMotion || activeIndex === null
            ? 1
            : distance === 0
              ? activeScale
              : distance === 1
                ? 1 + (activeScale - 1) * 0.45
                : 1;

          return (
            <motion.li
              animate={{ scale }}
              className="shrink-0 origin-bottom"
              key={`${item.href}-${item.label}`}
              onPointerEnter={() => setActiveIndex(index)}
              style={{ transformOrigin: "center bottom" }}
              transition={{ type: "spring", stiffness: 420, damping: 28, duration: reduceMotion ? 0 : undefined }}
            >
              <a
                aria-label={item.label}
                className="flex min-w-14 flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs text-slate-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
                data-dock-item
                href={item.href}
                onBlur={() => setActiveIndex(null)}
                onFocus={() => setActiveIndex(index)}
              >
                <span
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-base font-semibold text-blue-200"
                >
                  {item.icon}
                </span>
                <span className={showLabels ? "whitespace-nowrap" : "sr-only"}>{item.label}</span>
              </a>
            </motion.li>
          );
        })}
      </ul>
      {activeIndex !== null && <div className="reign-dock-reader" aria-hidden="true"><span>{String(activeIndex+1).padStart(2,"0")}</span>{items[activeIndex]?.label}</div>}
    </nav>
  );
}
