"use client";
import "./animated-checkbox.css";

import type { ChangeEvent, ChangeEventHandler, ComponentProps } from "react";
import { useState } from "react";

export interface AnimatedCheckboxProps extends Omit<
  ComponentProps<"input">,
  "type" | "checked" | "defaultChecked" | "onChange" | "className" | "children"
> {
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  className?: string;
}

export function AnimatedCheckbox({
  checked,
  defaultChecked = false,
  onCheckedChange,
  onChange,
  label,
  disabled = false,
  className = "",
  ...inputProps
}: AnimatedCheckboxProps) {
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked);
  const isChecked = checked ?? uncontrolledChecked;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (checked === undefined) setUncontrolledChecked(event.currentTarget.checked);
    onChange?.(event);
    onCheckedChange?.(event.currentTarget.checked);
  }

  return (
    <label data-checked={isChecked} className={`reign-lock group inline-flex min-h-8 cursor-pointer items-center gap-3 text-sm text-current ${disabled ? "cursor-not-allowed opacity-50" : ""} ${className}`}>
      <input
        {...inputProps}
        aria-checked={isChecked}
        checked={isChecked}
        className="peer sr-only"
        disabled={disabled}
        onChange={handleChange}
        type="checkbox"
      />
      <span
        aria-hidden="true"
        className="grid size-5 shrink-0 place-items-center rounded-md border border-current/25 bg-current/[0.04] text-[#07182e] transition-[background-color,border-color,transform] duration-200 group-hover:border-current/45 peer-checked:scale-105 peer-checked:border-[#60a5fa] peer-checked:bg-[#60a5fa] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-[#60a5fa] motion-reduce:transition-none"
      >
        <svg
          className={`size-3.5 transition-[opacity,transform] duration-150 motion-reduce:transition-none ${isChecked ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
          fill="none"
          viewBox="0 0 16 16"
        >
          <path
            d="m3.25 8.25 3 3 6.5-6.5"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </svg>
      </span>
      <span className="reign-lock-caption">{label}<span aria-hidden="true">{isChecked ? "ENGAGED" : "RELEASED"}</span></span>
    </label>
  );
}
