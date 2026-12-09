"use client";
import { useState } from "react";
export interface DateRangeFieldProps {
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    title?: string;
    className?: string;
}
/** Native date fields that constrain the end date to the start. */
export function DateRangeField({ title = "Date Range Field", defaultValue = "", onValueChange, className = "" }: DateRangeFieldProps) {
    const [start, updateValue] = useState<string>(defaultValue);
    function setStart(next: string) { updateValue(next); onValueChange?.(next); }
    const [end, setEnd] = useState("");
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <fieldset><legend>{title}</legend><label>Start<input type="date" value={start} onChange={e => { setStart(e.target.value); if (end && end < e.target.value)
        setEnd(''); }}/></label><label>End<input type="date" min={start || undefined} value={end} onChange={e => setEnd(e.target.value)}/></label></fieldset>
    </div>);
}
