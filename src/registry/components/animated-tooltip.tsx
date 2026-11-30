"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ComponentProps, FocusEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";

export type AnimatedTooltipSide = "top" | "right" | "bottom" | "left";

export interface AnimatedTooltipProps extends Omit<
  ComponentProps<"button">,
  "children" | "content" | "aria-describedby"
> {
  children: ReactNode;
  content: ReactNode;
  side?: AnimatedTooltipSide;
  delay?: number;
}

const sideClasses: Record<AnimatedTooltipSide, string> = {
  top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
  right: "left-full top-1/2 ml-2 -translate-y-1/2",
  bottom: "left-1/2 top-full mt-2 -translate-x-1/2",
  left: "right-full top-1/2 mr-2 -translate-y-1/2",
};

export function AnimatedTooltip({
  children,
  className = "",
  content,
  delay = 300,
  onBlur,
  onFocus,
  onPointerEnter,
  onPointerLeave,
  side = "top",
  type = "button",
  ...buttonProps
}: AnimatedTooltipProps) {
  const reduceMotion = useReducedMotion();
  const tooltipId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerInside = useRef(false);
  const focusInside = useRef(false);
  const delayMs = Number.isFinite(delay) ? Math.min(2000, Math.max(0, delay)) : 300;

  function clearTimer() {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);

  function handlePointerEnter(event: PointerEvent<HTMLButtonElement>) {
    onPointerEnter?.(event);
    if (event.pointerType === "touch") return;
    pointerInside.current = true;
    clearTimer();
    timer.current = setTimeout(() => setIsOpen(true), delayMs);
  }

  function handlePointerLeave(event: PointerEvent<HTMLButtonElement>) {
    onPointerLeave?.(event);
    if (event.pointerType === "touch") return;
    pointerInside.current = false;
    clearTimer();
    if (!focusInside.current) setIsOpen(false);
  }

  function handleFocus(event: FocusEvent<HTMLButtonElement>) {
    onFocus?.(event);
    focusInside.current = true;
    clearTimer();
    setIsOpen(true);
  }

  function handleBlur(event: FocusEvent<HTMLButtonElement>) {
    onBlur?.(event);
    focusInside.current = false;
    if (!pointerInside.current) {
      clearTimer();
      setIsOpen(false);
    }
  }

  return (
    <span className="relative inline-flex">
      <button
        {...buttonProps}
        aria-describedby={isOpen ? tooltipId : undefined}
        className={`inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b5f36d] motion-reduce:transition-none ${className}`}
        onBlur={handleBlur}
        onFocus={handleFocus}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        type={type}
      >
        {children}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.span
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={`pointer-events-none absolute z-30 w-max max-w-56 rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-xs leading-relaxed text-white shadow-xl shadow-black/30 ${sideClasses[side]}`}
            exit={{ opacity: 0, scale: 0.96, y: reduceMotion ? 0 : 2 }}
            id={tooltipId}
            initial={{ opacity: 0, scale: 0.96, y: 4 }}
            role="tooltip"
            transition={{ duration: reduceMotion ? 0 : 0.14, ease: "easeOut" }}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
