"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { AnimatedInput } from "./animated-input";
import type { AnimatedInputProps } from "./animated-input";

export interface PasswordInputProps extends Omit<AnimatedInputProps, "type" | "trailingElement"> {
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
  showStrength?: boolean;
  strength?: number;
  strengthLabel?: string;
}

export function PasswordInput({
  showPasswordLabel = "Show password",
  hidePasswordLabel = "Hide password",
  showStrength = false,
  strength,
  strengthLabel = "Password strength",
  className = "",
  ...inputProps
}: PasswordInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const selectionRef = useRef<{ start: number | null; end: number | null } | null>(null);
  const [visible, setVisible] = useState(false);
  const boundedStrength = strength === undefined ? undefined : Number.isFinite(strength) ? Math.max(0, Math.min(100, strength)) : 0;
  const strengthColor = boundedStrength === undefined
    ? undefined
    : boundedStrength < 34
      ? "#fb7185"
      : boundedStrength < 67
        ? "#fbbf24"
        : "#a3e635";

  useLayoutEffect(() => {
    const selection = selectionRef.current;
    const input = inputRef.current;
    if (!selection || !input) return;
    input.focus();
    if (selection.start !== null && selection.end !== null) {
      input.setSelectionRange(selection.start, selection.end);
    }
    selectionRef.current = null;
  }, [visible]);

  function toggleVisibility() {
    if (inputProps.disabled) return;
    const input = inputRef.current;
    selectionRef.current = input
      ? { start: input.selectionStart, end: input.selectionEnd }
      : null;
    setVisible((current) => !current);
  }

  return (
    <div className={`w-full max-w-sm ${className}`}>
      <AnimatedInput
        {...inputProps}
        ref={inputRef}
        type={visible ? "text" : "password"}
        trailingElement={(
          <button
            disabled={inputProps.disabled}
            aria-label={visible ? hidePasswordLabel : showPasswordLabel}
            aria-pressed={visible}
            className="grid size-8 place-items-center rounded-lg text-slate-400 outline-none transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-blue-300 motion-reduce:transition-none"
            onClick={toggleVisibility}
            type="button"
          >
            {visible ? (
              <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 20 20">
                <path d="M3 3 17 17M8.6 8.6a2 2 0 0 0 2.8 2.8M7.1 5.3A8.3 8.3 0 0 1 10 4.8c4.2 0 7.2 3.2 8 5.2a8.8 8.8 0 0 1-2.1 3.1M5.2 6.7A9 9 0 0 0 2 10c.8 2 3.8 5.2 8 5.2 1.1 0 2.1-.2 3-.6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
              </svg>
            ) : (
              <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 20 20">
                <path d="M2 10s2.9-5.2 8-5.2 8 5.2 8 5.2-2.9 5.2-8 5.2S2 10 2 10Z" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="10" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            )}
          </button>
        )}
      />
      {showStrength && boundedStrength !== undefined ? (
        <div className="mt-3">
          <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
            <span className="text-slate-400">{strengthLabel}</span>
            <span className="font-medium text-slate-200">{boundedStrength}%</span>
          </div>
          <div
            aria-label={`${strengthLabel}: ${boundedStrength}%`}
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={boundedStrength}
            className="h-1.5 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
          >
            <div
              className="h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none"
              style={{ backgroundColor: strengthColor, width: `${boundedStrength}%` }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
