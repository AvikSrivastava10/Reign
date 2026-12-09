"use client";
export interface ResourceListProps {
    title?: string;
    className?: string;
    items?: readonly {
        id: string;
        name: string;
        kind: string;
        description: string;
    }[];
}
/** A list of categorized application resources. */
export function ResourceList({ title = "Resource List", className = "", items = [{ id: "guide", name: "Design guidelines", kind: "Document", description: "Principles for a consistent interface." }] }: ResourceListProps) {
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <section><h3>{title}</h3><ul>{items.map(item => <li className="rounded-xl border border-white/10 p-4" key={item.id}><span className="text-xs text-blue-300">{item.kind}</span><h4>{item.name}</h4><p>{item.description}</p></li>)}</ul></section>
    </div>);
}
