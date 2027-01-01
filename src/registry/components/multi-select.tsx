"use client";
import "./multi-select.css";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { findNextEnabledOption } from "./animated-select";
import type { AnimatedSelectOption } from "./animated-select";

export interface MultiSelectProps {
  label: string;
  options: readonly AnimatedSelectOption[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  placeholder?: string;
  emptyMessage?: string;
  maxSelected?: number;
  disabled?: boolean;
  name?: string;
  className?: string;
}

export function MultiSelect({
  label,
  options,
  value,
  defaultValue = [],
  onValueChange,
  placeholder = "Choose options...",
  emptyMessage = "No matching options.",
  maxSelected,
  disabled = false,
  name,
  className = "",
}: MultiSelectProps) {
  const generatedId = useId();
  const inputId = `${generatedId}-input`;
  const listboxId = `${generatedId}-listbox`;
  const containerRef = useRef<HTMLDivElement>(null);
  const [uncontrolledValue, setUncontrolledValue] = useState<string[]>(() => [...defaultValue]);
  const selectedValues = value ?? uncontrolledValue;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const reduceMotion = useReducedMotion() ?? false;
  const filteredOptions = options.filter((option) =>
    option.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );
  const limitReached = maxSelected !== undefined && selectedValues.length >= maxSelected;
  const navigableOptions = filteredOptions.map((option) => ({
    ...option,
    disabled: Boolean(option.disabled || (!selectedValues.includes(option.value) && limitReached)),
  }));

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  function updateValue(nextValue: string[]) {
    if (value === undefined) setUncontrolledValue(nextValue);
    onValueChange?.(nextValue);
  }

  function toggleOption(option: AnimatedSelectOption) {
    if (disabled || option.disabled) return;
    const isSelected = selectedValues.includes(option.value);
    if (!isSelected && limitReached) return;
    updateValue(isSelected
      ? selectedValues.filter((selected) => selected !== option.value)
      : [...selectedValues, option.value]);
    setQuery("");
  }

  function removeOption(optionValue: string) {
    const option = options.find((candidate) => candidate.value === optionValue);
    if (disabled || option?.disabled) return;
    updateValue(selectedValues.filter((selected) => selected !== optionValue));
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.currentTarget.value);
    const matches = options.filter((option) =>
      option.label.toLocaleLowerCase().includes(event.currentTarget.value.trim().toLocaleLowerCase()),
    );
    setActiveIndex(findNextEnabledOption(
      matches.map((option) => ({
        ...option,
        disabled: Boolean(option.disabled || (!selectedValues.includes(option.value) && limitReached)),
      })),
      -1,
      1,
    ));
    setOpen(true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) setOpen(true);
      setActiveIndex((current) => findNextEnabledOption(navigableOptions, current, event.key === "ArrowDown" ? 1 : -1));
      return;
    }
    if (event.key === "Home" || event.key === "End") {
      if (!open) return;
      event.preventDefault();
      setActiveIndex(findNextEnabledOption(navigableOptions, event.key === "Home" ? -1 : 0, event.key === "Home" ? 1 : -1));
      return;
    }
    if (event.key === "Enter" && open) {
      event.preventDefault();
      const option = filteredOptions[activeIndex];
      if (option && !option.disabled && (selectedValues.includes(option.value) || !limitReached)) toggleOption(option);
      return;
    }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key === "Backspace" && query.length === 0 && selectedValues.length > 0) {
      const lastValue = selectedValues[selectedValues.length - 1];
      removeOption(lastValue);
    }
  }

  return (
    <div className={`reign-token-bank relative w-full max-w-sm text-left ${className}`} data-open={open} ref={containerRef}>
      <label className="mb-2 block text-sm font-medium text-slate-200" htmlFor={inputId}>
        {label}
      </label>
      <div className={`flex min-h-12 flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-slate-950/70 px-2.5 py-2 transition-[border-color,box-shadow] duration-200 focus-within:border-blue-300/70 focus-within:ring-4 focus-within:ring-blue-300/10 motion-reduce:transition-none ${disabled ? "opacity-55" : ""}`}>
        {selectedValues.length > 0 ? (
          <div aria-label={`Selected ${label.toLocaleLowerCase()}`} className="flex flex-wrap gap-1.5" role="list">
            {selectedValues.map((selectedValue) => {
              const option = options.find((candidate) => candidate.value === selectedValue);
              return (
                <span
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-300/15 bg-blue-300/[0.08] py-1 pl-2.5 pr-1 text-xs text-blue-100"
                  key={selectedValue}
                  role="listitem"
                >
                  {option?.label ?? selectedValue}
                  <button
                    aria-label={`Remove ${option?.label ?? selectedValue}`}
                    className="grid size-5 place-items-center rounded text-blue-100/70 outline-none transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
                    disabled={disabled || option?.disabled}
                    onClick={() => removeOption(selectedValue)}
                    type="button"
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </span>
              );
            })}
          </div>
        ) : null}
        <input
          aria-activedescendant={open && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined}
          aria-autocomplete="list"
          aria-controls={open ? listboxId : undefined}
          aria-expanded={open}
          aria-haspopup="listbox"
          className="h-7 min-w-24 flex-1 bg-transparent px-1 text-sm text-white outline-none placeholder:text-slate-500 disabled:cursor-not-allowed"
          disabled={disabled}
          id={inputId}
          onBlur={(event) => {
            const nextTarget = event.relatedTarget;
            if (!(nextTarget instanceof Node) || !containerRef.current?.contains(nextTarget)) setOpen(false);
          }}
          onChange={handleChange}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={selectedValues.length === 0 ? placeholder : "Add another..."}
          role="combobox"
          type="text"
          value={query}
        />
      </div>
      {name ? selectedValues.map((selectedValue) => (
        <input disabled={disabled} key={selectedValue} name={name} type="hidden" value={selectedValue} />
      )) : null}
      <div className="reign-picker-caption" aria-hidden="true">{selectedValues.length} selected{maxSelected ? ` / ${maxSelected} available slots` : ""}</div>
      <AnimatePresence>
        {open ? (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="reign-picker-compartment"
            exit={{ opacity: 0, y: reduceMotion ? 0 : -4 }}
            initial={{ opacity: 0, y: reduceMotion ? 0 : -4 }}
            transition={{ duration: reduceMotion ? 0 : 0.14 }}
          >
            <div aria-multiselectable="true" className="max-h-56 overflow-y-auto" id={listboxId} role="listbox" aria-label={`${label} options`}>
              {filteredOptions.map((option, index) => {
                const isSelected = selectedValues.includes(option.value);
                const optionDisabled = Boolean(option.disabled || (!isSelected && limitReached));
                return (
                  <div
                    aria-disabled={optionDisabled || undefined}
                    aria-selected={isSelected}
                    className={`flex min-h-10 items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors duration-150 motion-reduce:transition-none ${
                      optionDisabled
                        ? "cursor-not-allowed text-slate-600"
                        : index === activeIndex
                          ? "cursor-pointer bg-blue-300/10 text-blue-100"
                          : "cursor-pointer text-slate-200 hover:bg-white/[0.06]"
                    }`}
                    id={`${listboxId}-option-${index}`}
                    key={option.value}
                    onClick={() => toggleOption(option)}
                    onPointerDown={(event) => event.preventDefault()}
                    onPointerMove={() => {
                      if (!optionDisabled) setActiveIndex(index);
                    }}
                    role="option"
                  >
                    <span className="reign-option-label"><span className="reign-option-index" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>{option.label}</span>
                    {isSelected ? <span aria-hidden="true" className="text-blue-300">✓</span> : null}
                  </div>
                );
              })}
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
