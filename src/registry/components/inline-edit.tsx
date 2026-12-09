"use client";
import { useState } from "react";
export interface InlineEditProps {
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    title?: string;
    className?: string;
}
/** Edit a short value with explicit save and cancel actions. */
export function InlineEdit({ title = "Inline Edit", defaultValue = "Project Atlas", onValueChange, className = "" }: InlineEditProps) {
    const [value, updateValue] = useState<string>(defaultValue);
    function setValue(next: string) { updateValue(next); onValueChange?.(next); }
    const [draft, setDraft] = useState(value);
    const [editing, setEditing] = useState(false);
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <div><p>{title}</p>{editing ? <div><input aria-label="Edit value" value={draft} onChange={e => setDraft(e.target.value)}/><button type="button" disabled={!draft.trim()} onClick={() => { setValue(draft.trim()); setEditing(false); }}>Save</button><button type="button" onClick={() => setEditing(false)}>Cancel</button></div> : <button type="button" onClick={() => { setDraft(value); setEditing(true); }}>{value} · Edit</button>}</div>
    </div>);
}
