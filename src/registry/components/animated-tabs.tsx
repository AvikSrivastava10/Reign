"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { HTMLAttributes, KeyboardEventHandler, ReactNode } from "react";
import { useId, useState } from "react";

export interface AnimatedTabItem {
  value: string;
  label: string;
  content: ReactNode;
}

export interface AnimatedTabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onKeyDown"> {
  items?: readonly AnimatedTabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  ariaLabel?: string;
  variant?: "pill" | "underline";
  onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
}

const defaultItems: readonly AnimatedTabItem[] = [
  { value: "overview", label: "Overview", content: "A focused view of the details that matter most." },
  { value: "activity", label: "Activity", content: "Recent changes, grouped and easy to scan." },
  { value: "settings", label: "Settings", content: "Tune this workspace to fit your workflow." },
];

export function AnimatedTabs({
  items = defaultItems,
  value,
  defaultValue,
  onValueChange,
  ariaLabel = "Content sections",
  className = "",
  onKeyDown,
  variant = "pill",
  ...props
}: AnimatedTabsProps) {
  const reduceMotion = useReducedMotion();
  const instanceId = useId();
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue ?? items[0]?.value ?? "");
  const activeValue = value ?? uncontrolledValue;
  const activeIndex = Math.max(0, items.findIndex((item) => item.value === activeValue));
  const activeItem = items[activeIndex];

  if (!activeItem) return null;

  function select(valueToSelect: string) {
    if (value === undefined) setUncontrolledValue(valueToSelect);
    onValueChange?.(valueToSelect);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const nextIndex = event.key === "Home"
      ? 0
      : event.key === "End"
        ? items.length - 1
        : (activeIndex + (event.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
    const nextItem = items[nextIndex];
    if (nextItem) {
      select(nextItem.value);
      event.currentTarget.ownerDocument.getElementById(`${instanceId}-tab-${nextIndex}`)?.focus();
    }
  }

  return (
    <div {...props} className={`w-full ${className}`}>
      <div
        aria-label={ariaLabel}
        className={`relative flex w-fit max-w-full gap-1 ${variant === "underline" ? "border-b border-white/15" : "rounded-xl border border-white/10 bg-white/5 p-1"}`}
        onKeyDown={handleKeyDown}
        role="tablist"
      >
        {items.map((item, index) => {
          const selected = item.value === activeItem.value;
          return (
            <button
              aria-controls={`${instanceId}-panel`}
              aria-selected={selected}
              className={`relative isolate min-h-10 rounded-lg px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 ${
                selected ? "text-slate-950" : "text-slate-300 hover:text-white"
              } ${variant === "underline" ? "rounded-none" : ""}`}
              id={`${instanceId}-tab-${index}`}
              key={item.value}
              onClick={() => select(item.value)}
              role="tab"
              tabIndex={selected ? 0 : -1}
              type="button"
            >
              {selected && (
                <motion.span
                  aria-hidden="true"
                  className={`absolute inset-0 -z-10 ${variant === "pill" ? "rounded-lg bg-lime-300" : "top-auto h-0.5 bg-lime-300"}`}
                  layoutId={`${instanceId}-indicator`}
                  transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence initial={false} mode="wait">
        <motion.div
          aria-labelledby={`${instanceId}-tab-${activeIndex}`}
          className="mt-4 rounded-xl border border-white/10 bg-slate-950/70 p-5 text-sm leading-relaxed text-slate-300"
          id={`${instanceId}-panel`}
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          key={activeItem.value}
          role="tabpanel"
          tabIndex={0}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: reduceMotion ? 0 : 0.18 }}
        >
          {activeItem.content}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
