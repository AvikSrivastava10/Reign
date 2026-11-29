"use client";

import { motion, useReducedMotion } from "motion/react";
import type { HTMLAttributes } from "react";

export interface ProgressLoaderProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  label?: string;
  color?: string;
  showValue?: boolean;
}

export function ProgressLoader({
  value,
  label = "Progress",
  color = "#c6ff7a",
  showValue = true,
  className = "",
  ...props
}: ProgressLoaderProps) {
  const reduceMotion = useReducedMotion();
  const safeValue = Number.isFinite(value) ? Math.max(0, Math.min(value, 100)) : 0;

  return (
    <div {...props} className={`w-full max-w-lg ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-4 text-sm text-slate-200">
        <span>{label}</span>
        {showValue && <span aria-hidden="true" className="font-mono text-xs text-slate-400">{Math.round(safeValue)}%</span>}
      </div>
      <div
        aria-label={label}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={safeValue}
        aria-valuetext={`${Math.round(safeValue)}%`}
        className="h-2 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
      >
        <motion.div
          aria-hidden="true"
          className="h-full rounded-full"
          initial={reduceMotion ? false : { width: 0 }}
          animate={{ width: `${safeValue}%` }}
          style={{ backgroundColor: color }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.35, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
