"use client";
import { useState } from "react";
export interface NotificationInboxProps {
    title?: string;
    className?: string;
    initialItems?: readonly {
        id: string;
        text: string;
        read: boolean;
    }[];
    onRead?: (ids: string[]) => void;
}
/** A notification list with read-state tracking and mark-all-read. */
export function NotificationInbox({ title = "Notification Inbox", className = "", initialItems = [{ id: "1", text: "Your review is ready", read: false }, { id: "2", text: "Project updated", read: false }], onRead }: NotificationInboxProps) {
    const [items, setItems] = useState(initialItems);
    function mark(ids: string[]) { setItems(items.map(x => ids.includes(x.id) ? { ...x, read: true } : x)); onRead?.(ids); }
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <section><h3>{title}</h3><p aria-live="polite">{items.filter(x => !x.read).length} unread</p><button type="button" disabled={items.every(x => x.read)} onClick={() => mark(items.map(x => x.id))}>Mark all read</button><ul>{items.map(item => <li className="border-b border-white/10 py-3" key={item.id}><p>{item.text}</p><button type="button" disabled={item.read} onClick={() => mark([item.id])}>{item.read ? 'Read' : 'Mark read'}</button></li>)}</ul></section>
    </div>);
}
