"use client";

import { motion, useReducedMotion } from "motion/react";
import type { HTMLAttributes, ReactNode } from "react";
import { useId, useState } from "react";

export interface AnimatedAccordionItem {
  id: string;
  title: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface AnimatedAccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  items?: readonly AnimatedAccordionItem[];
  title?: string;
  children?: ReactNode;
  mode?: "single" | "multiple";
  defaultOpen?: boolean;
  defaultOpenItems?: readonly string[];
  openItems?: readonly string[];
  onOpenChange?: (openItems: readonly string[]) => void;
}

export function AnimatedAccordion({
  items,
  title = "Details",
  children,
  mode = "single",
  defaultOpen = false,
  defaultOpenItems,
  openItems: controlledOpenItems,
  onOpenChange,
  className = "",
  ...props
}: AnimatedAccordionProps) {
  const reduceMotion = useReducedMotion();
  const instanceId = useId();
  const accordionItems = items?.length
    ? items
    : [{ id: "default", title, content: children ?? null }];
  const requestedOpenItems = defaultOpenItems ?? (defaultOpen ? accordionItems.map((item) => item.id) : []);
  const itemIds = new Set(accordionItems.map((item) => item.id));
  const initialOpenItems = requestedOpenItems.filter((itemId) => itemIds.has(itemId));
  const [openItems, setOpenItems] = useState<ReadonlySet<string>>(() => new Set(initialOpenItems));
  const currentOpenItems = (controlledOpenItems ?? [...openItems]).filter((id) => itemIds.has(id));
  const activeOpenItems = new Set(mode === "single" ? currentOpenItems.slice(0, 1) : currentOpenItems);

  function toggleItem(itemId: string) {
    const nextOpenItems = new Set(activeOpenItems);
    if (nextOpenItems.has(itemId)) {
      nextOpenItems.delete(itemId);
    } else if (mode === "single") {
      nextOpenItems.clear();
      nextOpenItems.add(itemId);
    } else {
      nextOpenItems.add(itemId);
    }
    if (controlledOpenItems === undefined) setOpenItems(nextOpenItems);
    onOpenChange?.([...nextOpenItems]);
  }

  return (
    <div {...props} className={`w-full max-w-xl overflow-hidden rounded-xl border border-white/10 bg-slate-950 text-white ${className}`}>
      {accordionItems.map((item, index) => {
        const open = activeOpenItems.has(item.id);
        const triggerId = `${instanceId}-trigger-${index}`;
        const panelId = `${instanceId}-panel-${index}`;

        return (
          <section className={index === 0 ? "" : "border-t border-white/10"} key={item.id}>
            <h3 className="m-0">
              <button
                aria-controls={panelId}
                aria-expanded={open}
                className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-3 text-left text-sm font-medium hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={item.disabled}
                id={triggerId}
                onClick={() => toggleItem(item.id)}
                type="button"
              >
                {item.title}
                <motion.span
                  aria-hidden="true"
                  animate={{ rotate: open ? 225 : 45 }}
                  className="h-2 w-2 shrink-0 border-b border-r border-blue-300"
                  transition={{ duration: reduceMotion ? 0 : 0.18 }}
                />
              </button>
            </h3>
            <motion.div
              aria-hidden={!open}
              aria-labelledby={triggerId}
              className="grid"
              id={panelId}
              inert={!open}
              initial={false}
              animate={{ gridTemplateRows: open ? "1fr" : "0fr" }}
              role="region"
              transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeInOut" }}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="border-t border-white/10 px-5 py-4 text-sm leading-relaxed text-slate-300">
                  {item.content}
                </div>
              </div>
            </motion.div>
          </section>
        );
      })}
    </div>
  );
}
