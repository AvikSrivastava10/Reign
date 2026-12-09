"use client";
import { useState } from "react";
export interface TagEditorProps {
    defaultValue?: string[];
    onValueChange?: (value: string[]) => void;
    title?: string;
    className?: string;
}
/** Add unique tags with Enter and remove them individually. */
export function TagEditor({ title = "Tag Editor", defaultValue = ["Design"], onValueChange, className = "" }: TagEditorProps) {
    const [tags, updateValue] = useState<string[]>(defaultValue);
    function setTags(next: string[]) { updateValue(next); onValueChange?.(next); }
    const [draft, setDraft] = useState("");
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <div><label>{title}<input value={draft} placeholder="Type a tag and press Enter" onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') {
        e.preventDefault();
        const next = draft.trim();
        if (next && !tags.includes(next))
            setTags([...tags, next]);
        setDraft('');
    } }}/></label><ul>{tags.map(tag => <li key={tag}>{tag} <button type="button" aria-label={'Remove ' + tag} onClick={() => setTags(tags.filter(t => t !== tag))}>×</button></li>)}</ul></div>
    </div>);
}
