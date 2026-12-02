"use client";

import { motion, useReducedMotion } from "motion/react";
import type { HTMLAttributes } from "react";

export interface ProgressRingProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  valueColor?: string;
  label?: string;
  showValue?: boolean;
  indeterminate?: boolean;
  speed?: number;
}

export function ProgressRing({
  value = 64,
  size = 88,
  strokeWidth = 7,
  color = "#c6ff7a",
  trackColor = "rgba(255,255,255,0.12)",
  valueColor = "#ffffff",
  label = "Progress",
  showValue = true,
  indeterminate = false,
  speed = 1.4,
  className = "",
  ...divProps
}: ProgressRingProps) {
  const reduceMotion = useReducedMotion();
  const diameter = Number.isFinite(size) ? Math.min(240, Math.max(32, size)) : 88;
  const stroke = Number.isFinite(strokeWidth)
    ? Math.min(diameter / 2, Math.max(1, strokeWidth))
    : 7;
  const progress = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
  const cycle = Number.isFinite(speed) ? Math.min(5, Math.max(0.6, speed)) : 1.4;
  const center = diameter / 2;
  const radius = (diameter - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const valueText = `${Math.round(progress)}%`;

  return (
    <div
      {...divProps}
      aria-label={label}
      aria-valuemax={indeterminate ? undefined : 100}
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuenow={indeterminate ? undefined : progress}
      aria-valuetext={indeterminate ? "In progress" : valueText}
      className={`relative inline-grid shrink-0 place-items-center ${className}`}
      role="progressbar"
      style={{ height: diameter, width: diameter, ...divProps.style }}
    >
      <svg aria-hidden="true" className="-rotate-90" height={diameter} viewBox={`0 0 ${diameter} ${diameter}`} width={diameter}>
        <circle cx={center} cy={center} fill="none" r={radius} stroke={trackColor} strokeWidth={stroke} />
        <motion.circle
          animate={{
            strokeDashoffset: indeterminate
              ? [circumference * 0.72, circumference * 1.38, circumference * 0.72]
              : circumference * (1 - progress / 100),
          }}
          cx={center}
          cy={center}
          fill="none"
          initial={false}
          r={radius}
          stroke={color}
          strokeDasharray={indeterminate ? `${circumference * 0.28} ${circumference}` : circumference}
          strokeLinecap="round"
          strokeWidth={stroke}
          transition={indeterminate && !reduceMotion
            ? { duration: cycle, ease: "easeInOut", repeat: Infinity }
            : { duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
        />
      </svg>
      {showValue && !indeterminate && (
        <span aria-hidden="true" className="absolute text-sm font-semibold tabular-nums" style={{ color: valueColor }}>
          {valueText}
        </span>
      )}
    </div>
  );
}
