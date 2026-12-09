"use client";
import { useState } from "react";
export interface NotificationPreferencesProps {
    defaultValue?: string[];
    onValueChange?: (value: string[]) => void;
    title?: string;
    className?: string;
}
/** Independent notification choices using native checkboxes. */
export function NotificationPreferences({ title = "Notification Preferences", defaultValue = ["Email"], onValueChange, className = "" }: NotificationPreferencesProps) {
    const [selected, updateValue] = useState<string[]>(defaultValue);
    function setSelected(next: string[]) { updateValue(next); onValueChange?.(next); }
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <fieldset><legend>{title}</legend>{['Email', 'Push', 'Weekly digest'].map(x => <label className="flex justify-between gap-6 py-3" key={x}>{x}<input type="checkbox" checked={selected.includes(x)} onChange={() => setSelected(selected.includes(x) ? selected.filter(v => v !== x) : [...selected, x])}/></label>)}</fieldset>
    </div>);
}
