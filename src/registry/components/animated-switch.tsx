"use client";

import type { ChangeEvent, ChangeEventHandler, ComponentProps } from "react";
import { useState } from "react";

export interface AnimatedSwitchProps extends Omit<
  ComponentProps<"input">,
  "type" | "role" | "checked" | "defaultChecked" | "onChange" | "className" | "children"
> {
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  className?: string;
}

export function AnimatedSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  onChange,
  label,
  disabled = false,
  className = "",
  ...inputProps
}: AnimatedSwitchProps) {
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked);
  const isChecked = checked ?? uncontrolledChecked;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (checked === undefined) setUncontrolledChecked(event.currentTarget.checked);
    onChange?.(event);
    onCheckedChange?.(event.currentTarget.checked);
  }

  return (
    <label className={`group inline-flex min-h-8 cursor-pointer items-center gap-3 text-sm text-current ${disabled ? "cursor-not-allowed opacity-50" : ""} ${className}`}>
      <input
        {...inputProps}
        aria-checked={isChecked}
        checked={isChecked}
        className="peer sr-only"
        disabled={disabled}
        onChange={handleChange}
        role="switch"
        type="checkbox"
      />
      <span
        aria-hidden="true"
        className="relative h-6 w-11 shrink-0 rounded-full bg-current/15 transition-colors duration-200 peer-checked:bg-[#c6ff7a] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-[#c6ff7a] motion-reduce:transition-none"
      >
        <span
          className={`absolute left-1 top-1 size-4 rounded-full bg-white shadow-sm transition-[transform,background-color] duration-200 motion-reduce:transition-none ${
            isChecked ? "translate-x-5 bg-[#12200b]" : "translate-x-0"
          }`}
        />
      </span>
      <span>{label}</span>
    </label>
  );
}
