"use client";

import { useRef, useState, type CSSProperties } from "react";

export interface SculptedCalendarProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (date: string) => void;
  disabled?: boolean;
  name?: string;
  ariaLabel?: string;
  className?: string;
}

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const fallback = "2018-11-10";
function daysInMonth(year: number, month: number) {
  return month === 2 ? (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28) : [4, 6, 9, 11].includes(month) ? 30 : 31;
}
function parse(value: string | undefined) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  return year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month) ? { year, month, day } : null;
}
function format(year: number, month: number, day: number) {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
function dateObject(year: number, month: number, day: number) {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}
function dayOfWeek(year: number, month: number, day: number) {
  return (dateObject(year, month, day).getUTCDay() + 6) % 7;
}

/** A perpetual date board: the five-column number bank is deliberately independent of weekday rows. */
export function SculptedCalendar({ value, defaultValue = fallback, onValueChange, disabled = false, name, ariaLabel = "Sculpted calendar", className = "" }: SculptedCalendarProps) {
  const [internal, setInternal] = useState(() => parse(defaultValue) ? defaultValue : fallback);
  const selected = parse(value === undefined ? internal : value) ?? parse(defaultValue) ?? parse(fallback)!;
  const { year, month, day } = selected;
  const total = daysInMonth(year, month);
  const weekday = dayOfWeek(year, month, day);
  const selectedValue = format(year, month, day);
  const dateButtons = useRef(new Map<number, HTMLButtonElement>());
  function choose(nextYear: number, nextMonth: number, nextDay: number) {
    if (disabled || nextYear < 1 || nextYear > 9999) return;
    const next = format(nextYear, nextMonth, Math.max(1, Math.min(daysInMonth(nextYear, nextMonth), nextDay)));
    if (next === selectedValue) return;
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }
  function chooseWeekday(index: number) {
    const offset = (index - weekday + 7) % 7 || 7;
    const candidate = day + offset;
    choose(year, month, candidate <= total ? candidate : 1 + (index - dayOfWeek(year, month, 1) + 7) % 7);
  }
  function raised(active: boolean): CSSProperties {
    return {
      color: "#f5faef",
      background: "linear-gradient(155deg,#2e713b 0%,#185c2a 55%,#11451e 100%)",
      boxShadow: active
        ? "0 0 0 5px #f8fff0,0 3px 0 5px #c5d8bb,0 9px 12px #001d11a6,inset 0 1px 1px #80ba7666"
        : "0 5px 2px #062b12,0 8px 9px #001d11a6,inset 0 1px 1px #80ba7666,inset -1px -2px 2px #0a371a99",
    };
  }
  const button = "relative flex min-h-0 min-w-0 cursor-pointer items-center justify-center rounded-full border border-[#5c97532b] font-medium outline-offset-[8px] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-1 focus-visible:outline-2 focus-visible:outline-[#eeffc9] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none";
  return <section aria-label={ariaLabel} className={`mx-auto w-full max-w-[420px] ${className}`}>
    {name && <input type="hidden" name={name} value={selectedValue} disabled={disabled} />}
    <div className="relative rounded-[8px] border-b-[5px] border-l-[5px] border-[#083415] px-5 pb-6 pt-5 sm:px-6" style={{ background: "linear-gradient(120deg,#125023 0%,#195e29 42%,#125023 100%)", boxShadow: "inset 0 2px 2px #8eb27b99,inset -2px 0 2px #7ba46e80,9px 22px 28px #092a162b,0 3px 4px #061e123d" }}>
      <div className="mb-5 flex items-center justify-between gap-3 text-xs text-[#e1edd7]">
        <button type="button" aria-label="Previous year" disabled={disabled || year === 1} onClick={() => choose(year - 1, month, day)} className="rounded px-2 py-1 focus-visible:outline-2 focus-visible:outline-white disabled:opacity-35">−</button>
        <span className="font-medium tracking-[0.22em]" aria-label={`Year ${year}`}>{year}</span>
        <button type="button" aria-label="Next year" disabled={disabled || year === 9999} onClick={() => choose(year + 1, month, day)} className="rounded px-2 py-1 focus-visible:outline-2 focus-visible:outline-white disabled:opacity-35">+</button>
      </div>
      <div role="group" aria-label="Months" className="grid grid-cols-4 gap-x-5 gap-y-4">
        {months.map((label, index) => <button key={label} type="button" disabled={disabled} aria-label={label} aria-pressed={month === index + 1} onClick={() => choose(year, index + 1, day)} className={`${button} h-8 text-[11px] sm:text-sm`} style={raised(month === index + 1)}>{label.slice(0, 3).toUpperCase()}</button>)}
      </div>
      <div className="mt-7 grid grid-cols-[1fr_3.3fr] gap-x-7 sm:gap-x-8">
        <div role="group" aria-label="Weekdays" className="grid grid-rows-7 gap-y-3">
          {weekdays.map((label, index) => <button key={label} type="button" disabled={disabled} aria-label={`Choose next ${label} in ${months[month - 1]}`} aria-pressed={weekday === index} onClick={() => chooseWeekday(index)} className={`${button} h-8 self-center text-[10px] sm:h-9 sm:text-sm`} style={raised(weekday === index)}>{label.slice(0, 3).toUpperCase()}</button>)}
        </div>
        <div role="group" aria-label={`Days in ${months[month - 1]} ${year}`} className="grid grid-cols-5 grid-rows-7 gap-x-3 gap-y-3">
          {Array.from({ length: 31 }, (_, index) => index + 1).map(number => <button key={number} ref={element => { if (element) dateButtons.current.set(number, element); else dateButtons.current.delete(number); }} type="button" disabled={disabled || number > total} aria-label={number > total ? `${number} unavailable in ${months[month - 1]} ${year}` : dateObject(year, month, number).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })} aria-pressed={day === number} onClick={() => choose(year, month, number)} onKeyDown={event => {
            let next = number;
            if (event.key === "ArrowRight") next++;
            else if (event.key === "ArrowLeft") next--;
            else if (event.key === "ArrowDown") next += 5;
            else if (event.key === "ArrowUp") next -= 5;
            else if (event.key === "Home") next = 1;
            else if (event.key === "End") next = total;
            else return;
            event.preventDefault(); dateButtons.current.get(Math.max(1, Math.min(total, next)))?.focus();
          }} className={`${button} aspect-square w-full self-center text-xs sm:text-base`} style={raised(day === number)}>{number}</button>)}
        </div>
      </div>
    </div>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
      <p role="status" aria-live="polite" className="text-inherit">{weekdays[weekday]}, {months[month - 1]} {day}, {year}</p>
      <button type="button" disabled={disabled} onClick={() => { const today = new Date(); choose(today.getFullYear(), today.getMonth() + 1, today.getDate()); }} className="rounded-full border border-current px-3 py-1.5 text-inherit focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40">Today</button>
    </div>
  </section>;
}
