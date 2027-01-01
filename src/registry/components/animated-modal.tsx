"use client";
import "./animated-modal.css";

import { AnimatePresence, motion } from "motion/react";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useReducedMotionPreference() {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
}

export interface AnimatedModalProps {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  triggerLabel?: string;
  closeLabel?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

export function AnimatedModal({
  title,
  description,
  children,
  footer,
  triggerLabel = "Open dialog",
  closeLabel = "Close dialog",
  defaultOpen = false,
  open,
  onOpenChange,
}: AnimatedModalProps) {
  const reduceMotion = useReducedMotionPreference();
  const instanceId = useId();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const dialog = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  const controlled = open !== undefined;

  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  const setOpen = useCallback((nextOpen: boolean) => {
    if (!controlled) setUncontrolledOpen(nextOpen);
    onOpenChangeRef.current?.(nextOpen);
  }, [controlled]);

  useEffect(() => {
    if (!isOpen) return;
    previouslyFocused.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !dialog.current) return;

      const focusable = [...dialog.current.querySelectorAll<HTMLElement>(focusableSelector)]
        .filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.current.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.current.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.current.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown, true);
    const frame = window.requestAnimationFrame(() => {
      const firstFocusable = dialog.current?.querySelector<HTMLElement>(focusableSelector);
      (firstFocusable ?? dialog.current)?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown, true);
      document.body.style.overflow = previousOverflow;
      previouslyFocused.current?.focus();
    };
  }, [isOpen, setOpen]);

  const modal = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[150] grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
          transition={{ duration: reduceMotion ? 0 : 0.18 }}
        >
          <motion.div
            animate={{ opacity: 1, scale: 1, y: 0 }}
            aria-describedby={description ? `${instanceId}-description` : undefined}
            aria-labelledby={`${instanceId}-title`}
            aria-modal="true"
            className="reign-dialog"
            exit={{ opacity: 0, scale: 0.97, y: reduceMotion ? 0 : 8 }}
            id={`${instanceId}-dialog`}
            initial={{ opacity: 0, scale: 0.97, y: reduceMotion ? 0 : 8 }}
            ref={dialog}
            role="dialog"
            tabIndex={-1}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
          >
            <div className="reign-dialog-heading">
              <div>
                <h2 className="m-0 text-lg font-semibold tracking-tight" id={`${instanceId}-title`}>{title}</h2>
                {description && (
                  <p className="mb-0 mt-2 text-sm leading-relaxed text-white/55" id={`${instanceId}-description`}>
                    {description}
                  </p>
                )}
              </div>
              <button
                aria-label={closeLabel}
                className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-white/10 px-3 text-xs text-white/65 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
                onClick={() => setOpen(false)}
                type="button"
              >
                Close
              </button>
            </div>
            <div className="reign-dialog-content">{children}</div>
            {footer && <div className="reign-dialog-footer">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <button
        aria-controls={isOpen ? `${instanceId}-dialog` : undefined}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="reign-dialog-trigger"
        onClick={() => setOpen(true)}
        type="button"
      >
        {triggerLabel}
      </button>
      {typeof document !== "undefined" && createPortal(modal, document.body)}
    </>
  );
}
