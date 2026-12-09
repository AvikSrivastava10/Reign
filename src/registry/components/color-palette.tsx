"use client";
import { useState } from "react";
export interface ColorPaletteProps {
    title?: string;
    className?: string;
    colors?: readonly {
        name: string;
        value: string;
    }[];
}
/** A named palette with copy-to-clipboard feedback. */
export function ColorPalette({ title = "Color Palette", className = "", colors = [{ name: "Sky", value: "#60a5fa" }, { name: "Violet", value: "#a78bfa" }, { name: "Mint", value: "#34d399" }] }: ColorPaletteProps) {
    const [status, setStatus] = useState("");
    async function copy(value: string) { try {
        await navigator.clipboard.writeText(value);
        setStatus("Copied " + value);
    }
    catch {
        setStatus("Clipboard unavailable. Select the value to copy manually.");
    } }
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <section><h3>{title}</h3><ul className="flex flex-wrap gap-3">{colors.map(color => <li key={color.name}><button type="button" aria-label={'Copy ' + color.name + ' ' + color.value} onClick={() => copy(color.value)}><span className="block h-12 w-16 rounded" style={{ backgroundColor: color.value }}/>{color.name}</button><code className="block select-all">{color.value}</code></li>)}</ul><p role="status">{status}</p></section>
    </div>);
}
