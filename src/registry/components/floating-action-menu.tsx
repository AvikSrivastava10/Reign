"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";

export interface FloatingActionMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface FloatingActionMenuProps extends Omit<ComponentProps<"div">, "children"> {
  items: readonly FloatingActionMenuItem[];
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  positioning?: "fixed" | "absolute";
  direction?: "up" | "down" | "left" | "right";
  label?: string;
  showLabels?: boolean;
  onAction?: (item: FloatingActionMenuItem) => void;
}

const positionClasses = {
  "top-left": "left-6 top-6",
  "top-right": "right-6 top-6",
  "bottom-left": "bottom-6 left-6",
  "bottom-right": "bottom-6 right-6",
} as const;

const menuPositionClasses = {
  up: "bottom-16 right-0 flex-col",
  down: "right-0 top-16 flex-col",
  left: "bottom-0 right-16 flex-row",
  right: "bottom-0 left-16 flex-row",
} as const;

export function FloatingActionMenu({
  items,
  position = "bottom-right",
  positioning = "fixed",
  direction = "up",
  label = "Quick actions",
  showLabels = true,
  onAction,
  className,
  ...props
}: FloatingActionMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    if (!open) return;

    const firstItem = menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)');
    firstItem?.focus();

    const handleOutsidePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => document.removeEventListener("pointerdown", handleOutsidePointer);
  }, [open]);

  const closeAndRestoreFocus = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement) || target.getAttribute("role") !== "menuitem") return;
    const enabledItems = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? [],
    );
    const currentIndex = enabledItems.indexOf(target);
    let nextIndex = currentIndex;

    if (event.key === "ArrowDown" || event.key === "ArrowRight") nextIndex = (currentIndex + 1) % enabledItems.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + enabledItems.length) % enabledItems.length;
    } else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = enabledItems.length - 1;
    else return;

    event.preventDefault();
    enabledItems[nextIndex]?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={`${positioning} z-50 ${positionClasses[position]} ${className ?? ""}`}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          closeAndRestoreFocus();
          return;
        }
        moveFocus(event);
      }}
      {...props}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id={menuId}
            aria-label={label}
            className={`absolute flex gap-2 ${menuPositionClasses[direction]}`}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.92 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            role="menu"
          >
            {items.map((item, index) => (
              <motion.button
                key={item.id}
                aria-label={showLabels ? undefined : item.label}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 bg-slate-900 px-4 text-sm font-medium text-white shadow-xl transition-colors hover:border-[#c6ff7a]/50 hover:text-[#c6ff7a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6ff7a] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none ${
                  showLabels ? "" : "size-11 justify-center px-0"
                }`}
                disabled={item.disabled}
                onClick={() => {
                  item.onSelect?.();
                  onAction?.(item);
                  closeAndRestoreFocus();
                }}
                role="menuitem"
                tabIndex={-1}
                title={showLabels ? undefined : item.label}
                initial={prefersReducedMotion ? false : { opacity: 0, y: direction === "up" ? 6 : -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.14, delay: prefersReducedMotion ? 0 : index * 0.035 }}
                type="button"
              >
                <span aria-hidden="true" className="inline-flex size-5 items-center justify-center">
                  {item.icon ?? item.label.slice(0, 1).toUpperCase()}
                </span>
                {showLabels && <span>{item.label}</span>}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        ref={triggerRef}
        aria-controls={open ? menuId : undefined}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={open ? `Close ${label}` : label}
        className="inline-flex size-14 items-center justify-center rounded-full bg-[#c6ff7a] text-2xl font-light text-[#12200b] shadow-[0_12px_35px_rgba(0,0,0,.32)] transition-colors hover:bg-[#d4ff9b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c6ff7a] motion-reduce:transition-none"
        onClick={() => setOpen((current) => !current)}
        type="button"
        whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
      >
        <span aria-hidden="true">{open ? "x" : "+"}</span>
      </motion.button>
    </div>
  );
}
