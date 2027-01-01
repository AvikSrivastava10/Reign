"use client";
import "./circular-statistics.css";

import { motion } from "motion/react";
import type { ComponentProps } from "react";
import { useId, useSyncExternalStore } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const palette = ["#e4ff38", "#ff70b4", "#66dfff"];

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

export interface CircularStatistic {
  label: string;
  value: number;
  color?: string;
}

export interface CircularStatisticsProps extends Omit<ComponentProps<"figure">, "children"> {
  data: readonly CircularStatistic[];
  maxValue?: number;
  size?: number;
  strokeWidth?: number;
  trackColor?: string;
  startAngle?: number;
  centerLabel?: string;
  showValues?: boolean;
  duration?: number;
  ariaLabel?: string;
}

function isStatistic(value: unknown): value is CircularStatistic {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.label === "string"
    && item.label.trim().length > 0
    && typeof item.value === "number"
    && Number.isFinite(item.value)
    && item.value >= 0
    && (item.color === undefined || (typeof item.color === "string" && /^#[\da-fA-F]{6}$/.test(item.color)));
}

function statisticColor(statistic: CircularStatistic, index: number) {
  return statistic.color ?? palette[index % palette.length];
}

export function CircularStatistics({
  data,
  maxValue = 100,
  size = 168,
  strokeWidth = 8,
  trackColor = "rgba(255,255,255,0.12)",
  startAngle = -90,
  centerLabel = "Stats",
  showValues = true,
  duration = 0.8,
  ariaLabel = "Circular statistics",
  className = "",
  ...figureProps
}: CircularStatisticsProps) {
  const reduceMotion = useReducedMotionPreference();
  const titleId = useId();
  const statistics = Array.isArray(data) ? data.filter(isStatistic).slice(0, 3) : [];
  const safeSize = Number.isFinite(size) ? Math.min(320, Math.max(80, size)) : 168;
  const safeStroke = Number.isFinite(strokeWidth)
    ? Math.min(safeSize / 9, Math.max(2, strokeWidth))
    : 8;
  const safeMax = Number.isFinite(maxValue) ? Math.max(1, maxValue) : 100;
  const safeDuration = Number.isFinite(duration) ? Math.min(5, Math.max(0, duration)) : 0.8;
  const safeStartAngle = Number.isFinite(startAngle) ? startAngle % 360 : -90;
  const center = safeSize / 2;
  const outerRadius = (safeSize - safeStroke) / 2;
  const ringGap = safeStroke * 0.65;

  return (
    <figure {...figureProps} className={`reign-radial-instrument flex w-full flex-col items-center gap-4 text-slate-100 ${className}`}>
      <svg
        aria-labelledby={titleId}
        className="h-auto max-w-full overflow-visible"
        height={safeSize}
        role="img"
        viewBox={`0 0 ${safeSize} ${safeSize}`}
        width={safeSize}
      >
        <title id={titleId}>{ariaLabel}</title>
        {statistics.map((statistic, index) => {
          const radius = outerRadius - index * (safeStroke + ringGap);
          const circumference = 2 * Math.PI * radius;
          const progress = Math.min(1, statistic.value / safeMax);
          return (
            <g key={`${statistic.label}-${index}`}>
              <circle
                cx={center}
                cy={center}
                fill="none"
                r={radius}
                stroke={trackColor}
                strokeWidth={safeStroke}
                transform={`rotate(${safeStartAngle} ${center} ${center})`}
              />
              <motion.circle
                animate={{ strokeDashoffset: circumference * (1 - progress) }}
                cx={center}
                cy={center}
                fill="none"
                initial={reduceMotion ? false : { strokeDashoffset: circumference }}
                r={radius}
                stroke={statisticColor(statistic, index)}
                strokeDasharray={circumference}
                strokeLinecap="round"
                strokeWidth={safeStroke}
                transform={`rotate(${safeStartAngle} ${center} ${center})`}
                transition={{ duration: reduceMotion ? 0 : safeDuration, delay: reduceMotion ? 0 : index * 0.08, ease: "easeOut" }}
              >
                <title>{`${statistic.label}: ${Math.round(progress * 100)}%`}</title>
              </motion.circle>
            </g>
          );
        })}
        <text fill="currentColor" fontSize={Math.max(9, safeSize * 0.075)} fontWeight="600" textAnchor="middle" x={center} y={center + safeSize * 0.025}>
          {centerLabel.length > 14 ? `${centerLabel.slice(0, 13)}…` : centerLabel}
        </text>
      </svg>
      <details className="reign-plot-inspector"><summary>Inspect source values</summary><div><table aria-label={`${ariaLabel} values`}><thead><tr><th scope="col">Label</th><th scope="col">Value</th></tr></thead><tbody>{statistics.map((point,index)=><tr key={`${point.label}-${index}`}><th scope="row">{point.label}</th><td>{point.value}</td></tr>)}</tbody></table></div></details>
      <figcaption className="sr-only">
        {statistics.length
          ? statistics.map((statistic) => `${statistic.label}: ${Math.round(Math.min(1, statistic.value / safeMax) * 100)}%`).join(", ")
          : `${ariaLabel}: no data`}
      </figcaption>
      {statistics.length > 0 && (
        <ul aria-label="Statistics" className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs opacity-80">
          {statistics.map((statistic, index) => (
            <li className="flex items-center gap-2" key={`${statistic.label}-${index}`}>
              <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: statisticColor(statistic, index) }} />
              <span>{statistic.label}</span>
              {showValues && <span className="tabular-nums text-slate-400">{Math.round(Math.min(1, statistic.value / safeMax) * 100)}%</span>}
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}
