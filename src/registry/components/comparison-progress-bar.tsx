"use client";
import "./comparison-progress-bar.css";

import { motion } from "motion/react";
import type { ComponentProps } from "react";
import { useSyncExternalStore } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const palette = ["#60a5fa", "#7de3ff", "#c29bff", "#ff9f87", "#ffd36e"];

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useReducedMotionPreference() {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
}

export interface ComparisonProgressItem {
  label: string;
  value: number;
  color?: string;
}

export interface ComparisonProgressBarProps extends Omit<ComponentProps<"div">, "children"> {
  items: readonly ComparisonProgressItem[];
  maxValue?: number;
  showValues?: boolean;
  duration?: number;
  ariaLabel?: string;
}

function isComparison(value: unknown): value is ComparisonProgressItem {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.label === "string"
    && item.label.trim().length > 0
    && typeof item.value === "number"
    && Number.isFinite(item.value)
    && item.value >= 0
    && (item.color === undefined || (typeof item.color === "string" && /^#[\da-fA-F]{6}$/.test(item.color)));
}

export function ComparisonProgressBar({
  items,
  maxValue = 100,
  showValues = true,
  duration = 0.65,
  ariaLabel = "Comparison progress",
  className = "",
  ...divProps
}: ComparisonProgressBarProps) {
  const reduceMotion = useReducedMotionPreference();
  const comparisons = Array.isArray(items) ? items.filter(isComparison).slice(0, 12) : [];
  const safeMax = Number.isFinite(maxValue) ? Math.max(1, maxValue) : 100;
  const safeDuration = Number.isFinite(duration) ? Math.min(5, Math.max(0, duration)) : 0.65;

  return (
    <div {...divProps} aria-label={ariaLabel} className={`reign-comparison-rack w-full max-w-lg space-y-5 text-slate-100 ${className}`} role="group">
      {comparisons.length === 0 && <p className="text-sm text-slate-400">No comparison data.</p>}
      {comparisons.map((item, index) => {
        const value = Math.min(safeMax, item.value);
        const percentage = (value / safeMax) * 100;
        const color = item.color ?? palette[index % palette.length];
        return (
          <div className="reign-comparison-channel" key={`${item.label}-${index}`}><span className="reign-comparison-channel-index" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>
            <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-medium">{item.label}</span>
              {showValues && <span className="shrink-0 tabular-nums opacity-65">{Math.round(percentage)}%</span>}
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-500/25">
              <motion.div
                animate={{ width: `${percentage}%` }}
                aria-label={item.label}
                aria-valuemax={safeMax}
                aria-valuemin={0}
                aria-valuenow={value}
                aria-valuetext={`${value} of ${safeMax} (${Math.round(percentage)}%)`}
                className="h-full rounded-full"
                initial={reduceMotion ? false : { width: 0 }}
                role="progressbar"
                style={{ backgroundColor: color }}
                transition={{ duration: reduceMotion ? 0 : safeDuration, delay: reduceMotion ? 0 : index * 0.08, ease: "easeOut" }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
