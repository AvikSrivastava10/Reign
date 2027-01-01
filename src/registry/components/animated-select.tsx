"use client";
import "./animated-select.css";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

export interface AnimatedSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface AnimatedSelectProps {
  label: string;
  options: readonly AnimatedSelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
  triggerClassName?: string;
}

export function findNextEnabledOption(
  options: readonly AnimatedSelectOption[],
  currentIndex: number,
  direction: 1 | -1,
): number {
  if (options.length === 0) return -1;
  const startIndex = currentIndex < 0 && direction < 0 ? 0 : currentIndex;
  for (let step = 0; step < options.length; step += 1) {
    const index = (startIndex + direction * (step + 1) + options.length * 2) % options.length;
    if (!options[index].disabled) return index;
  }
  return -1;
}

export function AnimatedSelect({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Choose an option",
  name,
  id,
  disabled = false,
  searchable = false,
  searchPlaceholder = "Search options...",
  emptyMessage = "No matching options.",
  className = "",
  triggerClassName = "",
}: AnimatedSelectProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${generatedId}-listbox`;
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue ?? "");
  const selectedValue = value ?? uncontrolledValue;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const reduceMotion = useReducedMotion() ?? false;
  const selectedOption = options.find((option) => option.value === selectedValue);
  const filteredOptions = searchable
    ? options.filter((option) => option.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
    : options;

  useEffect(() => {
    if (open && searchable) searchRef.current?.focus();
  }, [open, searchable]);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  function openMenu() {
    if (disabled) return;
    setQuery("");
    const selectedIndex = options.findIndex((option) => option.value === selectedValue && !option.disabled);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : findNextEnabledOption(options, -1, 1));
    setOpen(true);
  }

  function closeMenu(restoreFocus: boolean) {
    setOpen(false);
    setQuery("");
    if (restoreFocus) triggerRef.current?.focus();
  }

  function selectOption(option: AnimatedSelectOption) {
    if (option.disabled) return;
    if (value === undefined) setUncontrolledValue(option.value);
    onValueChange?.(option.value);
    closeMenu(true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement | HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      setActiveIndex((current) => findNextEnabledOption(filteredOptions, current, event.key === "ArrowDown" ? 1 : -1));
      return;
    }
    if (event.key === "Home" || event.key === "End") {
      if (!open) return;
      event.preventDefault();
      const direction = event.key === "Home" ? 1 : -1;
      const start = event.key === "Home" ? -1 : 0;
      setActiveIndex(findNextEnabledOption(filteredOptions, start, direction));
      return;
    }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    if (event.key === "Enter" && open) {
      event.preventDefault();
      const option = filteredOptions[activeIndex];
      if (option) selectOption(option);
      return;
    }
    if (!searchable && event.key === " " && !open) {
      event.preventDefault();
      openMenu();
    } else if (!searchable && event.key === " " && open) {
      event.preventDefault();
      const option = filteredOptions[activeIndex];
      if (option) selectOption(option);
    }
  }

  function handleSearchChange(nextQuery: string) {
    setQuery(nextQuery);
    const matchingOptions = options.filter((option) =>
      option.label.toLocaleLowerCase().includes(nextQuery.trim().toLocaleLowerCase()),
    );
    setActiveIndex(findNextEnabledOption(matchingOptions, -1, 1));
  }

  return (
    <div className={`reign-selector relative w-full max-w-sm text-left ${className}`} data-open={open} ref={containerRef}>
      <label className="mb-2 block text-sm font-medium text-slate-200" htmlFor={triggerId} id={`${triggerId}-label`}>
        {label}
      </label>
      <button
        aria-activedescendant={open && !searchable && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined}
        aria-controls={open ? listboxId : undefined}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-labelledby={`${triggerId}-label`}
        className={`flex h-12 w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/70 px-4 text-left text-sm text-white outline-none transition-[border-color,box-shadow] duration-200 hover:border-white/20 focus-visible:border-blue-300/70 focus-visible:ring-4 focus-visible:ring-blue-300/10 disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none ${triggerClassName}`}
        disabled={disabled}
        id={triggerId}
        onClick={() => open ? closeMenu(false) : openMenu()}
        onKeyDown={handleKeyDown}
        ref={triggerRef}
        role={searchable ? undefined : "combobox"}
        type="button"
      >
        <span className={selectedOption ? "" : "text-slate-500"}>{selectedOption?.label ?? placeholder}</span>
        <svg aria-hidden="true" className={`size-4 shrink-0 text-slate-400 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} fill="none" viewBox="0 0 20 20">
          <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
        </svg>
      </button>
      {name ? <input disabled={disabled} name={name} type="hidden" value={selectedValue} /> : null}
      <AnimatePresence>
        {open ? (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="reign-picker-compartment"
            exit={{ opacity: 0, y: reduceMotion ? 0 : -4 }}
            initial={{ opacity: 0, y: reduceMotion ? 0 : -4 }}
            role="presentation"
            transition={{ duration: reduceMotion ? 0 : 0.14 }}
          >
            {searchable ? (
              <input
                aria-activedescendant={activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined}
                aria-controls={listboxId}
                aria-expanded={open}
                aria-label={`${label} options`}
                aria-autocomplete="list"
                className="mb-1.5 h-10 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-300/60 focus:ring-2 focus:ring-blue-300/10"
                onChange={(event) => handleSearchChange(event.currentTarget.value)}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder}
                ref={searchRef}
                role="combobox"
                type="text"
                value={query}
              />
            ) : null}
            <div className="max-h-56 overflow-y-auto" id={listboxId} role="listbox" aria-label={`${label} options`}>
              {filteredOptions.map((option, index) => (
                <div
                  aria-disabled={option.disabled || undefined}
                  aria-selected={option.value === selectedValue}
                  className={`flex min-h-10 cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors duration-150 motion-reduce:transition-none ${
                    option.disabled
                      ? "cursor-not-allowed text-slate-600"
                      : index === activeIndex
                        ? "bg-blue-300/10 text-blue-100"
                        : "text-slate-200 hover:bg-white/[0.06]"
                  }`}
                  id={`${listboxId}-option-${index}`}
                  key={option.value}
                  onClick={() => selectOption(option)}
                  onPointerMove={() => {
                    if (!option.disabled) setActiveIndex(index);
                  }}
                  role="option"
                >
                  <span className="reign-option-label"><span className="reign-option-index" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>{option.label}</span>
                  {option.value === selectedValue ? <span aria-hidden="true" className="text-blue-300">✓</span> : null}
                </div>
              ))}
            </div>
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-3 text-sm text-slate-400" role="status">{emptyMessage}</div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
