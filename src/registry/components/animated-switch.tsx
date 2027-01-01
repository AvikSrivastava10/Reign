"use client";
import "./animated-switch.css";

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
    <label data-checked={isChecked} className={`reign-rocker group inline-flex min-h-8 cursor-pointer items-center gap-3 text-sm text-current ${disabled ? "cursor-not-allowed opacity-50" : ""} ${className}`}>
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
      <span aria-hidden="true" className="reign-rocker-bed"><span className="reign-rocker-half">OFF</span><span className="reign-rocker-half">ON</span><span className="reign-rocker-lever">{isChecked ? "I" : "O"}</span></span>
      <span className="reign-rocker-caption">{label}<span aria-hidden="true">{isChecked ? "ENGAGED" : "RELEASED"}</span></span>
    </label>
  );
}
