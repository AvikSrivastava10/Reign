"use client";

import { motion, useReducedMotion } from "motion/react";
import type { HTMLAttributes, ReactNode } from "react";
import { useId, useState } from "react";
import "./animated-accordion.css";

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
    <div {...props} className={`reign-sheets ${className}`}>
      {accordionItems.map((item, index) => {
        const open = activeOpenItems.has(item.id);
        const triggerId = `${instanceId}-trigger-${index}`;
        const panelId = `${instanceId}-panel-${index}`;

        return (
          <section className="reign-sheet" data-open={open} key={item.id}>
            <h3 className="m-0">
              <button
                aria-controls={panelId}
                aria-expanded={open}
                className="reign-sheet-trigger"
                disabled={item.disabled}
                id={triggerId}
                onClick={() => toggleItem(item.id)}
                type="button"
              >
                <span className="reign-sheet-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <span className="reign-sheet-title">{item.title}</span>
                <span className="reign-sheet-latch" aria-hidden="true">{open ? "−" : "+"}</span>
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
                <div className="reign-sheet-content">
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
