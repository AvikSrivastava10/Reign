"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

export type AnimatedToastVariant = "success" | "info" | "warning" | "error";
export type AnimatedToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export interface AnimatedToastProps extends Omit<ComponentProps<"div">, "children" | "role"> {
  message: ReactNode;
  variant?: AnimatedToastVariant;
  duration?: number;
  position?: AnimatedToastPosition;
  onDismiss?: () => void;
}

const positionClasses: Record<AnimatedToastPosition, string> = {
  "top-left": "left-4 top-4",
  "top-center": "left-1/2 top-4 -translate-x-1/2",
  "top-right": "right-4 top-4",
  "bottom-left": "bottom-4 left-4",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
  "bottom-right": "bottom-4 right-4",
};

const variantClasses: Record<AnimatedToastVariant, string> = {
  success: "border-lime-300/30 bg-lime-300/10 text-lime-50",
  info: "border-sky-300/30 bg-sky-300/10 text-sky-50",
  warning: "border-amber-300/30 bg-amber-300/10 text-amber-50",
  error: "border-rose-300/30 bg-rose-300/10 text-rose-50",
};

export function AnimatedToast({
  className = "",
  duration = 5000,
  message,
  onDismiss,
  position = "bottom-right",
  variant = "info",
  ...props
}: AnimatedToastProps) {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const dismissed = useRef(false);
  const timeoutRef = useRef<number | null>(null);
  const durationMs = Number.isFinite(duration) ? Math.max(0, duration) : 5000;

  const dismiss = useCallback(() => {
    if (dismissed.current) return;
    dismissed.current = true;
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setVisible(false);
    onDismiss?.();
  }, [onDismiss]);

  useEffect(() => {
    if (durationMs === 0) return;
    timeoutRef.current = window.setTimeout(dismiss, durationMs);
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [dismiss, durationMs]);

  const isUrgent = variant === "warning" || variant === "error";

  return (
    <div
      {...props}
      className={`pointer-events-none fixed z-[100] max-w-[calc(100vw-2rem)] ${positionClasses[position]} ${className}`}
    >
      <AnimatePresence>
        {visible && (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            aria-atomic="true"
            aria-live={isUrgent ? "assertive" : "polite"}
            className={`pointer-events-auto flex w-80 max-w-full items-start gap-4 rounded-xl border p-4 shadow-xl shadow-black/30 backdrop-blur-xl ${variantClasses[variant]}`}
            exit={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
            initial={{ opacity: 0, y: 8 }}
            role={isUrgent ? "alert" : "status"}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
          >
            <div className="min-w-0 flex-1 text-sm leading-relaxed">{message}</div>
            <button
              aria-label="Dismiss notification"
              className="shrink-0 rounded-md px-1 text-lg leading-none text-current/70 hover:text-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              onClick={dismiss}
              type="button"
            >
              <span aria-hidden="true">×</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
