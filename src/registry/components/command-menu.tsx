"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

export interface CommandMenuItem {
  id: string;
  label: string;
  description?: string;
  keywords?: string;
  group?: string;
  separatorBefore?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface CommandMenuProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  items: readonly CommandMenuItem[];
  trigger?: ReactNode;
  triggerLabel?: string;
  placeholder?: string;
  emptyMessage?: string;
  onSelect?: (item: CommandMenuItem) => void;
}

function findEnabledIndex(items: readonly CommandMenuItem[], currentIndex: number, direction: 1 | -1): number {
  if (items.length === 0) return -1;
  const start = currentIndex < 0 ? (direction === 1 ? -1 : 0) : currentIndex;

  for (let step = 1; step <= items.length; step += 1) {
    const index = (start + direction * step + items.length) % items.length;
    if (!items[index].disabled) return index;
  }
  return -1;
}

export function CommandMenu({
  items,
  trigger,
  triggerLabel = "Open commands",
  placeholder = "Filter commands...",
  emptyMessage = "No matching commands.",
  onSelect,
  className = "",
  ...wrapperProps
}: CommandMenuProps) {
  const reduceMotion = useReducedMotion();
  const instanceId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapper = useRef<HTMLDivElement>(null);
  const triggerButton = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const optionRefs = useRef(new Map<number, HTMLButtonElement>());
  const listId = `${instanceId}-options`;
  const inputId = `${instanceId}-search`;

  const filteredItems = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    if (!search) return items;
    return items.filter((item) => (
      `${item.label} ${item.description ?? ""} ${item.keywords ?? ""} ${item.group ?? ""}`
        .toLocaleLowerCase()
        .includes(search)
    ));
  }, [items, query]);
  const requestedIndex = filteredItems.length === 0 ? -1 : Math.min(activeIndex, filteredItems.length - 1);
  const selectedIndex = requestedIndex < 0 || !filteredItems[requestedIndex].disabled
    ? requestedIndex
    : findEnabledIndex(filteredItems, requestedIndex, 1);

  useEffect(() => {
    if (!isOpen) return;
    searchInput.current?.focus();

    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !wrapper.current?.contains(event.target)) {
        setIsOpen(false);
        setQuery("");
        setActiveIndex(0);
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [isOpen]);

  useEffect(() => {
    optionRefs.current.get(selectedIndex)?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  function closeMenu(restoreFocus: boolean) {
    setIsOpen(false);
    setQuery("");
    setActiveIndex(0);
    if (restoreFocus) window.requestAnimationFrame(() => triggerButton.current?.focus());
  }

  function selectItem(item: CommandMenuItem) {
    if (item.disabled) return;
    item.onSelect?.();
    onSelect?.(item);
    closeMenu(true);
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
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

  const groupedItems = filteredItems.reduce<Array<{ group?: string; items: Array<{ item: CommandMenuItem; index: number }> }>>(
    (groups, item, index) => {
      const currentGroup = groups[groups.length - 1];
      if (!currentGroup || currentGroup.group !== item.group || item.separatorBefore) {
        groups.push({ group: item.group, items: [] });
      }
      groups[groups.length - 1].items.push({ item, index });
      return groups;
    },
    [],
  );

  return (
    <div {...wrapperProps} className={`relative inline-flex flex-col items-start ${className}`} ref={wrapper}>
      <button
        aria-controls={isOpen ? `${instanceId}-dialog` : undefined}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="inline-flex min-h-11 items-center gap-3 rounded-xl border border-white/15 bg-white/[0.045] px-4 text-sm font-medium text-white shadow-lg shadow-black/10 transition-colors hover:border-white/25 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b5f36d] motion-reduce:transition-none"
        onClick={() => {
          setQuery("");
          setActiveIndex(0);
          setIsOpen((open) => !open);
        }}
        ref={triggerButton}
        type="button"
      >
        {trigger ?? triggerLabel}
        <span aria-hidden="true" className="text-xs text-white/45">⌘</span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            animate={{ opacity: 1, scale: 1, y: 0 }}
            aria-label={triggerLabel}
            className="absolute left-0 top-full z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-white/10 bg-slate-950 text-white shadow-2xl shadow-black/40"
            exit={{ opacity: 0, scale: 0.98, y: -4 }}
            id={`${instanceId}-dialog`}
            initial={{ opacity: 0, scale: 0.98, y: -6 }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeMenu(true);
                return;
              }
              if (
                (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Home" || event.key === "End")
                && event.target !== searchInput.current
              ) {
                event.preventDefault();
                const direction = event.key === "ArrowUp" || event.key === "End" ? -1 : 1;
                const nextIndex = event.key === "Home"
                  ? findEnabledIndex(filteredItems, -1, 1)
                  : event.key === "End"
                    ? findEnabledIndex(filteredItems, 0, -1)
                    : findEnabledIndex(filteredItems, selectedIndex, direction);
                setActiveIndex(nextIndex);
                searchInput.current?.focus();
              }
            }}
            role="dialog"
            transition={{ duration: reduceMotion ? 0 : 0.14, ease: "easeOut" }}
          >
            <div className="border-b border-white/10 px-4">
              <label className="sr-only" htmlFor={inputId}>Filter commands</label>
              <input
                aria-activedescendant={selectedIndex >= 0 ? `${listId}-option-${selectedIndex}` : undefined}
                aria-autocomplete="list"
                aria-controls={listId}
                aria-expanded="true"
                autoComplete="off"
                className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-white/35"
                id={inputId}
                onChange={(event) => {
                  setQuery(event.currentTarget.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder={placeholder}
                ref={searchInput}
                role="combobox"
                type="text"
                value={query}
              />
            </div>
            <div className="max-h-72 overflow-y-auto p-2">
              {filteredItems.length > 0 ? (
                <div aria-label="Commands" className="space-y-1" id={listId} role="listbox">
                  {groupedItems.map((group, groupIndex) => (
                    <div
                      aria-label={group.group}
                      className={groupIndex === 0 ? "" : "border-t border-white/10 pt-2"}
                      key={`${group.group ?? "commands"}-${groupIndex}`}
                      role={group.group ? "group" : undefined}
                    >
                      {group.group && (
                        <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">
                          {group.group}
                        </p>
                      )}
                      {group.items.map(({ item, index }) => (
                        <button
                          aria-selected={index === selectedIndex}
                          className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors motion-reduce:transition-none ${
                            index === selectedIndex ? "bg-white/[0.09]" : "hover:bg-white/[0.06]"
                          } ${item.disabled ? "cursor-not-allowed opacity-45" : ""}`}
                          disabled={item.disabled}
                          id={`${listId}-option-${index}`}
                          key={item.id}
                          onClick={() => selectItem(item)}
                          onMouseMove={() => {
                            if (!item.disabled) setActiveIndex(index);
                          }}
                          ref={(node) => {
                            if (node) optionRefs.current.set(index, node);
                            else optionRefs.current.delete(index);
                          }}
                          role="option"
                          type="button"
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{item.label}</span>
                            {item.description && (
                              <span className="mt-1 block truncate text-xs text-white/45">{item.description}</span>
                            )}
                          </span>
                          {index === selectedIndex && !item.disabled && (
                            <span aria-hidden="true" className="shrink-0 font-mono text-[10px] text-white/35">Enter</span>
                          )}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="m-0 px-3 py-6 text-center text-sm text-white/50">{emptyMessage}</p>
              )}
            </div>
            <div className="border-t border-white/10 px-3 py-2 text-[10px] text-white/35">
              Use ↑ ↓ to navigate · Enter to select · Esc to close
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
