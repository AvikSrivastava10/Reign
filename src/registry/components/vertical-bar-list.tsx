"use client";
export interface VerticalBarListProps {
    items?: readonly (readonly [
        string,
        number
    ])[];
    title?: string;
    className?: string;
}
/** Labeled proportional bars with accessible numeric values. */
export function VerticalBarList({ title = "Vertical Bar List", items = [['Design', 82], ['Research', 58], ['Engineering', 91]], className = "" }: VerticalBarListProps) {
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <figure><figcaption>{title}</figcaption><ul>{items.map(([name, value]) => <li key={name}><span>{name}: {value}%</span><div className="my-2 h-2 rounded bg-white/10"><div className="h-full rounded bg-blue-400" style={{ width: value + '%' }}/></div></li>)}</ul></figure>
    </div>);
}
