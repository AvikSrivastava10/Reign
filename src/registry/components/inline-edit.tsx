"use client";
import "./inline-edit.css";
import { useEffect, useRef, useState } from "react";
export interface InlineEditProps {
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    title?: string;
    className?: string;
    disabled?: boolean;
    value?: string;
}
/** Edit a short value with explicit save and cancel actions. */
export function InlineEdit({ title = "Inline Edit", defaultValue = "", value: controlledValue, disabled = false, onValueChange, className = "" }: InlineEditProps) {
    const [internalValue, updateValue] = useState<string>(defaultValue);
    const value = controlledValue ?? internalValue;
    function setValue(next: string) { if (controlledValue === undefined) updateValue(next); onValueChange?.(next); }
    const [draft, setDraft] = useState(value);
    const [editing, setEditing] = useState(false);
    const field = useRef<HTMLInputElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    useEffect(() => { if (editing) { field.current?.focus(); field.current?.select(); } }, [editing]);
    function close() { setEditing(false); window.requestAnimationFrame(() => trigger.current?.focus()); }
    function save() { if (disabled || !draft.trim()) return; setValue(draft.trim()); close(); }
    return (<div data-editing={editing} className={`reign-edit-ticket w-full max-w-md space-y-3 rounded-xl border border-white/10 bg-slate-950 p-5 text-sm text-white ${className}`}>
      <div><p>{title}</p>{editing ? <div className="flex flex-wrap gap-2"><input className="min-w-0 rounded-lg border border-white/20 bg-slate-900 p-2 focus-visible:outline-2 focus-visible:outline-blue-300" aria-label={title} disabled={disabled} ref={field} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.nativeEvent.isComposing) return; if (e.key === "Enter") { e.preventDefault(); save(); } if (e.key === "Escape") { e.preventDefault(); close(); } }}/><button className="rounded-lg border border-white/20 px-3 py-2 focus-visible:outline-2 focus-visible:outline-blue-300 disabled:opacity-50" type="button" disabled={disabled || !draft.trim()} onClick={save}>Save</button><button className="rounded-lg border border-white/20 px-3 py-2 focus-visible:outline-2 focus-visible:outline-blue-300 disabled:opacity-50" type="button" onClick={close}>Cancel</button></div> : <button ref={trigger} disabled={disabled} className="rounded-lg border border-white/20 px-3 py-2 focus-visible:outline-2 focus-visible:outline-blue-300 disabled:opacity-50" type="button" onClick={() => { setDraft(value); setEditing(true); }}>{value || "Set value"} · Edit</button>}</div>
    </div>);
}
