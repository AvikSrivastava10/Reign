"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import type { OutputHTMLAttributes } from "react";
import { useEffect, useMemo } from "react";

export interface AnimatedCounterProps extends OutputHTMLAttributes<HTMLOutputElement> {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  ariaLabel?: string;
}

export function AnimatedCounter({
  value,
  duration = 1.2,
  prefix = "",
  suffix = "",
  decimals = 0,
  ariaLabel,
  className = "",
  ...props
}: AnimatedCounterProps) {
  const reduceMotion = useReducedMotion();
  const safeValue = Number.isFinite(value) ? value : 0;
  const safeDecimals = Number.isFinite(decimals) ? Math.max(0, Math.min(Math.floor(decimals), 6)) : 0;
  const formatter = useMemo(
    () => new Intl.NumberFormat(undefined, {
      minimumFractionDigits: safeDecimals,
      maximumFractionDigits: safeDecimals,
    }),
    [safeDecimals],
  );
  const count = useMotionValue(reduceMotion ? safeValue : 0);
  const displayedValue = useTransform(count, (current) => formatter.format(current));

  useEffect(() => {
    if (reduceMotion) {
      count.set(safeValue);
      return;
    }

    const animation = animate(count, safeValue, {
      duration: Number.isFinite(duration) ? Math.max(0, duration) : 1.2,
      ease: "easeOut",
    });
    return () => animation.stop();
  }, [count, duration, reduceMotion, safeValue]);

  return (
    <output
      {...props}
      aria-label={ariaLabel ?? `${prefix}${formatter.format(safeValue)}${suffix}`}
      className={className}
    >
      <span aria-hidden="true">{prefix}</span>
      <motion.span aria-hidden="true">{displayedValue}</motion.span>
      <span aria-hidden="true">{suffix}</span>
    </output>
  );
}
