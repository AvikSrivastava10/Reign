"use client";
import "./combobox.css";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent, FocusEvent, KeyboardEvent } from "react";
import { findNextEnabledOption } from "./animated-select";
import type { AnimatedSelectOption } from "./animated-select";

export interface ComboboxProps {
  label: string;
  options: readonly AnimatedSelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSelect?: (option: AnimatedSelectOption) => void;
  placeholder?: string;
  emptyMessage?: string;
  allowFreeText?: boolean;
  disabled?: boolean;
  name?: string;
  className?: string;
}

export function Combobox({
  label,
  options,
  value,
  defaultValue = "",
  onValueChange,
  onSelect,
  placeholder = "Search options...",
  emptyMessage = "No matching options.",
  allowFreeText = false,
  disabled = false,
  name,
  className = "",
}: ComboboxProps) {
  const generatedId = useId();
  const inputId = `${generatedId}-input`;
  const listboxId = `${generatedId}-listbox`;
  const containerRef = useRef<HTMLDivElement>(null);
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const inputValue = value ?? uncontrolledValue;
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const reduceMotion = useReducedMotion() ?? false;
  const filteredOptions = options.filter((option) => (
    option.label.toLocaleLowerCase().includes(inputValue.trim().toLocaleLowerCase())
    || option.value.toLocaleLowerCase().includes(inputValue.trim().toLocaleLowerCase())
  ));

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  function updateValue(nextValue: string) {
    if (value === undefined) setUncontrolledValue(nextValue);
    onValueChange?.(nextValue);
  }

  function selectOption(option: AnimatedSelectOption) {
    if (option.disabled) return;
    updateValue(option.label);
    onSelect?.(option);
    setOpen(false);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    updateValue(event.currentTarget.value);
    setActiveIndex(-1);
    setOpen(true);
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || !containerRef.current?.contains(nextTarget)) setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(findNextEnabledOption(filteredOptions, -1, 1));
      } else {
        setActiveIndex((current) => findNextEnabledOption(filteredOptions, current, event.key === "ArrowDown" ? 1 : -1));
      }
      return;
    }
    if (event.key === "Home" || event.key === "End") {
      if (!open) return;
      event.preventDefault();
      setActiveIndex(findNextEnabledOption(filteredOptions, event.key === "Home" ? -1 : 0, event.key === "Home" ? 1 : -1));
      return;
    }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key === "Enter" && open) {
      const option = filteredOptions[activeIndex];
      if (option && !option.disabled) {
        event.preventDefault();
        selectOption(option);
      } else if (allowFreeText) {
        setOpen(false);
      }
    }
  }

  return (
    <div className={`reign-suggestion relative w-full max-w-sm text-left ${className}`} data-open={open} ref={containerRef}>
      <label className="mb-2 block text-sm font-medium text-slate-200" htmlFor={inputId}>
        {label}
      </label>
      <input
        aria-activedescendant={open && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined}
        aria-autocomplete="list"
        aria-controls={open ? listboxId : undefined}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="h-12 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 text-sm text-white outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-slate-500 focus:border-blue-300/70 focus:ring-4 focus:ring-blue-300/10 disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none"
        disabled={disabled}
        id={inputId}
        onBlur={handleBlur}
        onChange={handleChange}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        role="combobox"
        value={inputValue}
      />
      {name ? <input disabled={disabled} name={name} type="hidden" value={inputValue} /> : null}
      {open && <div className="reign-picker-caption" aria-hidden="true">{filteredOptions.length} matching / {allowFreeText ? "free entry" : "choose a suggestion"}</div>}
      <AnimatePresence>
        {open ? (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="reign-picker-compartment"
            exit={{ opacity: 0, y: reduceMotion ? 0 : -4 }}
            initial={{ opacity: 0, y: reduceMotion ? 0 : -4 }}
            transition={{ duration: reduceMotion ? 0 : 0.14 }}
          >
            <div className="max-h-56 overflow-y-auto" id={listboxId} role="listbox" aria-label={`${label} suggestions`}>
              {filteredOptions.map((option, index) => (
                <div
                  aria-disabled={option.disabled || undefined}
                  aria-selected={option.label === inputValue || option.value === inputValue}
                  className={`min-h-10 rounded-lg px-3 py-2 text-sm transition-colors duration-150 motion-reduce:transition-none ${
                    option.disabled
                      ? "cursor-not-allowed text-slate-600"
                      : index === activeIndex
                        ? "cursor-pointer bg-blue-300/10 text-blue-100"
                        : "cursor-pointer text-slate-200 hover:bg-white/[0.06]"
                  }`}
                  id={`${listboxId}-option-${index}`}
                  key={option.value}
                  onClick={() => selectOption(option)}
                  onPointerMove={() => {
                    if (!option.disabled) setActiveIndex(index);
                  }}
                  role="option"
                >
                  <span className="reign-option-index" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>{option.label}
                </div>
              ))}
            </div>
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-3 text-sm text-slate-400" role="status">
                {allowFreeText ? "Press Enter to use this value." : emptyMessage}
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
