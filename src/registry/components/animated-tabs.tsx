"use client";

import { motion, useReducedMotion } from "motion/react";
import type { HTMLAttributes, KeyboardEventHandler, ReactNode } from "react";
import { useId, useState } from "react";
import "./animated-tabs.css";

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
    <div {...props} className={`reign-tabs ${className}`} data-variant={variant}>
      <div
        aria-label={ariaLabel}
        className="reign-tabs-rail"
        onKeyDown={handleKeyDown}
        role="tablist"
      >
        {items.map((item, index) => {
          const selected = item.value === activeItem.value;
          return (
            <button
              aria-controls={`${instanceId}-panel`}
              aria-selected={selected}
              className="reign-tabs-trigger"
              id={`${instanceId}-tab-${index}`}
              key={item.value}
              onClick={() => select(item.value)}
              role="tab"
              tabIndex={selected ? 0 : -1}
              type="button"
            >
              <span className="reign-tabs-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>


      <motion.div
        aria-labelledby={`${instanceId}-tab-${activeIndex}`}
        className="reign-tabs-panel"
        id={`${instanceId}-panel`}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        role="tabpanel"
        tabIndex={0}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.18 }}
      >
        {activeItem.content}
      </motion.div>

    </div>
  );
}
