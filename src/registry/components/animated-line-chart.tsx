"use client";
import "./animated-line-chart.css";

import { motion } from "motion/react";
import type { ComponentProps } from "react";
import { useId, useSyncExternalStore } from "react";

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

export interface AnimatedLineChartPoint {
  label: string;
  value: number;
}

export interface AnimatedLineChartProps extends Omit<ComponentProps<"figure">, "children"> {
  data: readonly AnimatedLineChartPoint[];
  color?: string;
  duration?: number;
  showGrid?: boolean;
  showArea?: boolean;
  showPoints?: boolean;
  strokeWidth?: number;
  ariaLabel?: string;
}

function isPoint(point: unknown): point is AnimatedLineChartPoint {
  if (typeof point !== "object" || point === null || Array.isArray(point)) return false;
  const record = point as Record<string, unknown>;
  return typeof record.label === "string" && typeof record.value === "number" && Number.isFinite(record.value);
}

export function AnimatedLineChart({
  data,
  color = "#ce155d",
  duration = 0.9,
  showGrid = true,
  showArea = true,
  showPoints = true,
  strokeWidth = 3,
  ariaLabel = "Line chart",
  className = "",
  ...figureProps
}: AnimatedLineChartProps) {
  const reduceMotion = useReducedMotionPreference();
  const titleId = useId();
  const points = Array.isArray(data) ? data.filter(isPoint).slice(0, 40) : [];
  const safeDuration = Number.isFinite(duration) ? Math.min(5, Math.max(0, duration)) : 0.9;
  const safeStroke = Number.isFinite(strokeWidth) ? Math.min(8, Math.max(1, strokeWidth)) : 3;

  if (points.length === 0) {
    return <figure {...figureProps} aria-label={`${ariaLabel}: no data`} className={`reign-line-instrument w-full ${className}`} role="img" />;
  }

  const width = 560;
  const height = 300;
  const left = 44;
  const right = 12;
  const top = 14;
  const bottom = 38;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const low = Math.min(0, ...points.map((point) => point.value));
  const high = Math.max(0, ...points.map((point) => point.value));
  const range = high - low || 1;
  const baseline = top + ((high - 0) / range) * plotHeight;
  const coordinates = points.map((point, index) => ({
    x: left + (points.length === 1 ? plotWidth / 2 : (index / (points.length - 1)) * plotWidth),
    y: top + ((high - point.value) / range) * plotHeight,
  }));
  const linePath = coordinates.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const areaPath = `${linePath} L ${coordinates[coordinates.length - 1].x} ${baseline} L ${coordinates[0].x} ${baseline} Z`;

  return (
    <figure {...figureProps} className={`reign-line-instrument w-full ${className}`}>
      <svg aria-labelledby={titleId} className="h-auto w-full overflow-visible" role="img" viewBox={`0 0 ${width} ${height}`}>
        <title id={titleId}>{ariaLabel}</title>
        {showGrid && Array.from({ length: 5 }, (_, index) => {
          const y = top + (plotHeight * index) / 4;
          const tick = high - (range * index) / 4;
          return (
            <g key={index}>
              <line stroke="currentColor" strokeOpacity="0.12" x1={left} x2={width - right} y1={y} y2={y} />
              <text fill="currentColor" fontSize="9" opacity="0.58" textAnchor="end" x={left - 7} y={y + 3}>{Number(tick.toPrecision(3))}</text>
            </g>
          );
        })}
        {showArea && <path d={areaPath} fill={color} fillOpacity="0.12" />}
        <motion.path
          animate={{ pathLength: 1 }}
          d={linePath}
          fill="none"
          initial={reduceMotion ? false : { pathLength: 0 }}
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={safeStroke}
          transition={{ duration: reduceMotion ? 0 : safeDuration, ease: "easeOut" }}
        />
        {showPoints && coordinates.map((point, index) => (
          <motion.circle
            animate={{ scale: 1 }}
            cx={point.x}
            cy={point.y}
            fill={color}
            initial={reduceMotion ? false : { scale: 0 }}
            key={`${points[index].label}-${index}`}
            r={safeStroke * 1.25}
            transition={{ duration: reduceMotion ? 0 : 0.25, delay: reduceMotion ? 0 : safeDuration * 0.4 + index * 0.04 }}
          >
            <title>{`${points[index].label}: ${points[index].value}`}</title>
          </motion.circle>
        ))}
        {points.map((point, index) => {
          const coordinate = coordinates[index];
          return (
            <text fill="currentColor" fontSize="9" opacity="0.65" textAnchor="middle" x={coordinate.x} y={height - 10} key={`label-${index}`}>
              {point.label.length > 10 ? `${point.label.slice(0, 9)}…` : point.label}
            </text>
          );
        })}
      </svg>
      <details className="reign-plot-inspector"><summary>Inspect source values</summary><div><table aria-label={`${ariaLabel} values`}><thead><tr><th scope="col">Label</th><th scope="col">Value</th></tr></thead><tbody>{points.map((point,index)=><tr key={`${point.label}-${index}`}><th scope="row">{point.label}</th><td>{point.value}</td></tr>)}</tbody></table></div></details>
      <figcaption className="sr-only">{points.map((point) => `${point.label}: ${point.value}`).join(", ")}</figcaption>
    </figure>
  );
}
