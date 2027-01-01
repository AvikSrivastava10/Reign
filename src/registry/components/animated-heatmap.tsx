"use client";
import "./animated-heatmap.css";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { HTMLAttributes } from "react";

export interface HeatmapRow {
  label: string;
  values: readonly number[];
}

export interface AnimatedHeatmapProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  columns: readonly string[];
  rows: readonly HeatmapRow[];
  fromColor?: string;
  toColor?: string;
  showValues?: boolean;
  duration?: number;
  ariaLabel?: string;
}

function colorChannels(color: string, fallback: string): [number, number, number] {
  const normalized = /^#[\da-fA-F]{6}$/.test(color) ? color : fallback;
  return [
    Number.parseInt(normalized.slice(1, 3), 16),
    Number.parseInt(normalized.slice(3, 5), 16),
    Number.parseInt(normalized.slice(5, 7), 16),
  ];
}

function blendColor(from: string, to: string, progress: number): string {
  const start = colorChannels(from, "#172033");
  const end = colorChannels(to, "#60a5fa");
  const channels = start.map((value, index) =>
    Math.round(value + (end[index] - value) * Math.max(0, Math.min(1, progress))),
  );
  return `#${channels.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

export function AnimatedHeatmap({
  columns,
  rows,
  fromColor = "#432176",
  toColor = "#e4ff38",
  showValues = true,
  duration = 0.3,
  ariaLabel = "Activity heatmap",
  className = "",
  ...props
}: AnimatedHeatmapProps) {
  const reducedMotion = useReducedMotion();
  const [inspect, setInspect] = useState(false);
  const bounds = rows.reduce((result, row) => {
    row.values.forEach((value) => {
      if (!Number.isFinite(value)) return;
      result.minimum = Math.min(result.minimum, value);
      result.maximum = Math.max(result.maximum, value);
    });
    return result;
  }, { minimum: Number.POSITIVE_INFINITY, maximum: Number.NEGATIVE_INFINITY });
  const minimum = Number.isFinite(bounds.minimum) ? bounds.minimum : 0;
  const maximum = Number.isFinite(bounds.maximum) ? bounds.maximum : 1;
  const range = maximum - minimum || 1;
  const safeDuration = Number.isFinite(duration) ? Math.max(0, Math.min(2, duration)) : 0.3;

  return (
    <div
      {...props}
      className={`reign-heatmap-matrix w-full overflow-x-auto ${className}`}
    >
      <div className="reign-heatmap-calibration"><span>RANGE {minimum} — {maximum}</span>{!showValues && <button type="button" aria-pressed={inspect} onClick={()=>setInspect(!inspect)}>Reveal cell values</button>}</div>
      <table aria-label={ariaLabel} className="w-full min-w-[520px] border-separate border-spacing-1 text-left text-xs">
        <thead>
          <tr>
            <th className="px-2 py-2 font-medium text-white/50" scope="col">
              <span className="sr-only">{ariaLabel}</span>
            </th>
            {columns.map((column) => (
              <th className="px-2 py-2 text-center font-medium text-white/55" key={column} scope="col">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th className="max-w-28 truncate px-2 py-2 font-medium text-white/65" scope="row">{row.label}</th>
              {columns.map((column, columnIndex) => {
                const value = Number.isFinite(row.values[columnIndex]) ? row.values[columnIndex] : 0;
                const intensity = (value - minimum) / range;
                const cellColor = blendColor(fromColor, toColor, intensity);
                const linear = colorChannels(cellColor, "#432176").map(channel => {const value=channel/255; return value<=.04045 ? value/12.92 : ((value+.055)/1.055)**2.4;});
                const luminance = .2126*linear[0]+.7152*linear[1]+.0722*linear[2];
                return (
                  <td
                    aria-label={`${row.label}, ${column}: ${value}`}
                    className="p-0.5"
                    key={`${row.label}-${column}`}
                  >
                    <motion.div
                      animate={{ backgroundColor: cellColor }}
                      className="flex min-h-8 items-center justify-center rounded-md px-1 text-[11px] font-medium"
                      initial={false}
                      style={{ color: luminance > .179 ? "#000000" : "#ffffff" }}
                      title={`${row.label} · ${column}: ${value}`}
                      transition={{ duration: reducedMotion ? 0 : safeDuration }}
                    >
                      {showValues || inspect ? value : <span className="sr-only">{value}</span>}
                    </motion.div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
