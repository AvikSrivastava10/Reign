"use client";
import { useState } from "react";
export interface TextTransformerProps {
    title?: string;
    className?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
}
/** Convert text to uppercase, lowercase, or title case. */
export function TextTransformer({ title = "Text Transformer", className = "", defaultValue = "Build with intention", onValueChange }: TextTransformerProps) {
    const [text, setText] = useState(defaultValue);
    function change(next: string) { setText(next); onValueChange?.(next); }
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <div><label>{title}<textarea value={text} onChange={e => change(e.target.value)}/></label><div className="flex flex-wrap gap-2"><button type="button" onClick={() => change(text.toUpperCase())}>UPPERCASE</button><button type="button" onClick={() => change(text.toLowerCase())}>lowercase</button><button type="button" onClick={() => change(text.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()))}>Title Case</button></div></div>
    </div>);
}
