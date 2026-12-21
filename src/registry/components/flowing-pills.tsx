"use client";

import { useReducedMotion } from "motion/react";
import { Children, cloneElement, isValidElement, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode, type PointerEvent } from "react";

function PillRow({ children, paused, stationary, reverse, seconds }: { children: ReactNode; paused: boolean; stationary: boolean; reverse: boolean; seconds: number }) {
  const viewport = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const [measure, setMeasure] = useState({ width: 0, copies: 2 });
  useLayoutEffect(() => {
    function update() {
      const width = group.current?.getBoundingClientRect().width ?? 0;
      const available = viewport.current?.clientWidth ?? 0;
      if (width > 0) setMeasure({ width, copies: Math.max(2, Math.ceil(available / width) + 1) });
    }
    update();
    if (typeof ResizeObserver === "undefined") { window.addEventListener("resize", update); return () => window.removeEventListener("resize", update); }
    const observer = new ResizeObserver(update);
    if (viewport.current) observer.observe(viewport.current);
    if (group.current) observer.observe(group.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={viewport} className={stationary ? "overflow-x-auto px-4" : "overflow-hidden"}>
    <div className="flex w-max" style={{ "--pill-distance": `-${measure.width}px`, animationName: stationary ? "none" : "reign-pill-flow", animationDuration: `${seconds}s`, animationIterationCount: "infinite", animationTimingFunction: "linear", animationDirection: reverse ? "reverse" : "normal", animationPlayState: paused ? "paused" : "running" } as CSSProperties}>
      {Array.from({ length: measure.copies }, (_, copy) => <div ref={copy === 0 ? group : undefined} key={copy} aria-hidden={copy > 0 || undefined} className="flex shrink-0 gap-3 pr-3">{copy === 0 ? children : Children.map(children, child => isValidElement(child) ? cloneElement(child as ReactElement<{ tabIndex?: number; onPointerDown?: (event: PointerEvent) => void }>, { tabIndex: -1, onPointerDown: event => event.preventDefault() }) : child)}</div>)}
    </div>
  </div>;
}

export interface FlowingPill { id: string; label: string; disabled?: boolean }
export interface FlowingPillsProps {
  items: readonly FlowingPill[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (ids: string[]) => void;
  rows?: number;
  duration?: number;
  className?: string;
  ariaLabel?: string;
}

export function FlowingPills({ items, value, defaultValue = [], onValueChange, rows = 3, duration = 24, className = "", ariaLabel = "Choose interests" }: FlowingPillsProps) {
  const [internal, setInternal] = useState<readonly string[]>(defaultValue);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduced = useReducedMotion();
  const selected = value ?? internal;
  const count = Math.min(Math.max(1, Number.isFinite(rows) ? Math.floor(rows) : 3), 6, Math.max(1, items.length));
  const seconds = Number.isFinite(duration) ? Math.max(4, Math.min(120, duration)) : 24;
  const paused = hovered || focused || reduced;
  function toggle(item: FlowingPill) {
    if (item.disabled) return;
    const next = selected.includes(item.id) ? selected.filter(id => id !== item.id) : [...selected, item.id];
    if (value === undefined) setInternal(next);
    onValueChange?.([...next]);
  }
  if (!items.length) return <p role="status">Add interests to start the flow.</p>;
  return <div role="group" aria-label={ariaLabel} className={`space-y-3 overflow-hidden rounded-3xl bg-slate-950 py-6 text-white ${className}`}
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }}>
    <style>{"@keyframes reign-pill-flow { from { transform: translateX(0); } to { transform: translateX(var(--pill-distance)); } }"}</style>
    {Array.from({ length: count }, (_, row) => {
      const rowItems = items.filter((_, index) => index % count === row);
      return <PillRow key={row} paused={!!paused} stationary={focused || !!reduced} reverse={row % 2 === 1} seconds={seconds}>
            {rowItems.map(item => <button type="button" key={item.id} disabled={item.disabled} aria-pressed={selected.includes(item.id)} onClick={() => toggle(item)}
              className={`whitespace-nowrap rounded-full border px-6 py-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 disabled:opacity-35 ${selected.includes(item.id) ? "border-amber-300 bg-amber-300 text-slate-950" : "border-white/20 bg-white/5 hover:bg-white/10"}`}>
              <span aria-hidden="true" className="mr-2">{selected.includes(item.id) ? "✦" : "+"}</span>{item.label}
            </button>)}
      </PillRow>;
    })}
    <p className="px-5 text-xs text-slate-400" aria-live="polite">{selected.filter(id => items.some(item => item.id === id)).length} selected · Focus or hover to pause</p>
  </div>;
}
