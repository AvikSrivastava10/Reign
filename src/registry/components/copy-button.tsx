"use client";
import "./copy-button.css";

import { AnimatePresence, motion } from "motion/react";
import type { ComponentProps, MouseEvent } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type CopyState = "idle" | "success" | "error";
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

export interface CopyButtonProps extends Omit<ComponentProps<"button">, "children"> {
  text: string;
  successDuration?: number;
  label?: string;
  successLabel?: string;
  errorLabel?: string;
  onCopy?: () => void;
  onCopyError?: (error: unknown) => void;
}

export function CopyButton({
  text,
  successDuration = 1400,
  label = "Copy",
  successLabel = "Copied",
  errorLabel = "Copy failed",
  onCopy,
  onCopyError,
  onClick,
  className = "",
  disabled,
  ...buttonProps
}: CopyButtonProps) {
  const reduceMotion = useReducedMotionPreference();
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(false);
  const duration = Number.isFinite(successDuration)
    ? Math.min(10_000, Math.max(250, successDuration))
    : 1400;

  function clearTimer() {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimer();
    };
  }, []);

  async function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;

    clearTimer();
    let copyError: unknown;
    let succeeded = false;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard access is unavailable.");
      await navigator.clipboard.writeText(text);
      succeeded = true;
    } catch (error) {
      copyError = error;
    }

    if (!mounted.current) return;
    setCopyState(succeeded ? "success" : "error");
    timer.current = setTimeout(() => {
      setCopyState("idle");
      timer.current = null;
    }, succeeded ? duration : Math.min(2500, duration));

    if (succeeded) onCopy?.();
    else onCopyError?.(copyError);
  }

  const displayedLabel = copyState === "success"
    ? successLabel
    : copyState === "error"
      ? errorLabel
      : label;

  return (
    <span className="reign-copy-receipt" data-state={copyState}>
      <button
        {...buttonProps}
        className={`inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 bg-white/[0.05] px-3.5 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue-300 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none ${className}`}
        disabled={disabled}
        onClick={handleClick}
        type={buttonProps.type ?? "button"}
      >
        <AnimatePresence initial={false} mode="wait">
          <motion.span
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2"
            exit={{ opacity: 0, y: reduceMotion ? 0 : -3 }}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 3 }}
            key={copyState}
            transition={{ duration: reduceMotion ? 0 : 0.12 }}
          >
            <CopyStateIcon state={copyState} />
            {displayedLabel}
          </motion.span>
        </AnimatePresence>
      </button>
      {copyState !== "idle" && <span className="reign-copy-tear" aria-hidden="true">{copyState === "success" ? `${text.length} characters copied` : "Clipboard unavailable. Try again."}</span>}
      <span aria-live="polite" className="sr-only" role="status">{displayedLabel}</span>
    </span>
  );
}

function CopyStateIcon({ state }: { state: CopyState }) {
  if (state === "success") {
    return (
      <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16">
        <path d="m3.5 8.2 2.8 2.8 6.2-6.2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
      </svg>
    );
  }
  if (state === "error") {
    return (
      <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16">
        <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16">
      <rect height="9.5" rx="1.5" stroke="currentColor" strokeWidth="1.3" width="9.5" x="4.7" y="4.8" />
      <path d="M10.7 2.7H3.5c-.8 0-1.4.6-1.4 1.4v7.2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.3" />
    </svg>
  );
}
