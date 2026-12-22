"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export interface BookPage { id: string; title?: string; content?: ReactNode; image?: { src: string; alt: string } }
export interface InteractiveBookProps {
  title: string;
  subtitle?: string;
  author?: string;
  coverImage?: string;
  pages: readonly BookPage[];
  defaultOpen?: boolean;
  defaultSpread?: number;
  duration?: number;
  onSpreadChange?: (spread: number) => void;
  className?: string;
}

/** A bound volume with a cover, facing pages, and a double-sided hinged turning sheet. */
export function InteractiveBook({ title, subtitle, author, coverImage, pages, defaultOpen = false, defaultSpread = 0, duration = 0.9, onSpreadChange, className = "" }: InteractiveBookProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [spread, setSpread] = useState(Number.isFinite(defaultSpread) ? Math.max(0, Math.floor(defaultSpread)) : 0);
  const [turn, setTurn] = useState<{ target: number; forward: boolean } | null>(null);
  const reduced = useReducedMotion();
  const cover = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const opened = useRef(defaultOpen);
  useEffect(() => {
    if (open) { close.current?.focus(); opened.current = true; }
    else if (opened.current) cover.current?.focus();
  }, [open]);
  const maxSpread = Math.max(0, Math.ceil(pages.length / 2) - 1);
  const current = Math.min(spread, maxSpread);
  const seconds = Number.isFinite(duration) ? Math.max(0.2, Math.min(3, duration)) : 0.9;
  function commit(next: number) { setSpread(next); setTurn(null); onSpreadChange?.(next); }
  function navigate(offset: number) {
    if (turn) return;
    const next = Math.min(maxSpread, Math.max(0, current + offset));
    if (next === current) return;
    if (reduced) commit(next);
    else setTurn({ target: next, forward: offset > 0 });
  }
  function page(index: number) {
    const item = pages[index];
    return <div className="relative flex h-full min-w-0 flex-col overflow-y-auto bg-[#f4ead4] p-4 text-[#31291f] sm:p-7" style={{ backgroundImage: "linear-gradient(90deg,rgba(95,65,30,.06),transparent 10%,transparent 90%,rgba(95,65,30,.08))" }}>
      {item ? <>
        {item.image && <>
          {/* eslint-disable-next-line @next/next/no-img-element -- Keep the book usable in standard React. */}
          <img src={item.image.src} alt={item.image.alt} className="mb-4 max-h-60 w-full rounded-sm object-cover" />
        </>}
        {item.title && <h3 className="mb-3 font-serif text-lg leading-tight sm:text-2xl">{item.title}</h3>}
        <div className="font-serif text-xs leading-relaxed sm:text-sm">{item.content}</div>
      </> : <p className="my-auto text-center font-serif italic opacity-50">Fin.</p>}
      <span className="mt-auto block pt-4 text-center font-serif text-[10px] text-[#75634b]">{index + 1 <= pages.length ? index + 1 : ""}</span>
    </div>;
  }
  if (!pages.length) return <p role="status" className={className}>Add pages to open this book.</p>;
  return <section aria-label={title} className={`w-full min-w-0 ${className}`}>
    {!open ? (
      <div className="flex justify-center p-5" style={{ perspective: 1200 }}>
        <button ref={cover} type="button" aria-label={`Open ${title}`} aria-expanded={false} onClick={() => setOpen(true)} className="group relative flex aspect-[3/4] w-64 flex-col items-center justify-center overflow-hidden rounded-r-xl border border-amber-300/30 bg-[#292d26] p-7 text-center text-[#eddcba] shadow-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200" style={{ transform: reduced ? undefined : "rotateY(-16deg) rotateX(4deg)", boxShadow: "8px 8px 0 #d7c9ad,10px 10px 0 #7d6749,20px 30px 50px #0008" }}>
          {coverImage && <>
            {/* eslint-disable-next-line @next/next/no-img-element -- Decorative cover art. */}
            <img src={coverImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
          </>}
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-5 border-r border-black/40 bg-gradient-to-r from-black/50 to-white/5" />
          <span className="absolute inset-4 border border-amber-200/40" aria-hidden="true" />
          <span className="relative text-[10px] uppercase tracking-[0.3em]">{subtitle ?? "An illustrated volume"}</span>
          <span className="relative my-6 font-serif text-4xl">{title}</span>
          {author && <span className="relative text-xs">{author}</span>}
          <span className="relative mt-8 text-[10px] uppercase tracking-widest">Open the book ↗</span>
        </button>
      </div>
    ) : <>
      <div className="mb-3 flex items-center justify-between gap-4 text-xs text-slate-300"><span className="font-serif">{title}</span><button ref={close} type="button" className="rounded-full border border-white/25 px-3 py-2 focus-visible:outline-2 focus-visible:outline-amber-200" onClick={() => { setOpen(false); setTurn(null); }}>Close book</button></div>
      <div className="relative rounded-md bg-[#5a4631] p-1 shadow-2xl sm:p-2" style={{ perspective: 1500, boxShadow: "0 8px 0 #d5c6a7,0 10px 0 #5a4631,0 25px 40px #0006" }} aria-busy={!!turn}>
        <div className="relative grid h-[380px] grid-cols-2 overflow-hidden rounded-sm sm:h-[430px]" aria-label={`Pages ${current * 2 + 1}–${Math.min(current * 2 + 2, pages.length)}`} role="group" inert={!!turn} aria-hidden={!!turn || undefined}>
          {page(turn && !turn.forward ? turn.target * 2 : current * 2)}
          {page(turn?.forward ? turn.target * 2 + 1 : current * 2 + 1)}
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-1 left-1/2 z-10 w-5 -translate-x-1/2 bg-gradient-to-r from-black/5 via-black/20 to-transparent" />
        {turn && <motion.div key={`${current}-${turn.target}`} aria-hidden="true" inert className="absolute inset-y-1 z-20 w-[calc(50%-4px)] sm:inset-y-2 sm:w-[calc(50%-8px)]" style={{ left: turn.forward ? "50%" : undefined, right: turn.forward ? undefined : "50%", transformOrigin: turn.forward ? "left center" : "right center", transformStyle: "preserve-3d" }} initial={{ rotateY: 0 }} animate={{ rotateY: turn.forward ? -180 : 180 }} transition={{ duration: seconds, ease: "easeInOut" }} onAnimationComplete={() => commit(Math.min(turn.target, maxSpread))}>
          <div className="absolute inset-0 overflow-hidden shadow-xl" style={{ backfaceVisibility: "hidden" }}>{page(current * 2 + (turn.forward ? 1 : 0))}</div>
          <div className="absolute inset-0 overflow-hidden shadow-xl" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>{page(turn.target * 2 + (turn.forward ? 0 : 1))}</div>
          <motion.div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.7, 0] }} transition={{ duration: seconds }} />
        </motion.div>}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-white" onKeyDown={event => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); navigate(event.key === "ArrowRight" ? 1 : -1); }
      }}>
        <button type="button" aria-label="Previous pages" disabled={current === 0 || !!turn} onClick={() => navigate(-1)} className="rounded-full border border-white/25 px-4 py-2 focus-visible:outline-2 focus-visible:outline-amber-200 disabled:opacity-30">← Previous</button>
        <span role="status" aria-live="polite">{turn ? "Turning page…" : `Spread ${current + 1} of ${maxSpread + 1}`}</span>
        <button type="button" aria-label="Next pages" disabled={current === maxSpread || !!turn} onClick={() => navigate(1)} className="rounded-full border border-white/25 px-4 py-2 focus-visible:outline-2 focus-visible:outline-amber-200 disabled:opacity-30">Next →</button>
      </div>
    </>}
  </section>;
}
