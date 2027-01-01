"use client";
import "./animated-metric-card.css";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import type { ComponentProps, ReactNode } from "react";
import { useEffect, useMemo, useSyncExternalStore } from "react";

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

export type MetricFormat = "number" | "currency" | "percent" | "compact";

export interface AnimatedMetricCardProps extends ComponentProps<"article"> {
  title: string;
  value: number;
  description?: string;
  change?: number;
  trend?: "positive" | "negative" | "neutral";
  format?: MetricFormat;
  currency?: string;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  icon?: ReactNode;
  detail?: ReactNode;
}

function safeCurrency(value: string) {
  return /^[A-Z]{3}$/.test(value) ? value : "USD";
}

export function AnimatedMetricCard({
  title,
  detail,
  value,
  description,
  change,
  trend,
  format = "number",
  currency = "USD",
  duration = 1.1,
  decimals = 0,
  prefix = "",
  suffix = "",
  icon,
  className = "",
  ...articleProps
}: AnimatedMetricCardProps) {
  const reduceMotion = useReducedMotionPreference();
  const safeValue = Number.isFinite(value) ? value : 0;
  const safeDecimals = Number.isFinite(decimals) ? Math.min(6, Math.max(0, Math.floor(decimals))) : 0;
  const safeDuration = Number.isFinite(duration) ? Math.min(8, Math.max(0, duration)) : 1.1;
  const formatter = useMemo(() => {
    const options: Intl.NumberFormatOptions = {
      minimumFractionDigits: safeDecimals,
      maximumFractionDigits: safeDecimals,
    };
    if (format === "currency") {
      options.style = "currency";
      options.currency = safeCurrency(currency);
    } else if (format === "percent") {
      options.style = "percent";
    } else if (format === "compact") {
      options.notation = "compact";
      options.maximumFractionDigits = Math.min(1, safeDecimals);
    }
    return new Intl.NumberFormat(undefined, options);
  }, [currency, format, safeDecimals]);
  const count = useMotionValue(reduceMotion ? safeValue : 0);
  const displayedValue = useTransform(count, (current) =>
    formatter.format(format === "percent" ? current / 100 : current),
  );

  useEffect(() => {
    if (reduceMotion) {
      count.set(safeValue);
      return;
    }
    const animation = animate(count, safeValue, { duration: safeDuration, ease: "easeOut" });
    return () => animation.stop();
  }, [count, reduceMotion, safeDuration, safeValue]);

  const changeTrend = trend ?? (change === undefined || change === 0 ? "neutral" : change > 0 ? "positive" : "negative");
  const trendColor = changeTrend === "positive"
    ? "text-emerald-300"
    : changeTrend === "negative"
      ? "text-rose-300"
      : "text-slate-400";
  const formattedChange = change === undefined || !Number.isFinite(change)
    ? null
    : new Intl.NumberFormat(undefined, { maximumFractionDigits: 1, signDisplay: "always" }).format(change);

  return (
    <article
      {...articleProps}
      className={`reign-metric-placard w-full max-w-sm rounded-2xl border border-white/10 bg-slate-950 p-5 text-left text-slate-100 shadow-xl shadow-black/20 ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-400">{title}</p>
          {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
        </div>
        {icon && <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-blue-200">{icon}</span>}
      </div>
      <div className="mt-7 flex flex-wrap items-baseline gap-1 text-4xl font-semibold tracking-tight tabular-nums">
        <span aria-hidden="true">
          {prefix}<motion.span>{displayedValue}</motion.span>{suffix}
        </span>
        <output className="sr-only" aria-label={`${title}: ${prefix}${formatter.format(format === "percent" ? safeValue / 100 : safeValue)}${suffix}`}>
          {formatter.format(format === "percent" ? safeValue / 100 : safeValue)}
        </output>
      </div>
      {formattedChange !== null && (
        <p className={`mt-3 text-xs ${trendColor}`}>
          <span aria-hidden="true">{changeTrend === "positive" ? "↗" : changeTrend === "negative" ? "↘" : "→"} </span>
          <span>{formattedChange}%</span>
          <span className="ml-1 text-slate-500">from previous period</span>
        </p>
      )}
      {detail && <details className="reign-metric-context"><summary>Inspect metric</summary><div>{detail}</div></details>}
    </article>
  );
}
