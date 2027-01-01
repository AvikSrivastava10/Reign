"use client";
import "./resizable-panels.css";

import { useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, PointerEvent, ReactNode } from "react";

export interface ResizablePanelsProps extends Omit<ComponentProps<"div">, "children"> {
  first: ReactNode;
  second: ReactNode;
  orientation?: "horizontal" | "vertical";
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  collapsible?: boolean;
  onSizeChange?: (size: number) => void;
  ariaLabel?: string;
}

function clampSize(value: number, min: number, max: number, collapsible: boolean): number {
  const next = Number.isFinite(value) ? value : min;
  if (collapsible && next < min / 2) return 0;
  return Math.min(max, Math.max(min, next));
}

export function ResizablePanels({
  first,
  second,
  orientation = "horizontal",
  defaultSize = 40,
  minSize = 15,
  maxSize = 85,
  collapsible = false,
  onSizeChange,
  ariaLabel = "Resizable panels",
  className,
  style,
  ...props
}: ResizablePanelsProps) {
  const safeMinSize = Math.min(49, Math.max(1, Number.isFinite(minSize) ? minSize : 15));
  const requestedMax = Number.isFinite(maxSize) ? maxSize : 85;
  const safeMaxSize = Math.max(safeMinSize, Math.min(100 - safeMinSize, requestedMax));
  const [size, setSize] = useState(() => clampSize(defaultSize, safeMinSize, safeMaxSize, collapsible));
  const containerRef = useRef<HTMLDivElement>(null);
  const activePointer = useRef<number | null>(null);
  const id = useId();
  const vertical = orientation === "vertical";
  const min = collapsible ? 0 : safeMinSize;
  const max = safeMaxSize;

  const updateSize = (nextSize: number) => {
    const next = clampSize(nextSize, safeMinSize, max, collapsible);
    setSize(next);
    onSizeChange?.(next);
  };

  const updateFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = containerRef.current?.getBoundingClientRect();
    if (!bounds) return;
    const offset = vertical ? event.clientY - bounds.top : event.clientX - bounds.left;
    const total = vertical ? bounds.height : bounds.width;
    if (total <= 0) return;
    updateSize((offset / total) * 100);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 2;
    const increase = vertical
      ? event.key === "ArrowDown"
      : event.key === "ArrowRight";
    const decrease = vertical
      ? event.key === "ArrowUp"
      : event.key === "ArrowLeft";

    if (increase || decrease) {
      event.preventDefault();
      updateSize(size + (increase ? step : -step));
    } else if (event.key === "Home") {
      event.preventDefault();
      updateSize(collapsible ? 0 : minSize);
    } else if (event.key === "End") {
      event.preventDefault();
      updateSize(max);
    }
  };

  return (
    <div
      ref={containerRef}
      aria-label={ariaLabel}
      role="group"
      className={`reign-workbench flex min-h-56 w-full overflow-hidden rounded-xl border border-white/10 bg-slate-950 text-slate-100 ${
        vertical ? "min-h-80 flex-col" : "min-w-0 flex-row"
      } ${className ?? ""}`}
      style={{ height: vertical ? 320 : undefined, minHeight: vertical ? 320 : 224, ...style }}
      {...props}
    >
      <div
        id={`${id}-first`}
        className="reign-workbench-first min-h-0 min-w-0 overflow-auto p-4"
        aria-hidden={size === 0 || undefined}
        inert={size === 0}
        style={{ flex: `0 0 ${size}%` }}
      >
        {first}
      </div>
      <div
        aria-label="Resize panels"
        data-resize-handle=""
        aria-orientation={vertical ? "horizontal" : "vertical"}
        aria-controls={`${id}-first`}
        aria-valuemax={max}
        aria-valuemin={min}
        aria-valuenow={size}
        aria-valuetext={`${Math.round(size)} percent${size === 0 ? ", first panel collapsed" : ""}`}
        className={`group relative z-10 shrink-0 touch-none bg-white/10 transition-colors hover:bg-[#60a5fa]/60 focus-visible:bg-[#60a5fa] focus-visible:outline-none ${
          vertical ? "h-2 w-full cursor-row-resize" : "w-2 cursor-col-resize"
        }`}
        onDoubleClick={() => {
          if (collapsible) updateSize(size === 0 ? defaultSize : 0);
        }}
        onKeyDown={handleKeyDown}
        onLostPointerCapture={() => {
          activePointer.current = null;
        }}
        onPointerCancel={() => {
          activePointer.current = null;
        }}
        onPointerDown={(event) => {
          event.preventDefault();
          activePointer.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          updateFromPointer(event);
        }}
        onPointerMove={(event) => {
          if (activePointer.current === event.pointerId) updateFromPointer(event);
        }}
        onPointerUp={(event) => {
          if (activePointer.current === event.pointerId) {
            activePointer.current = null;
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        }}
        role="separator"
        tabIndex={0}
      />
      <div
        id={`${id}-second`}
        className="reign-workbench-second min-h-0 min-w-0 flex-1 overflow-auto p-4"
      >
        {second}
      </div>
    </div>
  );
}
