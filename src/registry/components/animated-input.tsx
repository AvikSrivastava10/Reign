"use client";

import { forwardRef, useId } from "react";
import type { ComponentProps, ReactNode } from "react";

export interface AnimatedInputProps extends Omit<
  ComponentProps<"input">,
  "id" | "className" | "type" | "aria-invalid" | "aria-describedby"
> {
  label: string;
  type?: ComponentProps<"input">["type"];
  id?: string;
  helperText?: ReactNode;
  error?: ReactNode;
  success?: ReactNode;
  leadingElement?: ReactNode;
  trailingElement?: ReactNode;
  labelMode?: "static" | "floating";
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
}

export const AnimatedInput = forwardRef<HTMLInputElement, AnimatedInputProps>(
  function AnimatedInput({
    id,
    label,
    type = "text",
    helperText,
    error,
    success,
    leadingElement,
    trailingElement,
    labelMode = "static",
    className = "",
    inputClassName = "",
    labelClassName = "",
    placeholder,
    disabled = false,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
    ...inputProps
  }, ref) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const helperId = `${inputId}-help`;
    const errorId = `${inputId}-error`;
    const successId = `${inputId}-success`;
    const describedBy = [
      ariaDescribedBy,
      helperText ? helperId : undefined,
      error ? errorId : undefined,
      !error && success ? successId : undefined,
    ].filter(Boolean).join(" ") || undefined;
    const hasFeedback = Boolean(helperText || error || success);
    const invalid = ariaInvalid === undefined
      ? Boolean(error)
      : ariaInvalid === true || ariaInvalid === "true";
    const baseInputClassName = [
      "h-12 w-full min-w-0 rounded-xl border bg-slate-950/70 px-4 text-sm text-white outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-slate-500 focus:border-blue-300/70 focus:bg-slate-950 focus:ring-4 focus:ring-blue-300/10 disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none",
      leadingElement ? "pl-11" : "",
      trailingElement ? "pr-11" : "",
      invalid ? "border-rose-400/70 focus:border-rose-300 focus:ring-rose-300/10" : "border-white/10",
      labelMode === "floating" ? "peer h-14 px-4 pb-2 pt-5 placeholder:text-transparent focus:placeholder:text-slate-500" : "",
      inputClassName,
    ].filter(Boolean).join(" ");

    return (
      <div className={`w-full ${className}`}>
        {labelMode === "static" ? (
          <label
            className={`mb-2 block text-sm font-medium text-slate-200 ${labelClassName}`}
            htmlFor={inputId}
          >
            {label}
          </label>
        ) : null}
        <div className="relative">
          {leadingElement ? (
            <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400">
              {leadingElement}
            </span>
          ) : null}
          <input
            {...inputProps}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            className={baseInputClassName}
            disabled={disabled}
            id={inputId}
            placeholder={labelMode === "floating" ? placeholder ?? " " : placeholder}
            ref={ref}
            type={type}
          />
          {labelMode === "floating" ? (
            <label
              className={[
                "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400 transition-[top,transform,font-size,color] duration-200 peer-focus:top-2.5 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-blue-200 peer-not-placeholder-shown:top-2.5 peer-not-placeholder-shown:translate-y-0 peer-not-placeholder-shown:text-xs motion-reduce:transition-none",
                leadingElement ? "left-11" : "",
                labelClassName,
              ].filter(Boolean).join(" ")}
              htmlFor={inputId}
            >
              {label}
            </label>
          ) : null}
          {trailingElement ? (
            <span className="absolute right-3 top-1/2 z-10 -translate-y-1/2">
              {trailingElement}
            </span>
          ) : null}
        </div>
        {hasFeedback ? (
          <div className="mt-2 min-h-4 text-xs leading-4">
            {error ? (
              <p className="m-0 text-rose-300" id={errorId} role="alert">{error}</p>
            ) : null}
            {helperText ? <p className="m-0 text-slate-400" id={helperId}>{helperText}</p> : null}
            {!error && success ? (
              <p className="m-0 text-emerald-300" id={successId}>{success}</p>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  },
);

AnimatedInput.displayName = "AnimatedInput";
