"use client";

import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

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
  const [turn, setTurn] = useState<{ target: number; forward: boolean; phase: "dragging" | "settling"; complete: boolean } | null>(null);
  const angle = useMotionValue(0);
  const bend = useMotionValue(0);
  const reduced = useReducedMotion();
  const cover = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const opened = useRef(defaultOpen);
  const pending = useRef<number | null>(null);
  const gesture = useRef<{ x: number; y: number; id: number } | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; width: number; target: number; forward: boolean; progress: number; moved: boolean; element: HTMLButtonElement } | null>(null);
  const suppressClick = useRef(false);
  useEffect(() => {
    if (open) { close.current?.focus(); opened.current = true; }
    else if (opened.current) cover.current?.focus();
  }, [open]);
  const maxSpread = Math.max(0, Math.ceil(pages.length / 2) - 1);
  const current = Math.min(spread, maxSpread);
  const seconds = Number.isFinite(duration) ? Math.max(0.2, Math.min(3, duration)) : 0.9;
  const commit = useCallback((next: number, complete = true) => {
    if (pending.current === null) return;
    pending.current = null;
    setTurn(null);
    if (complete) { setSpread(next); onSpreadChange?.(next); }
  }, [onSpreadChange]);
  // A background tab or a cancelled animation must never leave navigation locked.
  useEffect(() => {
    if (!turn || turn.phase === "dragging") return;
    const destination = turn.complete ? (turn.forward ? -180 : 180) : 0;
    const remaining = Math.max(0.15, seconds * Math.abs(destination - angle.get()) / 180);
    const finish = () => commit(Math.min(turn.target, maxSpread), turn.complete);
    const rotation = animate(angle, destination, { duration: remaining, ease: [0.45, 0.05, 0.35, 1], onComplete: finish });
    const flatten = animate(bend, 0, { duration: remaining });
    const timer = setTimeout(finish, remaining * 1000 + 150);
    return () => { rotation.stop(); flatten.stop(); clearTimeout(timer); };
  }, [turn, seconds, maxSpread, commit, angle, bend]);
  function navigate(offset: number) {
    if (pending.current !== null) return;
    const next = Math.min(maxSpread, Math.max(0, current + offset));
    if (next === current) return;
    pending.current = next;
    angle.set(0); bend.set(0);
    if (reduced) commit(next);
    else setTurn({ target: next, forward: offset > 0, phase: "settling", complete: true });
  }
  function beginDrag(event: ReactPointerEvent<HTMLButtonElement>, forward: boolean) {
    if (event.button !== 0 || pending.current !== null || event.isPrimary === false) return;
    const target = Math.max(0, Math.min(maxSpread, current + (forward ? 1 : -1)));
    const width = board.current?.getBoundingClientRect().width ?? 0;
    if (target === current || width <= 0) return;
    event.preventDefault(); event.stopPropagation(); event.currentTarget.focus();
    event.currentTarget.setPointerCapture(event.pointerId);
    suppressClick.current = false; gesture.current = null;
    pending.current = target; angle.set(0); bend.set(0);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, width, target, forward, progress: 0, moved: false, element: event.currentTarget };
    setTurn({ target, forward, phase: "dragging", complete: false });
  }
  function moveDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    const grip = drag.current;
    if (!grip || grip.id !== event.pointerId) return;
    event.preventDefault(); event.stopPropagation();
    const dx = event.clientX - grip.x, dy = event.clientY - grip.y;
    grip.moved ||= Math.hypot(dx, dy) > 6;
    grip.progress = Math.max(0, Math.min(1, (grip.forward ? -dx : dx) / grip.width));
    // Invert the hinged page's projected horizontal position instead of playing a timed animation.
    const degrees = Math.acos(1 - 2 * grip.progress) * 180 / Math.PI;
    angle.set((grip.forward ? -1 : 1) * degrees);
    bend.set(Math.max(-20, Math.min(20, Math.atan2(dy * (grip.forward ? 1 : -1), grip.width / 2) * 180 / Math.PI)));
  }
  function endDrag(event: ReactPointerEvent<HTMLButtonElement>, cancelled = false) {
    const grip = drag.current;
    if (!grip || grip.id !== event.pointerId) return;
    event.preventDefault(); event.stopPropagation();
    drag.current = null; suppressClick.current = true;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    const complete = !cancelled && (!grip.moved || grip.progress >= 0.45);
    if (reduced) commit(grip.target, complete);
    else setTurn({ target: grip.target, forward: grip.forward, phase: "settling", complete });
  }
  function cornerClick(offset: number, detail: number) {
    if (suppressClick.current && detail !== 0) { suppressClick.current = false; return; }
    suppressClick.current = false;
    navigate(offset);
  }
  function page(index: number) {
    const item = pages[index];
    return <div key={item?.id ?? `blank-${index}`} data-book-page={index} tabIndex={0} role="group" aria-label={`Page ${index + 1}`} className="relative flex h-full min-w-0 flex-col overflow-y-auto bg-[#f4ead4] px-4 pb-12 pt-5 text-[#31291f] outline-offset-[-3px] [&::-webkit-scrollbar]:hidden sm:px-7 sm:pt-7" style={{ scrollbarWidth: "none", backgroundImage: "linear-gradient(90deg,rgba(95,65,30,.06),transparent 10%,transparent 90%,rgba(95,65,30,.08))" }}>
      {item ? <>
        {item.image && <>
          {/* eslint-disable-next-line @next/next/no-img-element -- Keep the book usable in standard React. */}
          <img src={item.image.src} alt={item.image.alt} draggable={false} className="mb-4 max-h-60 w-full rounded-sm object-cover" />
        </>}
        {item.title && <h3 className="mb-3 font-serif text-lg leading-tight sm:text-2xl">{item.title}</h3>}
        <div className="whitespace-pre-line font-serif text-sm leading-relaxed">{item.content}</div>
      </> : <p className="my-auto text-center font-serif italic opacity-50">Fin.</p>}
      <span className="mt-auto block pt-4 text-center font-serif text-[10px] text-[#75634b]">{index + 1 <= pages.length ? index + 1 : ""}</span>
    </div>;
  }
  if (!pages.length) return <p role="status" className={className}>Add pages to open this book.</p>;
  return <section aria-label={title} className={`w-full min-w-0 ${className}`} onKeyDown={event => {
    const target = event.target as HTMLElement;
    if (!open || target.closest("input,textarea,select,[contenteditable=true]") || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); navigate(event.key === "ArrowRight" ? 1 : -1); }
  }}>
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
          <span className="relative mt-8 text-[10px] uppercase tracking-widest">Open the book</span>
        </button>
      </div>
    ) : <>
      <div className="mb-3 flex items-center justify-between gap-4 text-xs text-slate-300"><span className="font-serif">{title}</span><button ref={close} type="button" className="rounded-full border border-white/25 px-3 py-2 focus-visible:outline-2 focus-visible:outline-amber-200" onClick={() => { pending.current = null; const grip = drag.current; drag.current = null; if (grip?.element.hasPointerCapture?.(grip.id)) grip.element.releasePointerCapture(grip.id); setOpen(false); setTurn(null); }}>Close book</button></div>
      <p className="mb-4 text-center text-xs text-slate-300">Tap either page to turn, or grab an outer bottom corner and drag. Pull back to cancel. You can also use the arrow keys.</p>
      <div ref={board} className="relative touch-pan-y rounded-md border-[6px] border-[#5a4631] bg-[#5a4631] shadow-2xl" style={{ perspective: "1200px", perspectiveOrigin: "50% 35%", transformStyle: "preserve-3d", cursor: turn?.phase === "dragging" ? "grabbing" : undefined, boxShadow: "0 3px 0 #f1e3c6,0 6px 0 #b5a185,0 9px 0 #f1e3c6,0 12px 0 #5a4631,0 30px 50px #0008" }} aria-busy={!!turn}
        onPointerDown={event => { if (event.button === 0 && !((event.target as HTMLElement).closest("button,a,input,textarea,select,[contenteditable=true]"))) { suppressClick.current = false; gesture.current = { x: event.clientX, y: event.clientY, id: event.pointerId }; } }}
        onPointerUp={event => {
          const start = gesture.current; gesture.current = null;
          if (!start || start.id !== event.pointerId || window.getSelection()?.toString()) return;
          const dx = event.clientX - start.x, dy = event.clientY - start.y;
          if (Math.hypot(dx, dy) > 6) suppressClick.current = true;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) navigate(dx < 0 ? 1 : -1);
        }} onClick={event => {
          if ((event.target as HTMLElement).closest("button,a,input,textarea,select,[contenteditable=true],[role=button]")) return;
          if (suppressClick.current && event.detail !== 0) { suppressClick.current = false; return; }
          if (window.getSelection()?.toString()) return;
          const leaf = (event.target as HTMLElement).closest<HTMLElement>("[data-book-page]");
          if (leaf) navigate(Number(leaf.dataset.bookPage) % 2 === 0 ? -1 : 1);
        }} onPointerCancel={() => { gesture.current = null; suppressClick.current = true; }} onPointerLeave={() => { gesture.current = null; }}>
        <div className="relative grid h-[380px] grid-cols-2 overflow-hidden rounded-sm sm:h-[430px]" aria-label={`Pages ${current * 2 + 1}–${Math.min(current * 2 + 2, pages.length)}`} role="group" inert={!!turn} aria-hidden={!!turn || undefined}>
          {page(turn && !turn.forward ? turn.target * 2 : current * 2)}
          {page(turn?.forward ? turn.target * 2 + 1 : current * 2 + 1)}
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-6 -translate-x-1/2 bg-gradient-to-r from-black/5 via-black/25 to-transparent" />
        <>
          <button type="button" aria-label="Turn left page" disabled={current === 0} aria-disabled={!!turn || current === 0} onPointerDown={event => beginDrag(event, false)} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={event => endDrag(event, true)} onLostPointerCapture={event => endDrag(event, true)} onClick={event => cornerClick(-1, event.detail)} style={{ touchAction: "none", cursor: turn?.phase === "dragging" ? "grabbing" : "grab" }} className="absolute bottom-0 left-0 z-10 h-12 w-12 bg-transparent focus-visible:outline-2 focus-visible:outline-amber-700 disabled:invisible" />
          <button type="button" aria-label="Turn right page" disabled={current === maxSpread} aria-disabled={!!turn || current === maxSpread} onPointerDown={event => beginDrag(event, true)} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={event => endDrag(event, true)} onLostPointerCapture={event => endDrag(event, true)} onClick={event => cornerClick(1, event.detail)} style={{ touchAction: "none", cursor: turn?.phase === "dragging" ? "grabbing" : "grab" }} className="absolute bottom-0 right-0 z-10 h-12 w-12 bg-transparent focus-visible:outline-2 focus-visible:outline-amber-700 disabled:invisible" />
        </>
        {turn && <motion.div data-book-sheet data-turn-phase={turn.phase} key={`${current}-${turn.target}`} aria-hidden="true" inert className="pointer-events-none absolute inset-y-0 z-20" style={{ width: "50%", left: turn.forward ? "50%" : undefined, right: turn.forward ? undefined : "50%", transformOrigin: turn.forward ? "left center" : "right center", transformStyle: "preserve-3d", willChange: "transform", rotateY: angle, skewY: bend }}>
          <div data-book-face="front" className="absolute inset-0 overflow-hidden shadow-2xl" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: "translateZ(0.5px)" }}>{page(current * 2 + (turn.forward ? 1 : 0))}</div>
          <div data-book-face="back" className="absolute inset-0 overflow-hidden shadow-2xl" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: "rotateY(180deg) translateZ(0.5px)" }}>{page(turn.target * 2 + (turn.forward ? 0 : 1))}</div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
        </motion.div>}
      </div>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-4 text-xs text-white">
        <button type="button" aria-label="Previous pages" disabled={current === 0 || !!turn} onClick={() => navigate(-1)} className="rounded-full border border-white/25 px-4 py-2 focus-visible:outline-2 focus-visible:outline-amber-200 disabled:opacity-30">Previous</button>
        <span role="status" aria-live="polite">{turn ? turn.phase === "dragging" ? "Dragging page…" : turn.complete ? "Turning page…" : "Returning page…" : `Pages ${current * 2 + 1}–${Math.min(current * 2 + 2, pages.length)} of ${pages.length}`}</span>
        <button type="button" aria-label="Next pages" disabled={current === maxSpread || !!turn} onClick={() => navigate(1)} className="rounded-full border border-white/25 px-4 py-2 focus-visible:outline-2 focus-visible:outline-amber-200 disabled:opacity-30">Next</button>
      </div>
    </>}
  </section>;
}
