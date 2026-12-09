"use client";
export interface ActivityFeedProps {
    events?: readonly (readonly [
        string,
        string,
        string
    ])[];
    title?: string;
    className?: string;
}
/** A semantic activity list with timestamps. */
export function ActivityFeed({ title = "Activity Feed", events = [['Design approved', '2026-12-01', 'December 1'], ['Prototype shared', '2026-12-02', 'December 2'], ['Review completed', '2026-12-03', 'December 3']], className = "" }: ActivityFeedProps) {
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <section><h3>{title}</h3><ol>{events.map(([event, date, label]) => <li className="border-l border-blue-400/40 py-2 pl-4" key={event}><p>{event}</p><time dateTime={date}>{label}</time></li>)}</ol></section>
    </div>);
}
