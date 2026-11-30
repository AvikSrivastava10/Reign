"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { createPortal } from "react-dom";
import type { ComponentProps, KeyboardEvent } from "react";
import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";

export interface CommandPaletteItem {
  id: string;
  label: string;
  description?: string;
  keywords?: string;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface CommandPaletteProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  items: readonly CommandPaletteItem[];
  placeholder?: string;
  emptyMessage?: string;
  triggerLabel?: string;
  shortcut?: boolean;
  onSelect?: (item: CommandPaletteItem) => void;
}

function findEnabledIndex(items: readonly CommandPaletteItem[], currentIndex: number, direction: 1 | -1): number {
  if (items.length === 0) return -1;
  const start = currentIndex < 0 ? (direction === 1 ? -1 : 0) : currentIndex;

  for (let step = 1; step <= items.length; step += 1) {
    const index = (start + direction * step + items.length) % items.length;
    if (!items[index].disabled) return index;
  }
  return -1;
}

function subscribeToNothing() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

export function CommandPalette({
  emptyMessage = "No matching commands.",
  items,
  onSelect,
  placeholder = "Search commands...",
  shortcut = true,
  triggerLabel = "Search commands",
  className = "",
  ...wrapperProps
}: CommandPaletteProps) {
  const reduceMotion = useReducedMotion();
  const paletteId = useId();
  const inputId = `${paletteId}-search`;
  const listId = `${paletteId}-results`;
  const [isOpen, setIsOpen] = useState(false);
  const portalReady = useSyncExternalStore(subscribeToNothing, getClientSnapshot, getServerSnapshot);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const filteredItems = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    if (!search) return items;
    return items.filter((item) => (
      `${item.label} ${item.description ?? ""} ${item.keywords ?? ""}`
        .toLocaleLowerCase()
        .includes(search)
    ));
  }, [items, query]);
  const requestedIndex = filteredItems.length === 0
    ? -1
    : Math.min(activeIndex, filteredItems.length - 1);
  const selectedIndex = requestedIndex < 0 || !filteredItems[requestedIndex].disabled
    ? requestedIndex
    : findEnabledIndex(filteredItems, requestedIndex, 1);

  const openPalette = useCallback((focusOrigin?: HTMLElement | null) => {
    if (isOpen) return;
    const activeElement = document.activeElement;
    previousFocus.current = focusOrigin
      ?? (activeElement instanceof HTMLElement && activeElement !== document.body ? activeElement : trigger.current);
    setQuery("");
    setActiveIndex(0);
    setIsOpen(true);
  }, [isOpen]);

  const closePalette = useCallback((restoreFocus: boolean) => {
    setIsOpen(false);
    setQuery("");
    setActiveIndex(0);
    if (restoreFocus) {
      const target = previousFocus.current ?? trigger.current;
      window.requestAnimationFrame(() => target?.focus());
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    input.current?.focus();
  }, [isOpen, portalReady]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!shortcut) return;

    function handleShortcut(event: globalThis.KeyboardEvent) {
      if (event.defaultPrevented) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openPalette();
      }
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [openPalette, shortcut]);

  function selectItem(item: CommandPaletteItem) {
    if (item.disabled) return;
    item.onSelect?.();
    onSelect?.(item);
    closePalette(true);
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closePalette(true);
      return;
    }

    if (event.key !== "Tab") return;
    const focusable = dialog.current?.querySelectorAll<HTMLElement>("[data-palette-focusable]");
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex(findEnabledIndex(filteredItems, selectedIndex, event.key === "ArrowDown" ? 1 : -1));
    } else if (event.key === "Home" && filteredItems.length > 0) {
      event.preventDefault();
      setActiveIndex(findEnabledIndex(filteredItems, -1, 1));
    } else if (event.key === "End" && filteredItems.length > 0) {
      event.preventDefault();
      setActiveIndex(findEnabledIndex(filteredItems, 0, -1));
    } else if (event.key === "Enter" && selectedIndex >= 0) {
      event.preventDefault();
      selectItem(filteredItems[selectedIndex]);
    }
  }

  return (
    <div
      {...wrapperProps}
      className={`inline-flex flex-col items-center gap-3 ${className}`}
    >
      <button
        className="inline-flex min-h-12 items-center gap-4 rounded-full border border-white/15 bg-white/[0.045] px-5 text-sm font-medium text-white shadow-lg shadow-black/10 transition-colors hover:border-white/25 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b5f36d] motion-reduce:transition-none"
        onClick={() => openPalette(trigger.current)}
        ref={trigger}
        type="button"
      >
        <span className="flex items-center gap-3">
          <svg aria-hidden="true" className="h-4 w-4 text-white/55" fill="none" viewBox="0 0 16 16">
            <circle cx="7" cy="7" r="4.25" stroke="currentColor" strokeWidth="1.5" />
            <path d="m10.25 10.25 3 3" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
          </svg>
          {triggerLabel}
        </span>
        {shortcut && (
          <kbd className="rounded-md border border-white/10 bg-white/[0.06] px-2 py-1 font-mono text-[10px] text-white/55">
            Ctrl / ⌘ K
          </kbd>
        )}
      </button>
      {portalReady && createPortal(
        <AnimatePresence>
          {isOpen && (
            <motion.div
              animate={{ opacity: 1 }}
              className="fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto bg-black/65 px-4 pb-8 pt-[min(18vh,8rem)] backdrop-blur-sm"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) closePalette(true);
              }}
              transition={{ duration: reduceMotion ? 0 : 0.16 }}
            >
              <motion.div
                animate={{ opacity: 1, scale: 1, y: 0 }}
                aria-labelledby={`${paletteId}-title`}
                aria-modal="true"
                className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-slate-950 text-white shadow-2xl shadow-black/50"
                initial={{ opacity: 0, scale: 0.98, y: -8 }}
                onKeyDown={handleDialogKeyDown}
                ref={dialog}
                role="dialog"
                transition={{ duration: reduceMotion ? 0 : 0.16, ease: "easeOut" }}
              >
                <h2 className="sr-only" id={`${paletteId}-title`}>Command palette</h2>
                <div className="flex items-center gap-3 border-b border-white/10 px-5">
                  <label className="sr-only" htmlFor={inputId}>Search commands</label>
                  <svg aria-hidden="true" className="h-5 w-5 shrink-0 text-white/45" fill="none" viewBox="0 0 20 20">
                    <circle cx="8.5" cy="8.5" r="5.75" stroke="currentColor" strokeWidth="1.5" />
                    <path d="m13 13 4 4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
                  </svg>
                  <input
                    aria-activedescendant={selectedIndex >= 0 ? `${listId}-option-${selectedIndex}` : undefined}
                    aria-autocomplete="list"
                    aria-controls={listId}
                    aria-expanded="true"
                    autoComplete="off"
                    className="min-w-0 flex-1 bg-transparent py-5 text-sm outline-none placeholder:text-white/35"
                    data-palette-focusable
                    id={inputId}
                    onChange={(event) => {
                      setQuery(event.currentTarget.value);
                      setActiveIndex(0);
                    }}
                    onKeyDown={handleInputKeyDown}
                    placeholder={placeholder}
                    ref={input}
                    role="combobox"
                    type="text"
                    value={query}
                  />
                  <button
                    aria-label="Close command palette"
                    className="rounded-md border border-white/10 px-2 py-1 font-mono text-[10px] text-white/45 hover:text-white focus-visible:outline-2 focus-visible:outline-[#b5f36d]"
                    data-palette-focusable
                    onClick={() => closePalette(true)}
                    type="button"
                  >
                    Esc
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto p-2">
                  <p aria-live="polite" className="px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">
                    {filteredItems.length} {filteredItems.length === 1 ? "command" : "commands"}
                  </p>
                  {filteredItems.length > 0 ? (
                    <ul className="m-0 list-none p-0" id={listId} role="listbox">
                      {filteredItems.map((item, index) => (
                        <li key={item.id} role="none">
                          <button
                            aria-selected={index === selectedIndex}
                            className={`flex w-full items-center justify-between gap-4 rounded-xl px-3 py-3 text-left transition-colors motion-reduce:transition-none ${
                              index === selectedIndex ? "bg-white/[0.09]" : "hover:bg-white/[0.06]"
                            } ${item.disabled ? "cursor-not-allowed opacity-45" : ""}`}
                            data-palette-focusable={!item.disabled || undefined}
                            disabled={item.disabled}
                            id={`${listId}-option-${index}`}
                            onClick={() => selectItem(item)}
                            onMouseMove={() => {
                              if (!item.disabled) setActiveIndex(index);
                            }}
                            role="option"
                            type="button"
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium text-white">{item.label}</span>
                              {item.description && (
                                <span className="mt-1 block truncate text-xs text-white/45">{item.description}</span>
                              )}
                            </span>
                            {index === selectedIndex && !item.disabled && (
                              <span className="shrink-0 font-mono text-[10px] text-white/35">Enter</span>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-3 py-8 text-center text-sm text-white/50">{emptyMessage}</p>
                  )}
                </div>
                <div className="flex items-center gap-4 border-t border-white/10 px-5 py-3 text-[10px] text-white/40">
                  <span><kbd className="font-mono">↑</kbd> <kbd className="font-mono">↓</kbd> to navigate</span>
                  <span><kbd className="font-mono">↵</kbd> to select</span>
                  <span><kbd className="font-mono">Esc</kbd> to close</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
      {shortcut && (
        <span className="text-[11px] text-white/40">Press Ctrl / ⌘ K to open</span>
      )}
    </div>
  );
}
