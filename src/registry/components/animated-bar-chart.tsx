"use client";
import "./animated-bar-chart.css";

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

export interface AnimatedBarChartPoint {
  label: string;
  value: number;
}

export interface AnimatedBarChartProps extends Omit<ComponentProps<"figure">, "children"> {
  data: readonly AnimatedBarChartPoint[];
  orientation?: "vertical" | "horizontal";
  color?: string;
  duration?: number;
  maxValue?: number;
  showGrid?: boolean;
  showValues?: boolean;
  gap?: number;
  cornerRadius?: number;
  ariaLabel?: string;
}

function isPoint(point: unknown): point is AnimatedBarChartPoint {
  if (typeof point !== "object" || point === null || Array.isArray(point)) return false;
  const record = point as Record<string, unknown>;
  return typeof record.label === "string" && typeof record.value === "number" && Number.isFinite(record.value);
}

export function AnimatedBarChart({
  data,
  orientation = "vertical",
  color = "#5038de",
  duration = 0.7,
  maxValue,
  showGrid = true,
  showValues = false,
  gap = 14,
  cornerRadius = 5,
  ariaLabel = "Bar chart",
  className = "",
  ...figureProps
}: AnimatedBarChartProps) {
  const reduceMotion = useReducedMotionPreference();
  const titleId = useId();
  const points = Array.isArray(data) ? data.filter(isPoint).slice(0, 24) : [];
  const safeDuration = Number.isFinite(duration) ? Math.min(5, Math.max(0, duration)) : 0.7;
  const safeGap = Number.isFinite(gap) ? Math.min(32, Math.max(2, gap)) : 14;
  const safeRadius = Number.isFinite(cornerRadius) ? Math.min(16, Math.max(0, cornerRadius)) : 5;

  if (points.length === 0) {
    return <figure {...figureProps} aria-label={`${ariaLabel}: no data`} className={`reign-bar-instrument w-full ${className}`} role="img" />;
  }

  if (orientation === "horizontal") {
    const width = 560;
    const rowHeight = 38;
    const top = 14;
    const left = 112;
    const plotWidth = width - left - 12;
    const height = top + points.length * rowHeight + 10;
    const low = Math.min(0, ...points.map((point) => point.value));
    const high = Math.max(0, Number.isFinite(maxValue) ? maxValue ?? 0 : 0, ...points.map((point) => point.value));
    const range = high - low || 1;
    const baseline = left + ((0 - low) / range) * plotWidth;

    return (
      <figure {...figureProps} className={`reign-bar-instrument w-full ${className}`}>
        <svg aria-labelledby={titleId} className="h-auto w-full overflow-visible" role="img" viewBox={`0 0 ${width} ${height}`}>
          <title id={titleId}>{ariaLabel}</title>
          {showGrid && Array.from({ length: 5 }, (_, index) => {
            const x = left + (plotWidth * index) / 4;
            const tick = low + (range * index) / 4;
            return (
              <g key={index}>
                <line stroke="currentColor" strokeOpacity="0.1" x1={x} x2={x} y1={top - 4} y2={height - 8} />
                <text fill="currentColor" fontSize="9" opacity="0.55" textAnchor="middle" x={x} y={height - 1}>{Number(tick.toPrecision(3))}</text>
              </g>
            );
          })}
          {points.map((point, index) => {
            const rowY = top + index * rowHeight;
            const valueX = left + ((point.value - low) / range) * plotWidth;
            const x = Math.min(baseline, valueX);
            const barWidth = Math.max(0, Math.abs(valueX - baseline));
            const barY = rowY + 5;
            return (
              <g key={`${point.label}-${index}`}>
                <text fill="currentColor" fontSize="10" opacity="0.72" textAnchor="end" x={left - 10} y={rowY + 18}>{point.label}</text>
                <motion.rect
                  animate={{ x, width: barWidth }}
                  fill={color}
                  height={rowHeight - safeGap}
                  initial={reduceMotion ? false : { x: baseline, width: 0 }}
                  rx={safeRadius}
                  transition={{ duration: reduceMotion ? 0 : safeDuration, delay: reduceMotion ? 0 : index * 0.045, ease: "easeOut" }}
                  x={baseline}
                  y={barY}
                >
                  <title>{`${point.label}: ${point.value}`}</title>
                </motion.rect>
                {showValues && (
                  <text fill="currentColor" fontSize="9" opacity="0.8" x={point.value >= 0 ? valueX + 6 : valueX - 6} y={rowY + 18} textAnchor={point.value >= 0 ? "start" : "end"}>
                    {point.value}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <details className="reign-plot-inspector"><summary>Inspect source values</summary><div><table aria-label={`${ariaLabel} values`}><thead><tr><th scope="col">Label</th><th scope="col">Value</th></tr></thead><tbody>{points.map((point,index)=><tr key={`${point.label}-${index}`}><th scope="row">{point.label}</th><td>{point.value}</td></tr>)}</tbody></table></div></details>
      <figcaption className="sr-only">{points.map((point) => `${point.label}: ${point.value}`).join(", ")}</figcaption>
      </figure>
    );
  }

  const width = 560;
  const height = 300;
  const left = 42;
  const right = 12;
  const top = 12;
  const bottom = 44;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const low = Math.min(0, ...points.map((point) => point.value));
  const high = Math.max(0, Number.isFinite(maxValue) ? maxValue ?? 0 : 0, ...points.map((point) => point.value));
  const range = high - low || 1;
  const baseline = top + ((high - 0) / range) * plotHeight;
  const step = plotWidth / points.length;
  const barWidth = Math.max(1, step - Math.min(safeGap, step * 0.7));

  return (
    <figure {...figureProps} className={`reign-bar-instrument w-full ${className}`}>
      <svg aria-labelledby={titleId} className="h-auto w-full overflow-visible" role="img" viewBox={`0 0 ${width} ${height}`}>
        <title id={titleId}>{ariaLabel}</title>
        {showGrid && Array.from({ length: 5 }, (_, index) => {
          const y = top + (plotHeight * index) / 4;
          const tick = high - (range * index) / 4;
          return (
            <g key={index}>
              <line stroke="currentColor" strokeOpacity="0.1" x1={left} x2={width - right} y1={y} y2={y} />
              <text fill="currentColor" fontSize="9" opacity="0.55" textAnchor="end" x={left - 7} y={y + 3}>{Number(tick.toPrecision(3))}</text>
            </g>
          );
        })}
        {points.map((point, index) => {
          const valueY = top + ((high - point.value) / range) * plotHeight;
          const y = Math.min(baseline, valueY);
          const barHeight = Math.abs(valueY - baseline);
          const x = left + index * step + (step - barWidth) / 2;
          return (
            <g key={`${point.label}-${index}`}>
              <motion.rect
                animate={{ y, height: barHeight }}
                fill={color}
                initial={reduceMotion ? false : { y: baseline, height: 0 }}
                rx={safeRadius}
                transition={{ duration: reduceMotion ? 0 : safeDuration, delay: reduceMotion ? 0 : index * 0.045, ease: "easeOut" }}
                width={barWidth}
                x={x}
              >
                <title>{`${point.label}: ${point.value}`}</title>
              </motion.rect>
              {showValues && (
                <text fill="currentColor" fontSize="9" opacity="0.8" textAnchor="middle" x={x + barWidth / 2} y={point.value >= 0 ? y - 5 : y + barHeight + 12}>
                  {point.value}
                </text>
              )}
              <text fill="currentColor" fontSize="9" opacity="0.65" textAnchor="middle" x={x + barWidth / 2} y={height - 12}>
                {point.label.length > 10 ? `${point.label.slice(0, 9)}…` : point.label}
              </text>
            </g>
          );
        })}
      </svg>
      <details className="reign-plot-inspector"><summary>Inspect source values</summary><div><table aria-label={`${ariaLabel} values`}><thead><tr><th scope="col">Label</th><th scope="col">Value</th></tr></thead><tbody>{points.map((point,index)=><tr key={`${point.label}-${index}`}><th scope="row">{point.label}</th><td>{point.value}</td></tr>)}</tbody></table></div></details>
      <figcaption className="sr-only">{points.map((point) => `${point.label}: ${point.value}`).join(", ")}</figcaption>
    </figure>
  );
}
