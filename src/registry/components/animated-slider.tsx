"use client";

import type { ChangeEvent, ChangeEventHandler, ComponentProps, CSSProperties } from "react";
import { useId, useState } from "react";

export interface AnimatedSliderProps extends Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "className" | "children" | "min" | "max" | "step"
> {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  accentColor?: string;
  showValue?: boolean;
  className?: string;
}

export function AnimatedSlider({
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue = 50,
  onValueChange,
  onChange,
  accentColor = "#60a5fa",
  showValue = true,
  disabled = false,
  className = "",
  id,
  ...inputProps
}: AnimatedSliderProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const lowerBound = Number.isFinite(min) ? min : 0;
  const upperBound = Number.isFinite(max) && max > lowerBound ? max : lowerBound + 100;
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const rawValue = value ?? uncontrolledValue;
  const currentValue = Number.isFinite(rawValue)
    ? Math.max(lowerBound, Math.min(upperBound, rawValue))
    : lowerBound;
  const progress = ((currentValue - lowerBound) / (upperBound - lowerBound)) * 100;
  const trackStyle = {
    backgroundImage: `linear-gradient(to right, ${accentColor} 0%, ${accentColor} ${progress}%, color-mix(in srgb, currentColor 18%, transparent) ${progress}%, color-mix(in srgb, currentColor 18%, transparent) 100%)`,
  } satisfies CSSProperties;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const nextValue = Number(event.currentTarget.value);
    if (value === undefined) setUncontrolledValue(nextValue);
    onChange?.(event);
    onValueChange?.(nextValue);
  }

  return (
    <div className={`w-full max-w-sm text-current ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-4 text-sm">
        <label className="font-medium" htmlFor={inputId}>{label}</label>
        {showValue && <output className="font-mono text-xs tabular-nums" htmlFor={inputId}>{currentValue}</output>}
      </div>
      <input
        {...inputProps}
        aria-label={inputProps["aria-label"] ?? label}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-transparent accent-blue-300 transition-[filter] duration-150 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60a5fa] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none [&::-moz-range-progress]:rounded-full [&::-moz-range-progress]:bg-[#60a5fa] [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-current [&::-moz-range-thumb]:bg-[#60a5fa] [&::-moz-range-thumb]:shadow-md [&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-current [&::-webkit-slider-thumb]:bg-[#60a5fa] [&::-webkit-slider-thumb]:shadow-md"
        disabled={disabled}
        id={inputId}
        max={upperBound}
        min={lowerBound}
        onChange={handleChange}
        step={safeStep}
        style={trackStyle}
        type="range"
        value={currentValue}
      />
    </div>
  );
}
