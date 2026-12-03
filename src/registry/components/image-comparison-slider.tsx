"use client";

import { useState } from "react";
import type { ComponentProps } from "react";

export interface ImageComparisonSliderProps extends Omit<ComponentProps<"div">, "children"> {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  beforeLabel?: string;
  afterLabel?: string;
  ariaLabel?: string;
  orientation?: "horizontal" | "vertical";
  position?: number;
  defaultPosition?: number;
  onPositionChange?: (position: number) => void;
}

function clampPosition(value: number): number {
  return Math.min(100, Math.max(0, Number.isFinite(value) ? value : 50));
}

export function ImageComparisonSlider({
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  beforeLabel = "Before",
  afterLabel = "After",
  ariaLabel = "Image comparison",
  orientation = "horizontal",
  position,
  defaultPosition = 50,
  onPositionChange,
  className,
  ...props
}: ImageComparisonSliderProps) {
  const [uncontrolledPosition, setUncontrolledPosition] = useState(clampPosition(defaultPosition));
  const currentPosition = clampPosition(position ?? uncontrolledPosition);
  const isVertical = orientation === "vertical";
  const updatePosition = (nextPosition: number) => {
    const next = clampPosition(nextPosition);
    if (position === undefined) setUncontrolledPosition(next);
    onPositionChange?.(next);
  };
  const clipPath = isVertical
    ? `inset(0 0 ${100 - currentPosition}% 0)`
    : `inset(0 ${100 - currentPosition}% 0 0)`;

  return (
    <div
      aria-label={ariaLabel}
      className={`relative isolate aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-900 ${className ?? ""}`}
      {...props}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Keep this installable in standard React projects. */}
      <img
        alt={afterAlt}
        className="absolute inset-0 size-full select-none object-cover"
        draggable={false}
        src={afterSrc}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- Keep this installable in standard React projects. */}
      <img
        alt={beforeAlt}
        className="absolute inset-0 size-full select-none object-cover"
        draggable={false}
        src={beforeSrc}
        style={{ clipPath }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute z-10 bg-white shadow-[0_0_0_1px_rgba(15,23,42,.35)] ${
          isVertical ? "h-0.5 w-full" : "h-full w-0.5"
        }`}
        style={isVertical ? { top: `${currentPosition}%` } : { left: `${currentPosition}%` }}
      >
        <span className="absolute left-1/2 top-1/2 inline-flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-slate-950/80 text-white shadow-lg">
          {isVertical ? "=" : "||"}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 z-20 rounded-full bg-slate-950/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur"
      >
        {beforeLabel}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-3 z-20 rounded-full bg-slate-950/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur"
      >
        {afterLabel}
      </span>
      <input
        aria-label={ariaLabel}
        aria-orientation={isVertical ? "vertical" : "horizontal"}
        aria-valuetext={`${Math.round(currentPosition)}% before image visible`}
        className={`group absolute z-30 m-0 opacity-0 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#c6ff7a] ${
          isVertical ? "cursor-ns-resize" : "cursor-ew-resize"
        } ${
          isVertical ? "inset-y-0 left-1/2 h-full w-8 -translate-x-1/2" : "inset-x-0 top-1/2 h-8 w-full -translate-y-1/2"
        }`}
        max={100}
        min={0}
        onChange={(event) => updatePosition(Number(event.currentTarget.value))}
        role="slider"
        style={isVertical ? { writingMode: "vertical-lr", direction: "rtl" } : undefined}
        type="range"
        value={currentPosition}
      />
    </div>
  );
}
