"use client";

import { AnimatedButtonPreview } from "./animated-button-preview";
import { GlowCardPreview } from "./glow-card-preview";
import { TextRevealPreview } from "./text-reveal-preview";

const previews = {
  "animated-button": AnimatedButtonPreview,
  "text-reveal": TextRevealPreview,
  "glow-card": GlowCardPreview,
};

export function ComponentPreview({ name }: { name: string }) {
  const Preview = previews[name as keyof typeof previews];

  if (!Preview) {
    return <p className="text-sm text-white/50">Preview unavailable.</p>;
  }

  return <Preview />;
}
