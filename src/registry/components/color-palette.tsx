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
    return (<div className={`w-full max-w-md space-y-3 rounded-xl border border-white/10 bg-slate-950 p-5 text-sm text-white ${className}`}>
      <section><h3>{title}</h3><ul className="flex flex-wrap gap-3">{colors.map(color => <li key={color.name}><button className="rounded-lg border border-white/20 px-3 py-2 focus-visible:outline-2 focus-visible:outline-blue-300 disabled:opacity-50" type="button" aria-label={'Copy ' + color.name + ' ' + color.value} onClick={() => copy(color.value)}><span className="block h-12 w-16 rounded" style={{ backgroundColor: color.value }}/>{color.name}</button><code className="block select-all">{color.value}</code></li>)}</ul><p role="status">{status}</p></section>
    </div>);
}
