"use client";
export interface DescriptionListProps {
    items?: readonly (readonly [
        string,
        string
    ])[];
    title?: string;
    className?: string;
}
/** A semantic key-value summary. */
export function DescriptionList({ title = "Description List", items = [['Project', 'Atlas'], ['Owner', 'Alex Morgan'], ['Status', 'In review']], className = "" }: DescriptionListProps) {
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <section aria-label={title}><h3>{title}</h3><dl>{items.map(([key, value]) => <div className="flex justify-between gap-5 border-b border-white/10 py-2" key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl></section>
    </div>);
}
