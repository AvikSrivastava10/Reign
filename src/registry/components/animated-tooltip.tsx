"use client";
import "./animated-tooltip.css";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { createPortal } from "react-dom";
import type { ComponentProps, FocusEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

export type AnimatedTooltipSide = "top" | "right" | "bottom" | "left";

export interface AnimatedTooltipProps extends Omit<
  ComponentProps<"button">,
  "children" | "content" | "aria-describedby"
> {
  children: ReactNode;
  content: ReactNode;
  side?: AnimatedTooltipSide;
  delay?: number;
  duration?: number;
}

interface TooltipPosition {
  left: number;
  top: number;
  side: AnimatedTooltipSide;
}

const oppositeSide: Record<AnimatedTooltipSide, AnimatedTooltipSide> = {
  top: "bottom",
  right: "left",
  bottom: "top",
  left: "right",
};

function getTooltipPosition(
  trigger: DOMRect,
  tooltip: DOMRect,
  preferredSide: AnimatedTooltipSide,
): TooltipPosition {
  const gap = 10;
  const margin = 8;
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = document.documentElement.clientHeight;
  const fits = (side: AnimatedTooltipSide) => {
    if (side === "top") return trigger.top >= tooltip.height + gap + margin;
    if (side === "bottom") return viewportHeight - trigger.bottom >= tooltip.height + gap + margin;
    if (side === "left") return trigger.left >= tooltip.width + gap + margin;
    return viewportWidth - trigger.right >= tooltip.width + gap + margin;
  };
  const side = fits(preferredSide) ? preferredSide : fits(oppositeSide[preferredSide]) ? oppositeSide[preferredSide] : preferredSide;
  let left = trigger.left + (trigger.width - tooltip.width) / 2;
  let top = trigger.top + (trigger.height - tooltip.height) / 2;

  if (side === "top") top = trigger.top - tooltip.height - gap;
  if (side === "bottom") top = trigger.bottom + gap;
  if (side === "left") left = trigger.left - tooltip.width - gap;
  if (side === "right") left = trigger.right + gap;

  return {
    left: Math.max(margin, Math.min(left, viewportWidth - tooltip.width - margin)),
    top: Math.max(margin, Math.min(top, viewportHeight - tooltip.height - margin)),
    side,
  };
}

export function AnimatedTooltip({
  children,
  className = "",
  content,
  delay = 300,
  duration = 140,
  onKeyDown,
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
  const trigger = useRef<HTMLButtonElement>(null);
  const tooltip = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerInside = useRef(false);
  const focusInside = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<TooltipPosition | null>(null);
  const delayMs = Number.isFinite(delay) ? Math.min(2000, Math.max(0, delay)) : 300;
  const durationMs = Number.isFinite(duration) ? Math.min(1000, Math.max(0, duration)) : 140;

  function clearTimer() {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }

  useEffect(() => () => clearTimer(), []);

  useLayoutEffect(() => {
    if (!isOpen || !trigger.current || !tooltip.current) return;

    function updatePosition() {
      if (!trigger.current || !tooltip.current) return;
      setPosition(getTooltipPosition(
        trigger.current.getBoundingClientRect(),
        tooltip.current.getBoundingClientRect(),
        side,
      ));
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [content, isOpen, side]);

  function handlePointerEnter(event: PointerEvent<HTMLButtonElement>) {
    onPointerEnter?.(event);
    if (event.pointerType === "touch") return;
    pointerInside.current = true;
    clearTimer();
    timer.current = setTimeout(() => {
      setIsOpen(true);
    }, delayMs);
  }

  function handlePointerLeave(event: PointerEvent<HTMLButtonElement>) {
    onPointerLeave?.(event);
    if (event.pointerType === "touch") return;
    pointerInside.current = false;
    clearTimer();
    if (!focusInside.current) {
      setIsOpen(false);
      setPosition(null);
    }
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
      setPosition(null);
    }
  }

  const tooltipElement = (
    <AnimatePresence>
      {isOpen && (
        <motion.span
          animate={{ opacity: position ? 1 : 0, scale: 1 }}
          className="reign-note pointer-events-none fixed z-[140] w-max max-w-[min(18rem,calc(100vw-1rem))] rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-xs leading-relaxed text-white shadow-xl shadow-black/30"
          data-side={position?.side ?? side}
          exit={{ opacity: 0, scale: 0.96 }}
          id={tooltipId}
          initial={{ opacity: 0, scale: 0.96 }}
          ref={tooltip}
          role="tooltip"
          style={{
            left: position?.left ?? 0,
            top: position?.top ?? 0,
            visibility: position ? "visible" : "hidden",
          }}
          transition={{ duration: reduceMotion ? 0 : durationMs / 1000, ease: "easeOut" }}
        >
          <span className="reign-note-pin" aria-hidden="true">↳</span><span>{content}</span>
        </motion.span>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <button
        {...buttonProps}
        aria-describedby={isOpen ? tooltipId : undefined}
        className={`inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3b82f6] motion-reduce:transition-none ${className}`}
        onBlur={handleBlur}
        onFocus={handleFocus}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "Escape" && !event.defaultPrevented) {
            clearTimer();
            setIsOpen(false);
            setPosition(null);
          }
        }}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        ref={trigger}
        type={type}
      >
        {children}
      </button>
      {typeof document !== "undefined" && createPortal(tooltipElement, document.body)}
    </>
  );
}
