"use client";

import { useEffect, useState, type ReactNode } from "react";
import { PixelatedImageCard } from "@/registry/components/pixelated-image-card";

export const warriorImages = [
  { id: "chikamatsu", src: "https://upload.wikimedia.org/wikipedia/commons/7/77/Chikamatsu_Kanroku_Yukishige.jpg", alt: "Chikamatsu Kanroku Yukishige in patterned samurai robes", title: "The loyal warrior", description: "A story preserved in ink and color." },
  { id: "ronin", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/Ronin%2C_or_masterless_Samurai%2C_lunging_forward.jpg/960px-Ronin%2C_or_masterless_Samurai%2C_lunging_forward.jpg", alt: "A ronin lunging forward with a drawn sword", title: "The wandering blade", description: "Motion captured in a nineteenth-century print." },
  { id: "kuniyoshi", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Kuniyoshi_Utagawa%2C_Samurai_and_the_conquered.jpg/960px-Kuniyoshi_Utagawa%2C_Samurai_and_the_conquered.jpg", alt: "Kuniyoshi's dramatic samurai warrior print", title: "Legends in woodblock", description: "Utagawa Kuniyoshi · 1798–1861" },
];

export function ArtDemo({ children }: { children: ReactNode }) {
  return <div className="w-full min-w-0 space-y-4">{children}<p className="text-center text-[10px] leading-relaxed text-slate-400">Historic warrior artwork · Wikimedia Commons · <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Chikamatsu_Kanroku_Yukishige.jpg" target="_blank" rel="noreferrer">Chikamatsu</a> · <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Ronin,_or_masterless_Samurai,_lunging_forward.jpg" target="_blank" rel="noreferrer">Ronin</a> · <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Kuniyoshi_Utagawa,_Samurai_and_the_conquered.jpg" target="_blank" rel="noreferrer">Kuniyoshi</a></p></div>;
}

export function PixelUploadDemo({ src, alt, pixelSize }: { src: string; alt: string; pixelSize: number }) {
  const [upload, setUpload] = useState<{ src: string; alt: string } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => () => { if (upload) URL.revokeObjectURL(upload.src); }, [upload]);
  return <div className="mx-auto w-full max-w-md space-y-4">
    <PixelatedImageCard src={upload?.src ?? src} alt={upload?.alt ?? alt} pixelSize={pixelSize} />
    <label className="block rounded-xl border border-dashed border-white/25 p-4 text-xs text-white">Try your own image
      <input className="mt-3 block w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-amber-200 file:px-3 file:py-2 file:text-slate-950" type="file" accept="image/*" onChange={event => {
        const file = event.currentTarget.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/") || file.size > 15 * 1024 * 1024) { setError("Choose an image smaller than 15 MB."); return; }
        setError(""); setUpload({ src: URL.createObjectURL(file), alt: file.name });
      }} />
    </label>
    {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
    {upload && <button type="button" className="text-xs text-amber-200 underline" onClick={() => setUpload(null)}>Restore demo artwork</button>}
  </div>;
}
