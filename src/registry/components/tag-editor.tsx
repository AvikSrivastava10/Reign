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
    const [tags, updateValue] = useState<string[]>(() => [...new Set(defaultValue.map(tag => tag.trim()).filter(Boolean))]);
    function setTags(next: string[]) { updateValue(next); onValueChange?.(next); }
    const [draft, setDraft] = useState("");
    return (<div className={`w-full max-w-md space-y-3 rounded-xl border border-white/10 bg-slate-950 p-5 text-sm text-white ${className}`}>
      <div><label>{title}<input className="rounded-lg border border-white/20 bg-slate-900 p-2 focus-visible:outline-2 focus-visible:outline-blue-300" value={draft} placeholder="Type a tag and press Enter" onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.nativeEvent.isComposing) return; if (e.key === 'Enter') {
        e.preventDefault();
        const next = draft.trim();
        if (next && !tags.includes(next))
            setTags([...tags, next]);
        setDraft('');
    } }}/></label><ul>{tags.map(tag => <li key={tag}>{tag} <button className="rounded-lg border border-white/20 px-3 py-2 focus-visible:outline-2 focus-visible:outline-blue-300 disabled:opacity-50" type="button" aria-label={'Remove ' + tag} onClick={() => setTags(tags.filter(t => t !== tag))}>×</button></li>)}</ul></div>
    </div>);
}
