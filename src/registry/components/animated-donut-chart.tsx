"use client";
import "./animated-donut-chart.css";

import { motion } from "motion/react";
import type { ComponentProps } from "react";
import { useId, useSyncExternalStore } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const palette = ["#e4ff38", "#ff70b4", "#66dfff", "#a392ff", "#ffb84d", "#62f2b6"];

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

export interface DonutChartSegment {
  label: string;
  value: number;
  color?: string;
}

export interface AnimatedDonutChartProps extends Omit<ComponentProps<"figure">, "children"> {
  data: readonly DonutChartSegment[];
  size?: number;
  thickness?: number;
  startAngle?: number;
  centerLabel?: string;
  showLegend?: boolean;
  duration?: number;
  ariaLabel?: string;
}

function isSegment(value: unknown): value is DonutChartSegment {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.label === "string"
    && item.label.trim().length > 0
    && typeof item.value === "number"
    && Number.isFinite(item.value)
    && item.value >= 0
    && (item.color === undefined || (typeof item.color === "string" && /^#[\da-fA-F]{6}$/.test(item.color)));
}

function segmentColor(segment: DonutChartSegment, index: number) {
  return segment.color ?? palette[index % palette.length];
}

export function AnimatedDonutChart({
  data,
  size = 176,
  thickness = 22,
  startAngle = -90,
  centerLabel = "Share",
  showLegend = true,
  duration = 0.85,
  ariaLabel = "Donut chart",
  className = "",
  ...figureProps
}: AnimatedDonutChartProps) {
  const reduceMotion = useReducedMotionPreference();
  const titleId = useId();
  const segments = Array.isArray(data) ? data.filter(isSegment).slice(0, 12) : [];
  const safeSize = Number.isFinite(size) ? Math.min(320, Math.max(120, size)) : 176;
  const safeThickness = Number.isFinite(thickness)
    ? Math.min(safeSize * 0.38, Math.max(8, thickness))
    : 22;
  const safeDuration = Number.isFinite(duration) ? Math.min(5, Math.max(0, duration)) : 0.85;
  const safeStartAngle = Number.isFinite(startAngle) ? startAngle % 360 : -90;
  const center = safeSize / 2;
  const radius = (safeSize - safeThickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  let accumulated = 0;

  return (
    <figure {...figureProps} className={`reign-donut-instrument flex w-full flex-wrap items-center justify-center gap-6 text-slate-100 ${className}`}>
      <svg
        aria-labelledby={titleId}
        className="h-auto max-w-full overflow-visible"
        height={safeSize}
        role="img"
        viewBox={`0 0 ${safeSize} ${safeSize}`}
        width={safeSize}
      >
        <title id={titleId}>{ariaLabel}</title>
        <circle cx={center} cy={center} fill="none" r={radius} stroke="currentColor" strokeOpacity="0.1" strokeWidth={safeThickness} />
        {total > 0 && segments.map((segment, index) => {
          const fraction = segment.value / total;
          const dashLength = circumference * fraction;
          const dashOffset = -circumference * accumulated;
          accumulated += fraction;
          if (fraction <= 0) return null;
          return (
            <motion.circle
              animate={{ strokeDasharray: `${dashLength} ${circumference - dashLength}` }}
              cx={center}
              cy={center}
              fill="none"
              initial={reduceMotion ? false : { strokeDasharray: `0 ${circumference}` }}
              key={`${segment.label}-${index}`}
              r={radius}
              stroke={segmentColor(segment, index)}
              strokeDashoffset={dashOffset}
              strokeLinecap="butt"
              strokeWidth={safeThickness}
              transform={`rotate(${safeStartAngle} ${center} ${center})`}
              transition={{ duration: reduceMotion ? 0 : safeDuration, delay: reduceMotion ? 0 : index * 0.08, ease: "easeOut" }}
            >
              <title>{`${segment.label}: ${total ? Math.round(fraction * 100) : 0}%`}</title>
            </motion.circle>
          );
        })}
        <text fill="currentColor" fontSize={Math.max(10, safeSize * 0.09)} fontWeight="600" textAnchor="middle" x={center} y={center + safeSize * 0.03}>
          {centerLabel.length > 14 ? `${centerLabel.slice(0, 13)}…` : centerLabel}
        </text>
      </svg>
      {showLegend && segments.length > 0 && (
        <ul aria-label="Chart values" className="min-w-32 space-y-2 text-sm opacity-80">
          {segments.map((segment, index) => (
            <li className="flex items-center justify-between gap-5" key={`${segment.label}-${index}`}>
              <span className="flex min-w-0 items-center gap-2">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: segmentColor(segment, index) }} />
                <span className="truncate">{segment.label}</span>
              </span>
              <span className="shrink-0 tabular-nums text-slate-400">{total ? `${Math.round((segment.value / total) * 100)}%` : "0%"}</span>
            </li>
          ))}
        </ul>
      )}
      <details className="reign-plot-inspector"><summary>Inspect source values</summary><div><table aria-label={`${ariaLabel} values`}><thead><tr><th scope="col">Label</th><th scope="col">Value</th></tr></thead><tbody>{segments.map((point,index)=><tr key={`${point.label}-${index}`}><th scope="row">{point.label}</th><td>{point.value}</td></tr>)}</tbody></table></div></details>
      <figcaption className="sr-only">
        {segments.length && total > 0
          ? segments.map((segment) => `${segment.label}: ${Math.round((segment.value / total) * 100)}%`).join(", ")
          : `${ariaLabel}: no data`}
      </figcaption>
    </figure>
  );
}
