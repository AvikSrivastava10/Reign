"use client";
import { useState } from "react";
export interface JsonEditorProps {
    title?: string;
    className?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
}
/** A JSON editor that validates and formats without executing input. */
export function JsonEditor({ title = "Json Editor", className = "", defaultValue = '{"theme":"dark"}', onValueChange }: JsonEditorProps) {
    const [text, setText] = useState(defaultValue);
    let error = "";
    try {
        JSON.parse(text);
    }
    catch {
        error = "Invalid JSON";
    }
    function format() { try {
        const next = JSON.stringify(JSON.parse(text), null, 2);
        setText(next);
        onValueChange?.(next);
    }
    catch { } }
    return (<div className={`w-full max-w-md space-y-3 rounded-xl border border-white/10 bg-slate-950 p-5 text-sm text-white ${className}`}>
      <div><label>{title}<textarea className="block w-full rounded-lg border border-white/20 bg-slate-900 p-3 focus-visible:outline-2 focus-visible:outline-blue-300" spellCheck={false} rows={7} value={text} aria-invalid={!!error} onChange={e => { setText(e.target.value); onValueChange?.(e.target.value); }}/></label><p role="status">{error || 'Valid JSON'}</p><button className="rounded-lg border border-white/20 px-3 py-2 focus-visible:outline-2 focus-visible:outline-blue-300 disabled:opacity-50" type="button" disabled={!!error} onClick={format}>Format JSON</button></div>
    </div>);
}
