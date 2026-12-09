"use client";
export interface LinkListProps {
    links?: readonly (readonly [
        string,
        string
    ])[];
    title?: string;
    className?: string;
}
/** A semantic navigation list with a labeled landmark. */
export function LinkList({ title = "Link List", links = [['Components', '/components'], ['Documentation', '/docs']], className = "" }: LinkListProps) {
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <nav aria-label={title}><h3>{title}</h3><ul>{links.map(([label, href]) => <li className="py-2" key={href}><a className="text-blue-300 underline" href={href}>{label} ↗</a></li>)}</ul></nav>
    </div>);
}
