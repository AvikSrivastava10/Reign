"use client";

import { AnimatedButton } from "@/registry/components/animated-button";

export function AnimatedButtonPreview() {
  return (
    <div className="flex flex-col items-center gap-4">
      <AnimatedButton>Explore the collection</AnimatedButton>
      <p className="text-xs text-white/40">Hover, then click</p>
    </div>
  );
}
