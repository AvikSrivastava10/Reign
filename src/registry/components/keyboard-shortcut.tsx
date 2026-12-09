"use client";
export interface KeyboardShortcutProps {
    title?: string;
    className?: string;
}
/** A semantic keyboard shortcut hint. */
export function KeyboardShortcut({ title = "Keyboard Shortcut", className = "" }: KeyboardShortcutProps) {
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <div className="flex items-center justify-between gap-6"><span>{title}</span><span><kbd className="rounded border px-2 py-1">Ctrl</kbd> + <kbd className="rounded border px-2 py-1">K</kbd></span></div>
    </div>);
}
