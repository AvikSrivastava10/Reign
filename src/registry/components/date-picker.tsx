"use client";
import "./date-picker.css";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface DatePickerProps {
  value?: string | null;
  defaultValue?: string;
  minDate?: string;
  maxDate?: string;
  disabledDates?: readonly string[];
  locale?: string;
  ariaLabel?: string;
  className?: string;
  onValueChange?: (value: string) => void;
}

function parseDate(value: string | null | undefined): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function monthStart(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function addDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + amount);
  return next;
}

export function DatePicker({
  value,
  defaultValue,
  minDate,
  maxDate,
  disabledDates = [],
  locale,
  ariaLabel = "Choose a date",
  className = "",
  onValueChange,
}: DatePickerProps) {
  const reducedMotion = useReducedMotion();
  const today = toDateString(new Date());
  const initialDate = parseDate(value) ?? parseDate(defaultValue) ?? parseDate(minDate) ?? parseDate(today)!;
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const selectedValue = value === undefined ? internalValue : value ?? "";
  const parsedSelected = parseDate(selectedValue);
  const [visibleMonth, setVisibleMonth] = useState(() => monthStart(initialDate));
  const [activeDate, setActiveDate] = useState(() => selectedValue || today);
  const dateRefs = useRef(new Map<string, HTMLButtonElement>());
  const focusNextDate = useRef(false);
  const disabledSet = new Set(disabledDates);

  useEffect(() => {
    if (!focusNextDate.current) return;
    focusNextDate.current = false;
    dateRefs.current.get(activeDate)?.focus();
  }, [activeDate, visibleMonth]);

  const year = visibleMonth.getUTCFullYear();
  const month = visibleMonth.getUTCMonth();
  const firstWeekday = (visibleMonth.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cellCount = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  const dates = Array.from({ length: cellCount }, (_, index) =>
    new Date(Date.UTC(year, month, index - firstWeekday + 1)),
  );
  const weeks = Array.from({ length: cellCount / 7 }, (_, index) => dates.slice(index * 7, index * 7 + 7));
  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(visibleMonth);
  const weekdayFormatter = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  const weekdays = Array.from({ length: 7 }, (_, index) => weekdayFormatter.format(new Date(Date.UTC(2024, 0, 1 + index))));

  function isDateDisabled(date: Date): boolean {
    const dateString = toDateString(date);
    return (minDate !== undefined && dateString < minDate)
      || (maxDate !== undefined && dateString > maxDate)
      || disabledSet.has(dateString);
  }

  const enabledDates = dates.filter((date) => date.getUTCMonth() === month && !isDateDisabled(date));
  const tabbableDate = enabledDates.some((date) => toDateString(date) === activeDate)
    ? activeDate : enabledDates[0] ? toDateString(enabledDates[0]) : null;

  function changeMonth(offset: number) {
    const nextMonth = new Date(Date.UTC(year, month + offset, 1));
    setVisibleMonth(nextMonth);
    const firstDay = new Date(nextMonth);
    const nextActive = isDateDisabled(firstDay) ? datesForMonth(nextMonth).find((date) => !isDateDisabled(date)) : firstDay;
    if (nextActive) setActiveDate(toDateString(nextActive));
  }

  function datesForMonth(date: Date): Date[] {
    const monthYear = date.getUTCFullYear();
    const monthIndex = date.getUTCMonth();
    const count = new Date(Date.UTC(monthYear, monthIndex + 1, 0)).getUTCDate();
    return Array.from({ length: count }, (_, index) => new Date(Date.UTC(monthYear, monthIndex, index + 1)));
  }

  function chooseDate(date: Date) {
    if (isDateDisabled(date)) return;
    const next = toDateString(date);
    if (value === undefined) setInternalValue(next);
    setActiveDate(next);
    onValueChange?.(next);
  }

  function handleDateKeyDown(event: KeyboardEvent<HTMLButtonElement>, date: Date) {
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    let nextDate: Date | null = null;
    if (event.key in offsets) nextDate = addDays(date, offsets[event.key]);
    if (event.key === "Home") nextDate = addDays(date, -((date.getUTCDay() + 6) % 7));
    if (event.key === "End") nextDate = addDays(date, 6 - ((date.getUTCDay() + 6) % 7));
    if (event.key === "PageUp" || event.key === "PageDown") {
      const monthOffset = event.key === "PageUp" ? -1 : 1;
      const targetMonth = date.getUTCMonth() + monthOffset;
      const lastDay = new Date(Date.UTC(date.getUTCFullYear(), targetMonth + 1, 0)).getUTCDate();
      nextDate = new Date(Date.UTC(date.getUTCFullYear(), targetMonth, Math.min(date.getUTCDate(), lastDay)));
    }
    if (!nextDate) return;
    event.preventDefault();
    if (isDateDisabled(nextDate)) return;
    focusNextDate.current = true;
    setActiveDate(toDateString(nextDate));
    setVisibleMonth(monthStart(nextDate));
  }

  const previousDisabled = minDate !== undefined && monthKey(visibleMonth) <= minDate.slice(0, 7);
  const nextDisabled = maxDate !== undefined && monthKey(visibleMonth) >= maxDate.slice(0, 7);

  return (
    <section aria-label={ariaLabel} className={`reign-date-stamp w-full max-w-sm rounded-2xl border border-white/10 bg-slate-950 p-4 text-white ${className}`}>
      <div className="reign-date-stamp-imprint" aria-hidden="true"><strong>{parsedSelected ? parsedSelected.getUTCDate() : "—"}</strong><span>{parsedSelected ? "SELECTED DAY" : "PICK A DAY"}</span></div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          aria-label="Previous month"
          className="flex size-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-30"
          disabled={previousDisabled}
          onClick={() => changeMonth(-1)}
          type="button"
        >
          <span aria-hidden="true">‹</span>
        </button>
        <h2 aria-live="polite" className="text-sm font-semibold">{monthLabel}</h2>
        <button
          aria-label="Next month"
          className="flex size-8 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-30"
          disabled={nextDisabled}
          onClick={() => changeMonth(1)}
          type="button"
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>
      <div aria-label={monthLabel} className="grid grid-cols-7 gap-1" role="grid">
        <div className="col-span-7 grid grid-cols-7" role="row">
          {weekdays.map((day) => (
            <div className="py-2 text-center text-[10px] font-medium uppercase text-white/40" key={day} role="columnheader">
              {day}
            </div>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            animate={{ opacity: 1, x: 0 }}
            className="col-span-7 space-y-1"
            initial={reducedMotion ? false : { opacity: 0, x: 4 }}
            key={monthKey(visibleMonth)}
            role="rowgroup"
            transition={{ duration: reducedMotion ? 0 : 0.16 }}
          >
            {weeks.map((week) => (
              <div className="grid grid-cols-7" key={toDateString(week[0])} role="row">
                {week.map((date) => {
                  const dateString = toDateString(date);
                  const inCurrentMonth = date.getUTCMonth() === month;
                  const isSelected = selectedValue === dateString;
                  const disabled = !inCurrentMonth || isDateDisabled(date);
                  const label = new Intl.DateTimeFormat(locale, {
                    dateStyle: "full",
                    timeZone: "UTC",
                  }).format(date);
                  return (
                    <div
                      aria-selected={isSelected}
                      className="flex justify-center"
                      key={dateString}
                      role="gridcell"
                    >
                      <button
                        aria-current={dateString === today ? "date" : undefined}
                        aria-label={label}
                        className={`size-9 rounded-lg text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:cursor-default ${isSelected ? "bg-blue-400 font-semibold text-slate-950" : dateString === today ? "border border-blue-400/60 text-blue-200" : "text-white/75 hover:bg-white/[0.08]"} ${inCurrentMonth ? "" : "invisible"}`}
                        disabled={disabled}
                        onClick={() => chooseDate(date)}
                        onKeyDown={(event) => handleDateKeyDown(event, date)}
                        ref={(element) => {
                          if (element && inCurrentMonth) dateRefs.current.set(dateString, element);
                          else dateRefs.current.delete(dateString);
                        }}
                        tabIndex={tabbableDate === dateString ? 0 : -1}
                        type="button"
                      >
                        {date.getUTCDate()}
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
      <p aria-live="polite" className="mt-4 border-t border-white/[0.07] pt-3 text-xs text-white/55">
        {parsedSelected
          ? `Selected: ${new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(parsedSelected)}`
          : "No date selected"}
      </p>
    </section>
  );
}
