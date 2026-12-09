"use client";
import { useState } from "react";
export interface EmailListInputProps {
    title?: string;
    className?: string;
    defaultValue?: string[];
    onValueChange?: (value: string[]) => void;
}
/** Add and remove validated, unique email addresses. */
export function EmailListInput({ title = "Email List Input", className = "", defaultValue = [], onValueChange }: EmailListInputProps) {
    const [emails, setEmails] = useState(defaultValue);
    const [draft, setDraft] = useState("");
    const [error, setError] = useState("");
    function addEmail() { const email = draft.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("Enter a valid email address.");
        return;
    } if (!emails.some(x => x.toLowerCase() === email.toLowerCase())) {
        const next = [...emails, email];
        setEmails(next);
        onValueChange?.(next);
    } setDraft(""); setError(""); }
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <div><label>{title}<input type="email" value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') {
        e.preventDefault();
        addEmail();
    } }}/></label><button type="button" onClick={addEmail}>Add email</button>{error && <p role="alert">{error}</p>}<ul>{emails.map(email => <li key={email}>{email}<button type="button" aria-label={'Remove ' + email} onClick={() => { const next = emails.filter(x => x !== email); setEmails(next); onValueChange?.(next); }}>Remove</button></li>)}</ul></div>
    </div>);
}
