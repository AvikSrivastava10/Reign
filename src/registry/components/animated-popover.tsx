"use client";
import "./animated-popover.css";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";

export type AnimatedPopoverSide = "top" | "right" | "bottom" | "left";
export type AnimatedPopoverAlign = "start" | "center" | "end";

export interface AnimatedPopoverProps extends Omit<ComponentProps<"div">, "children" | "content"> {
  trigger: ReactNode;
  content: ReactNode;
  side?: AnimatedPopoverSide;
  align?: AnimatedPopoverAlign;
  onOpenChange?: (open: boolean) => void;
}

const positionClasses: Record<AnimatedPopoverSide, Record<AnimatedPopoverAlign, string>> = {
  top: {
    start: "bottom-full left-0 mb-3",
    center: "bottom-full left-1/2 mb-3 -translate-x-1/2",
    end: "bottom-full right-0 mb-3",
  },
  right: {
    start: "left-full top-0 ml-3",
    center: "left-full top-1/2 ml-3 -translate-y-1/2",
    end: "bottom-0 left-full ml-3",
  },
  bottom: {
    start: "left-0 top-full mt-3",
    center: "left-1/2 top-full mt-3 -translate-x-1/2",
    end: "right-0 top-full mt-3",
  },
  left: {
    start: "right-full top-0 mr-3",
    center: "right-full top-1/2 mr-3 -translate-y-1/2",
    end: "bottom-0 right-full mr-3",
  },
};

export function AnimatedPopover({
  align = "start",
  className = "",
  content,
  onOpenChange,
  side = "bottom",
  trigger,
  ...wrapperProps
}: AnimatedPopoverProps) {
  const reduceMotion = useReducedMotion();
  const triggerId = useId();
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const triggerButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const updateOpen = useCallback((open: boolean) => {
    setIsOpen(open);
    onOpenChange?.(open);
  }, [onOpenChange]);

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsidePointerDown(event: globalThis.PointerEvent) {
      if (event.target instanceof Node && !wrapper.current?.contains(event.target)) {
        updateOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      updateOpen(false);
      triggerButton.current?.focus();
    }

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, updateOpen]);

  useEffect(() => {
    if (isOpen) panel.current?.focus();
  }, [isOpen]);

  return (
    <div
      {...wrapperProps}
      className={`reign-drawer-trigger relative inline-flex ${className}`}
      ref={wrapper}
    >
      <button
        aria-controls={isOpen ? panelId : undefined}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="inline-flex min-h-11 items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3b82f6] motion-reduce:transition-none"
        id={triggerId}
        onClick={() => updateOpen(!isOpen)}
        ref={triggerButton}
        type="button"
      >
        {trigger}
        <svg aria-hidden="true" className={`h-4 w-4 transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 16 16">
          <path d="m3.5 6 4.5 4 4.5-4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
        </svg>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            animate={{ opacity: 1, scale: 1, y: 0 }}
            aria-labelledby={triggerId}
            className={`reign-detail-drawer absolute z-30 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/10 bg-slate-950 p-5 text-left text-white shadow-2xl shadow-black/40 ${positionClasses[side][align]}`}
            exit={{ opacity: 0, scale: 0.97, y: reduceMotion ? 0 : -4 }}
            id={panelId}
            initial={{ opacity: 0, scale: 0.97, y: -6 }}
            ref={panel}
            role="dialog"
            tabIndex={-1}
            transition={{ duration: reduceMotion ? 0 : 0.16, ease: "easeOut" }}
          >
            <div className="reign-detail-drawer-cap"><span>Details</span><button type="button" aria-label="Close popover" onClick={()=>{updateOpen(false);triggerButton.current?.focus();}}>×</button></div>
            <div className="reign-detail-drawer-body">{content}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
