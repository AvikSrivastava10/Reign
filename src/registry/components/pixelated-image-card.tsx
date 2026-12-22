"use client";

import { useEffect, useRef, useState } from "react";

export interface PixelatedImageCardProps {
  src: string;
  alt: string;
  pixelSize?: number;
  className?: string;
  onError?: (message: string) => void;
}

/** Downsamples the actual image into a tiny canvas, then enlarges without interpolation. */
export function PixelatedImageCard({ src, alt, pixelSize = 4, className = "", onError }: PixelatedImageCardProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const errorCallback = useRef(onError);
  const [state, setState] = useState<{ src: string; status: "loading" | "ready" | "error"; original: boolean }>({ src, status: "loading", original: false });
  useEffect(() => { errorCallback.current = onError; }, [onError]);
  const blockSize = Number.isFinite(pixelSize) ? Math.max(2, Math.min(80, pixelSize)) : 4;
  useEffect(() => {
    let cancelled = false;
    const image = new window.Image();
    image.onload = () => {
      if (cancelled || !canvas.current) return;
      try {
        const context = canvas.current.getContext("2d");
        if (!context || !image.naturalWidth || !image.naturalHeight) throw new Error("Canvas is unavailable.");
        // Work at a bounded reference resolution rather than allocating the uploaded image's full size.
        const width = Math.max(1, Math.round(480 / blockSize));
        const height = Math.max(1, Math.round(width * image.naturalHeight / image.naturalWidth));
        canvas.current.width = width;
        canvas.current.height = Math.min(4096, height);
        context.imageSmoothingEnabled = true;
        context.drawImage(image, 0, 0, width, canvas.current.height);
        setState({ src, status: "ready", original: false });
      } catch {
        setState({ src, status: "error", original: false });
        errorCallback.current?.("This image could not be pixelated.");
      }
    };
    image.onerror = () => {
      if (cancelled) return;
      setState({ src, status: "error", original: false });
      errorCallback.current?.("This image could not be loaded.");
    };
    image.src = src;
    return () => { cancelled = true; image.onload = null; image.onerror = null; };
  }, [src, blockSize]);
  const status = state.src === src ? state.status : "loading";
  const showOriginal = status === "ready" && state.original;
  return <figure className={`m-0 w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-slate-950 ${className}`}>
    <div className="relative flex min-h-64 items-center justify-center overflow-hidden bg-slate-900">
      <div className="relative w-full">
      <canvas ref={canvas} role="img" aria-label={alt} aria-hidden={showOriginal || status !== "ready" || undefined} className="block h-auto w-full" style={{ imageRendering: "pixelated", visibility: status === "ready" && !showOriginal ? "visible" : "hidden" }} />
      {showOriginal && <>
        {/* eslint-disable-next-line @next/next/no-img-element -- Display the same user-supplied source in standard React without framework image configuration. */}
        <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-fill" onError={() => {
          setState({ src, status: "error", original: false });
          errorCallback.current?.("The original image could not be displayed.");
        }} />
      </>}
      </div>
      {status !== "ready" && <p role="status" className="absolute inset-0 flex items-center justify-center p-6 text-sm text-white/60">{status === "error" ? "Unable to display this image. Choose another image." : "Building pixels…"}</p>}
    </div>
    <figcaption className="space-y-3 p-4 text-xs text-slate-300">
      <div className="flex items-center justify-between gap-4"><span>{alt}</span><span role="status" aria-live="polite" className="shrink-0 font-mono text-amber-200">{showOriginal ? "Original image" : `${blockSize}px blocks`}</span></div>
      <button type="button" disabled={status !== "ready"} onClick={() => setState(current => ({ ...current, original: !current.original }))} className="w-full cursor-pointer rounded-full border border-white/25 px-4 py-2 text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 disabled:cursor-not-allowed disabled:opacity-40">{showOriginal ? "Show pixelated" : "Show original"}</button>
    </figcaption>
  </figure>;
}
