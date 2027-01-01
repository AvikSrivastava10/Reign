"use client";
import "./animated-slider.css";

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
  accentColor = "#dfff00",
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
  const trackStyle = { "--ruler-accent": accentColor, "--ruler-position": `${progress}%` } as CSSProperties;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const requested = event.currentTarget.valueAsNumber;
    if (!Number.isFinite(requested)) return;
    const nextValue = Math.max(lowerBound, Math.min(upperBound, Number((lowerBound + Math.round((requested - lowerBound) / safeStep) * safeStep).toFixed(10))));
    if (value === undefined) setUncontrolledValue(nextValue);
    onChange?.(event);
    onValueChange?.(nextValue);
  }

  return <div className={`reign-ruler ${className}`} style={trackStyle} data-disabled={disabled}>
    <div className="reign-ruler-heading"><label htmlFor={inputId}>{label}</label>{showValue && <input type="number" aria-label={`${label} exact value`} value={currentValue} min={lowerBound} max={upperBound} step={safeStep} disabled={disabled} onChange={handleChange} className="reign-ruler-readout" />}</div>
    <div className="reign-ruler-window"><div className="reign-ruler-ticks" aria-hidden="true" />
      <input {...inputProps} aria-label={inputProps["aria-label"] ?? label} className="reign-ruler-range" disabled={disabled} id={inputId} max={upperBound} min={lowerBound} onChange={handleChange} step={safeStep} type="range" value={currentValue} />
    </div>
    <div className="reign-ruler-limits" aria-hidden="true"><span>{lowerBound}</span><span>{lowerBound + (upperBound - lowerBound) / 2}</span><span>{upperBound}</span></div>
  </div>;
}
