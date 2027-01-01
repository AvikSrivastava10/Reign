"use client";
import "./otp-input.css";

import { useId, useRef, useState } from "react";
import type { ClipboardEvent, KeyboardEvent } from "react";

export type OtpPattern = "numeric" | "alphanumeric";

export interface OtpInputProps {
  label: string;
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  pattern?: OtpPattern;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  error?: string;
  className?: string;
}

export function sanitizeOtpValue(value: string, pattern: OtpPattern = "numeric"): string {
  return pattern === "numeric"
    ? value.replace(/\D/g, "")
    : value.replace(/[^a-z\d]/gi, "");
}

export function OtpInput({
  label,
  length = 6,
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  pattern = "numeric",
  disabled = false,
  required = false,
  name,
  error,
  className = "",
}: OtpInputProps) {
  const generatedId = useId();
  const errorId = `${generatedId}-error`;
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const safeLength = Number.isFinite(length) ? Math.max(1, Math.min(12, Math.floor(length))) : 6;
  const [uncontrolledValue, setUncontrolledValue] = useState(() => sanitizeOtpValue(defaultValue, pattern).slice(0, safeLength));
  const currentValue = sanitizeOtpValue(value ?? uncontrolledValue, pattern).slice(0, safeLength);
  const characters = Array.from({ length: safeLength }, (_, index) => currentValue[index] ?? "");

  function updateValue(nextValue: string, startIndex: number) {
    const sanitized = sanitizeOtpValue(nextValue, pattern).slice(0, safeLength - startIndex);
    const nextCharacters = [...characters];
    if (sanitized.length === 0) {
      nextCharacters[startIndex] = "";
    } else if (sanitized.length > 1) {
      for (let offset = 0; offset < safeLength - startIndex; offset += 1) {
        nextCharacters[startIndex + offset] = sanitized[offset] ?? "";
      }
    } else {
      nextCharacters[startIndex] = sanitized[0];
    }
    const result = nextCharacters.join("");
    if (value === undefined) setUncontrolledValue(result);
    onValueChange?.(result);
    if (nextCharacters.every(Boolean)) onComplete?.(result);
    const nextFocus = sanitized.length === 0
      ? startIndex
      : Math.min(startIndex + sanitized.length, safeLength - 1);
    inputRefs.current[nextFocus]?.focus();
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>, index: number) {
    event.preventDefault();
    updateValue(event.clipboardData.getData("text"), index);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < safeLength - 1) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    } else if (event.key === "Backspace" && !characters[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  return (
    <fieldset className={`reign-code-comb ${className}`} data-complete={characters.every(Boolean)} disabled={disabled}>
      <legend className="mb-3 text-sm font-medium text-slate-200">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {characters.map((character, index) => (
          <input
            aria-describedby={error ? errorId : undefined}
            aria-invalid={Boolean(error) || undefined}
            aria-label={`${label}, character ${index + 1} of ${safeLength}`}
            autoComplete={index === 0 ? "one-time-code" : "off"}
            className={`size-12 rounded-xl border bg-slate-950/70 text-center font-mono text-lg font-semibold text-white outline-none transition-[border-color,box-shadow,background-color] duration-200 focus:border-blue-300/70 focus:bg-slate-950 focus:ring-4 focus:ring-blue-300/10 disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none ${
              error ? "border-rose-400/70" : "border-white/10"
            }`}
            inputMode={pattern === "numeric" ? "numeric" : "text"}
            key={index}
            maxLength={safeLength}
            onChange={(event) => updateValue(event.currentTarget.value, index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onPaste={(event) => handlePaste(event, index)}
            pattern={pattern === "numeric" ? "[0-9]*" : "[A-Za-z0-9]*"}
            ref={(element) => {
              inputRefs.current[index] = element;
            }}
            required={required}
            type="text"
            value={character}
          />
        ))}
      </div>
      <div className="reign-code-count" aria-hidden="true">{characters.every(Boolean) ? "CODE COMPLETE" : `${characters.filter(Boolean).length} / ${safeLength} CHARACTERS`}</div>
      {name ? <input name={name} type="hidden" value={currentValue} /> : null}
      {error ? <p className="mb-0 mt-2 text-xs text-rose-300" id={errorId} role="alert">{error}</p> : null}
    </fieldset>
  );
}
