"use client";
import { useState } from "react";
export interface DurationInputProps {
    title?: string;
    className?: string;
    defaultValue?: number;
    onValueChange?: (minutes: number) => void;
}
/** Hours and minutes combined into a total-minute value. */
export function DurationInput({ title = "Duration Input", className = "", defaultValue = 90, onValueChange }: DurationInputProps) {
    const [total, setTotal] = useState(Number.isFinite(defaultValue) ? Math.max(0, Math.floor(defaultValue)) : 0);
    function change(n: number) { setTotal(n); onValueChange?.(n); }
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <fieldset><legend>{title}</legend><label>Hours<input type="number" min={0} value={Math.floor(total / 60)} onChange={e => change(Math.max(0, Math.floor(e.target.valueAsNumber || 0)) * 60 + total % 60)}/></label><label>Minutes<input type="number" min={0} max={59} value={total % 60} onChange={e => change(Math.floor(total / 60) * 60 + Math.max(0, Math.min(59, Math.floor(e.target.valueAsNumber || 0))))}/></label><output>{total} minutes</output></fieldset>
    </div>);
}
