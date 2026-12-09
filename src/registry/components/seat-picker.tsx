"use client";
import { useState } from "react";
export interface SeatPickerProps {
    title?: string;
    className?: string;
    unavailable?: readonly number[];
    onValueChange?: (seats: number[]) => void;
}
/** Select available seats from a labeled grid. */
export function SeatPicker({ title = "Seat Picker", className = "", unavailable = [3, 7, 12], onValueChange }: SeatPickerProps) {
    const [selected, setSelected] = useState<number[]>([]);
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <fieldset><legend>{title}</legend><div className="grid grid-cols-5 gap-2">{Array.from({ length: 20 }, (_, i) => i + 1).map(n => <button type="button" key={n} disabled={unavailable.includes(n)} aria-label={'Seat ' + n + (unavailable.includes(n) ? ', unavailable' : '')} aria-pressed={selected.includes(n)} onClick={() => { const next = selected.includes(n) ? selected.filter(x => x !== n) : [...selected, n]; setSelected(next); onValueChange?.(next); }}>{n}</button>)}</div><p aria-live="polite">{selected.length} seats selected</p></fieldset>
    </div>);
}
