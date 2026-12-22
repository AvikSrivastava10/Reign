"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

export interface ClothPoint { x: number; y: number; z: number; px: number; py: number; pz: number; u: number; v: number; fixed: boolean }
export interface ClothMesh { points: ClothPoint[]; edges: { a: number; b: number; length: number }[]; columns: number; rows: number }
export interface ClothGrip { index: number; x: number; y: number; z: number }

/** Structural and diagonal links prevent the textured sheet from stretching into rubber. */
export function createClothMesh(pinned = true): ClothMesh {
  const columns = 12, rows = 16;
  const points: ClothPoint[] = [], edges: ClothMesh["edges"] = [];
  for (let row = 0; row <= rows; row++) for (let column = 0; column <= columns; column++) {
    const x = 220 + column * 280 / columns, y = 65 + row * 360 / rows;
    points.push({ x, y, z: 0, px: x, py: y, pz: 0, u: column / columns, v: row / rows, fixed: pinned && row === 0 && (column === 0 || column === columns) });
  }
  function link(a: number, b: number) { const p = points[a], q = points[b]; edges.push({ a, b, length: Math.hypot(p.x - q.x, p.y - q.y) }); }
  for (let row = 0; row <= rows; row++) for (let column = 0; column <= columns; column++) {
    const i = row * (columns + 1) + column;
    if (column < columns) link(i, i + 1);
    if (row < rows) link(i, i + columns + 1);
    if (column < columns && row < rows) { link(i, i + columns + 2); link(i + 1, i + columns + 1); }
  }
  return { points, edges, columns, rows };
}

export function stepCloth(mesh: ClothMesh, grip: ClothGrip | null, stiffness = 0.8, reduced = false) {
  const strength = Number.isFinite(stiffness) ? Math.max(0.1, Math.min(1, stiffness)) : 0.8;
  const anchored = mesh.points.some(p => p.fixed);
  for (const p of mesh.points) {
    if (p.fixed) continue;
    const { x, y, z } = p;
    p.x += reduced ? 0 : (p.x - p.px) * 0.94;
    p.y += reduced ? 0 : (p.y - p.py) * 0.94 + (anchored ? 0.12 : 0);
    p.z += reduced ? 0 : (p.z - p.pz) * 0.94 - p.z * 0.001;
    p.px = x; p.py = y; p.pz = z;
  }
  for (let iteration = 0; iteration < 8; iteration++) {
    for (const edge of mesh.edges) {
      const a = mesh.points[edge.a], b = mesh.points[edge.b];
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
      const length = Math.hypot(dx, dy, dz) || 1;
      const correction = (length - edge.length) / length * strength;
      const movableA = !a.fixed && grip?.index !== edge.a, movableB = !b.fixed && grip?.index !== edge.b;
      const divisor = Number(movableA) + Number(movableB) || 1;
      if (movableA) { a.x += dx * correction / divisor; a.y += dy * correction / divisor; a.z += dz * correction / divisor; }
      if (movableB) { b.x -= dx * correction / divisor; b.y -= dy * correction / divisor; b.z -= dz * correction / divisor; }
    }
    if (grip && mesh.points[grip.index] && !mesh.points[grip.index].fixed) {
      Object.assign(mesh.points[grip.index], { x: grip.x, y: grip.y, z: grip.z, px: grip.x, py: grip.y, pz: grip.z });
    }
    for (const p of mesh.points) { p.x = Math.max(15, Math.min(705, p.x)); p.y = Math.max(15, Math.min(525, p.y)); p.z = Math.max(-180, Math.min(220, p.z)); }
  }
}

function project(p: ClothPoint) { const scale = 900 / (900 - p.z); return { x: 360 + (p.x - 360) * scale, y: 270 + (p.y - 270) * scale }; }

/** Map each source-image triangle onto its deformed cloth triangle. No pixel readback is needed. */
export function drawCloth(context: CanvasRenderingContext2D, mesh: ClothMesh, image: HTMLImageElement) {
  context.clearRect(0, 0, 720, 540);
  const triangles: number[][] = [];
  for (let row = 0; row < mesh.rows; row++) for (let column = 0; column < mesh.columns; column++) {
    const i = row * (mesh.columns + 1) + column;
    triangles.push([i, i + 1, i + mesh.columns + 1], [i + 1, i + mesh.columns + 2, i + mesh.columns + 1]);
  }
  triangles.sort((a, b) => a.reduce((sum, i) => sum + mesh.points[i].z, 0) - b.reduce((sum, i) => sum + mesh.points[i].z, 0));
  for (const triangle of triangles) {
    const points = triangle.map(i => mesh.points[i]);
    const [a, b, c] = points.map(project);
    const [s, t, u] = points.map(p => ({ x: p.u * image.naturalWidth, y: p.v * image.naturalHeight }));
    const det = (t.x - s.x) * (u.y - s.y) - (u.x - s.x) * (t.y - s.y);
    if (Math.abs(det) < 0.001) continue;
    const ax = ((b.x - a.x) * (u.y - s.y) - (c.x - a.x) * (t.y - s.y)) / det;
    const bx = ((c.x - a.x) * (t.x - s.x) - (b.x - a.x) * (u.x - s.x)) / det;
    const ay = ((b.y - a.y) * (u.y - s.y) - (c.y - a.y) * (t.y - s.y)) / det;
    const by = ((c.y - a.y) * (t.x - s.x) - (b.y - a.y) * (u.x - s.x)) / det;
    context.save(); context.beginPath(); context.moveTo(a.x, a.y); context.lineTo(b.x, b.y); context.lineTo(c.x, c.y); context.closePath(); context.clip();
    context.transform(ax, ay, bx, by, a.x - ax * s.x - bx * s.y, a.y - ay * s.x - by * s.y);
    context.drawImage(image, 0, 0);
    context.restore();
    const shade = Math.min(0.35, Math.abs(points[0].z - points[2].z) / 120);
    context.fillStyle = `rgba(0,0,0,${shade})`; context.fill();
  }
}

export interface ClothImageProps { src: string; alt: string; pinned?: boolean; stiffness?: number; onGrabChange?: (holding: boolean) => void; className?: string }

export function ClothImage(props: ClothImageProps) {
  const reduced = useReducedMotion();
  return <ClothSurface key={`${props.src}:${props.pinned ?? true}:${reduced}`} {...props} />;
}

function ClothSurface({ src, alt, pinned = true, stiffness = 0.8, onGrabChange, className = "" }: ClothImageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const mesh = useRef(createClothMesh(pinned));
  const grip = useRef<ClothGrip | null>(null);
  const pointer = useRef<number | null>(null);
  const callback = useRef(onGrabChange);
  const strength = useRef(stiffness);
  const reduced = useReducedMotion();
  const [holding, setHolding] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => { callback.current = onGrabChange; strength.current = stiffness; }, [onGrabChange, stiffness]);
  function release() { if (grip.current) { grip.current = null; setHolding(false); callback.current?.(false); } pointer.current = null; }
  function hold(next: ClothGrip) { if (!grip.current) callback.current?.(true); grip.current = next; setHolding(true); }
  useEffect(() => {
    mesh.current = createClothMesh(pinned);
    grip.current = null; pointer.current = null;
    let alive = true, frame = 0, last = 0;
    const image = new window.Image();
    let context: CanvasRenderingContext2D | null | undefined;
    function tick(now: number) {
      if (!alive || !context) return;
      if (now - last >= 1000 / 60) { stepCloth(mesh.current, grip.current, strength.current, !!reduced); drawCloth(context, mesh.current, image); last = now; }
      frame = requestAnimationFrame(tick);
    }
    image.onload = () => { if (!alive) return; context = canvas.current?.getContext("2d"); if (!context || !image.naturalWidth) { setState("error"); return; } setState("ready"); frame = requestAnimationFrame(tick); };
    image.onerror = () => { if (alive) setState("error"); };
    image.src = src;
    return () => { alive = false; cancelAnimationFrame(frame); image.onload = null; image.onerror = null; if (grip.current) callback.current?.(false); };
  }, [src, pinned, reduced]);
  function fold(left: boolean) {
    const i = mesh.current.points.length - (left ? mesh.current.columns + 1 : 1);
    hold({ index: i, x: left ? 460 : 260, y: 220, z: 140 });
  }
  return <figure className={`w-full ${className}`}>
    <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[radial-gradient(ellipse_at_top,#263c3a,#0a1218)]">
      <canvas ref={canvas} width={720} height={540} role="img" aria-label={alt} tabIndex={state === "ready" ? 0 : -1}
        className="block w-full touch-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-emerald-300" style={{ cursor: holding ? "grabbing" : "grab" }}
        onPointerDown={event => {
          if (state !== "ready" || event.button !== 0 || pointer.current !== null) return;
          const box = event.currentTarget.getBoundingClientRect();
          const x = (event.clientX - box.left) * 720 / box.width, y = (event.clientY - box.top) * 540 / box.height;
          let nearest = -1, distance = 45;
          mesh.current.points.forEach((p, index) => { const q = project(p), d = Math.hypot(q.x - x, q.y - y); if (!p.fixed && d < distance) { distance = d; nearest = index; } });
          if (nearest < 0) return;
          event.currentTarget.setPointerCapture(event.pointerId); pointer.current = event.pointerId;
          hold({ index: nearest, x: 360 + (x - 360) * 800 / 900, y: 270 + (y - 270) * 800 / 900, z: 100 }); event.currentTarget.focus();
        }}
        onPointerMove={event => {
          if (!grip.current || pointer.current !== event.pointerId) return;
          const box = event.currentTarget.getBoundingClientRect();
          grip.current.x = Math.max(25, Math.min(695, 360 + ((event.clientX - box.left) * 720 / box.width - 360) * 800 / 900));
          grip.current.y = Math.max(25, Math.min(515, 270 + ((event.clientY - box.top) * 540 / box.height - 270) * 800 / 900));
        }}
        onPointerUp={event => { if (pointer.current === event.pointerId) { event.currentTarget.releasePointerCapture(event.pointerId); release(); } }}
        onPointerCancel={event => { if (pointer.current === event.pointerId) release(); }} onLostPointerCapture={event => { if (pointer.current === event.pointerId) release(); }}
        onKeyDown={event => {
          if (event.key === " " || event.key === "Enter") { event.preventDefault(); if (grip.current) release(); else { const index = Math.floor(mesh.current.points.length / 2); const p = mesh.current.points[index]; hold({ index, x: p.x, y: p.y, z: 100 }); } }
          if (event.key === "Escape") release();
          if (grip.current && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) { event.preventDefault(); const amount = event.shiftKey ? 30 : 10; grip.current.x = Math.max(25, Math.min(695, grip.current.x + (event.key === "ArrowRight" ? amount : event.key === "ArrowLeft" ? -amount : 0))); grip.current.y = Math.max(25, Math.min(515, grip.current.y + (event.key === "ArrowDown" ? amount : event.key === "ArrowUp" ? -amount : 0))); }
        }} />
      {state !== "ready" && <p role="status" className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-white">{state === "error" ? "Unable to display this image. Check the image URL." : "Loading fabric…"}</p>}
    </div>
    <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs text-white">
      <button type="button" disabled={state !== "ready"} onClick={() => fold(true)} className="rounded-full border border-white/25 px-4 py-2 disabled:opacity-40">Fold left corner</button>
      <button type="button" disabled={state !== "ready"} onClick={() => fold(false)} className="rounded-full border border-white/25 px-4 py-2 disabled:opacity-40">Fold right corner</button>
      <button type="button" disabled={!holding} onClick={release} className="rounded-full border border-white/25 px-4 py-2 disabled:opacity-40">Release</button>
      <button type="button" onClick={() => { release(); mesh.current = createClothMesh(pinned); }} className="rounded-full border border-white/25 px-4 py-2">Reset cloth</button>
    </div>
    <figcaption className="mt-3 text-center text-xs leading-relaxed text-slate-300">Grab the image and drag to lift and fold it. Keyboard: Enter to grab, arrow keys to move, Escape to release.{reduced ? " Momentum is disabled for reduced motion." : ""}<span role="status" aria-live="polite" className="block pt-1">{holding ? "Holding fabric" : "Fabric released"}</span></figcaption>
  </figure>;
}
