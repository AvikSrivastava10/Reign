"use client";
import { useState } from "react";
export interface AvailabilityGridProps {
    title?: string;
    className?: string;
    onValueChange?: (slots: string[]) => void;
}
/** A selectable weekday and time-slot availability grid. */
export function AvailabilityGrid({ title = "Availability Grid", className = "", onValueChange }: AvailabilityGridProps) {
    const [slots, setSlots] = useState<string[]>([]);
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <fieldset><legend>{title}</legend><div className="overflow-auto"><table><thead><tr><th scope="col">Time</th>{['Mon', 'Tue', 'Wed'].map(d => <th scope="col" key={d}>{d}</th>)}</tr></thead><tbody>{['09:00', '10:00', '11:00'].map(time => <tr key={time}><th scope="row">{time}</th>{['Mon', 'Tue', 'Wed'].map(day => { const slot = day + ' ' + time; return <td key={day}><input type="checkbox" aria-label={slot} checked={slots.includes(slot)} onChange={() => { const next = slots.includes(slot) ? slots.filter(x => x !== slot) : [...slots, slot]; setSlots(next); onValueChange?.(next); }}/></td>; })}</tr>)}</tbody></table></div></fieldset>
    </div>);
}
