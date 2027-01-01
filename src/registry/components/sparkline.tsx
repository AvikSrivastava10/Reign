"use client";
import "./sparkline.css";

import { motion } from "motion/react";
import type { ComponentProps } from "react";
import { useSyncExternalStore } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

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

export interface SparklineProps extends Omit<ComponentProps<"div">, "children"> {
  data: readonly number[];
  color?: string;
  positiveColor?: string;
  negativeColor?: string;
  neutralColor?: string;
  trend?: "auto" | "positive" | "negative" | "neutral";
  strokeWidth?: number;
  duration?: number;
  area?: boolean;
  showEndpoint?: boolean;
  showMinMax?: boolean;
  ariaLabel?: string;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function Sparkline({
  data,
  color,
  positiveColor = "#29e5a8",
  negativeColor = "#ff8c8c",
  neutralColor = "#94a3b8",
  trend = "auto",
  strokeWidth = 2.5,
  duration = 0.9,
  area = true,
  showEndpoint = true,
  showMinMax = false,
  ariaLabel = "Sparkline trend",
  className = "",
  ...divProps
}: SparklineProps) {
  const reduceMotion = useReducedMotionPreference();
  const values = Array.isArray(data) ? data.filter(isFiniteNumber).slice(0, 100) : [];
  const safeStroke = Number.isFinite(strokeWidth) ? Math.min(8, Math.max(1, strokeWidth)) : 2.5;
  const safeDuration = Number.isFinite(duration) ? Math.min(5, Math.max(0, duration)) : 0.9;
  const firstValue = values[0] ?? 0;
  const lastValue = values[values.length - 1] ?? 0;
  const inferredTrend = lastValue === firstValue ? "neutral" : lastValue < firstValue ? "negative" : "positive";

  if (values.length === 0) {
    return <div {...divProps} aria-label={`${ariaLabel}: no data`} className={`h-16 w-full ${className}`} role="img" />;
  }

  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const spread = maximum - minimum || 1;
  const resolvedTrend = trend === "auto" ? inferredTrend : trend;
  const lineColor = color ?? (resolvedTrend === "negative"
    ? negativeColor
    : resolvedTrend === "neutral"
      ? neutralColor
      : positiveColor);
  const coords = values.map((value, index) => ({
    x: values.length === 1 ? 120 : (index / (values.length - 1)) * 240,
    y: 58 - ((value - minimum) / spread) * 46,
  }));
  const linePath = coords.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} 68 L ${coords[0].x} 68 Z`;
  const endpoint = coords[coords.length - 1];
  const minimumIndex = values.indexOf(minimum);
  const maximumIndex = values.indexOf(maximum);

  return (
    <div {...divProps} className={`reign-trend-ticker w-full ${className}`}>
      <div className="reign-trend-ticker-readout" aria-hidden="true"><span>{firstValue} → {lastValue}</span><span>MIN {minimum} / MAX {maximum}</span></div>
      <svg aria-label={`${ariaLabel}: ${values.length} values, from ${values[0]} to ${values[values.length - 1]}`} className="h-16 w-full overflow-visible" preserveAspectRatio="none" role="img" viewBox="0 0 240 72">
        {area && <path d={areaPath} fill={lineColor} fillOpacity="0.12" />}
        <motion.path
          animate={{ pathLength: 1 }}
          d={linePath}
          fill="none"
          initial={reduceMotion ? false : { pathLength: 0 }}
          stroke={lineColor}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={safeStroke}
          transition={{ duration: reduceMotion ? 0 : safeDuration, ease: "easeOut" }}
        />
        {showMinMax && (
          <>
            <circle cx={coords[minimumIndex].x} cy={coords[minimumIndex].y} fill={lineColor} r="3" />
            {maximumIndex !== minimumIndex && <circle cx={coords[maximumIndex].x} cy={coords[maximumIndex].y} fill={lineColor} r="3" />}
          </>
        )}
        {showEndpoint && <circle cx={endpoint.x} cy={endpoint.y} fill={lineColor} r="3.5" />}
      </svg>
    </div>
  );
}
