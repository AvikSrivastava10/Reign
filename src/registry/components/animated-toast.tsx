"use client";
import "./animated-toast.css";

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
  action?: ReactNode;
  attached?: boolean;
}

const positionClasses: Record<AnimatedToastPosition, string> = {
  "top-left": "left-4 top-4",
  "top-center": "left-1/2 top-4 -translate-x-1/2",
  "top-right": "right-4 top-4",
  "bottom-left": "bottom-4 left-4",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
  "bottom-right": "bottom-4 right-4",
};

export function AnimatedToast({
  className = "",
  duration,
  action,
  attached = false,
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
  const isUrgent = variant === "warning" || variant === "error";
  const durationMs = duration === undefined ? (isUrgent ? 0 : 5000) : Number.isFinite(duration) ? Math.max(0, duration) : 5000;
  const remaining = useRef(durationMs);
  const started = useRef(0);
  const paused = useRef(new Set<string>());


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

  const resume = useCallback((reason: string) => {
    paused.current.delete(reason);
    if (paused.current.size || dismissed.current || durationMs === 0 || timeoutRef.current !== null) return;
    started.current = Date.now();
    timeoutRef.current = window.setTimeout(dismiss, Math.max(0, remaining.current));
  }, [dismiss, durationMs]);
  function pause(reason: string) {
    paused.current.add(reason);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
      remaining.current = Math.max(0, remaining.current - (Date.now() - started.current));
    }
  }
  useEffect(() => {
    remaining.current = durationMs;
    resume("setup");
    return () => { if (timeoutRef.current !== null) { window.clearTimeout(timeoutRef.current); timeoutRef.current = null; } };
  }, [durationMs, resume]);

  return (
    <div
      {...props}
      className={`pointer-events-none z-[100] max-w-[calc(100vw-2rem)] ${attached ? "relative" : `fixed ${positionClasses[position]}`} ${className}`}
      onPointerEnter={event => { pause("pointer"); props.onPointerEnter?.(event); }}
      onPointerLeave={event => { resume("pointer"); props.onPointerLeave?.(event); }}
      onFocus={event => { pause("focus"); props.onFocus?.(event); }}
      onKeyDown={event => { props.onKeyDown?.(event); if (!event.defaultPrevented && event.key === "Escape") {event.stopPropagation();dismiss();} }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) resume("focus"); props.onBlur?.(event); }}
    >
      <AnimatePresence>
        {visible && (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            aria-atomic="true"
            aria-live={isUrgent ? "assertive" : "polite"}
            className="reign-ticket"
            data-variant={variant}
            exit={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            role={isUrgent ? "alert" : "status"}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
          >
            <div className="reign-ticket-stub" aria-hidden="true"><b>{variant === "success" ? "✓" : variant === "info" ? "i" : "!"}</b><span>{variant}</span></div>
            <div className="reign-ticket-body"><div>{message}</div>{action && <div className="reign-ticket-action">{action}</div>}<span className="reign-ticket-policy" aria-hidden="true">{durationMs === 0 ? "Dismiss when ready" : "Pauses while you interact"}</span></div>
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
