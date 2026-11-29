"use client";

import type { RegistryItem } from "@/lib/registry-schema";
import type { PlaygroundValues } from "@/lib/playground-code";
import { AnimatedButton } from "@/registry/components/animated-button";
import { GlowCard } from "@/registry/components/glow-card";
import { TextReveal } from "@/registry/components/text-reveal";
import { getDefaultPlaygroundValues } from "@/lib/playground-code";

interface ComponentPreviewProps {
  item: RegistryItem;
  values?: PlaygroundValues;
  background?: "dark" | "light" | "grid";
  onAction?: () => void;
}

function stringValue(values: PlaygroundValues, name: string, fallback: string): string {
  const value = values[name];
  return typeof value === "string" ? value : fallback;
}

function numberValue(values: PlaygroundValues, name: string, fallback: number): number {
  const value = values[name];
  return typeof value === "number" ? value : fallback;
}

function booleanValue(values: PlaygroundValues, name: string, fallback: boolean): boolean {
  const value = values[name];
  return typeof value === "boolean" ? value : fallback;
}

function oneOf<T extends string>(value: string, options: readonly T[], fallback: T): T {
  return options.find((option) => option === value) ?? fallback;
}

export function ComponentPreview({
  item,
  values = getDefaultPlaygroundValues(item),
  background = item.preview.defaultBackground,
  onAction,
}: ComponentPreviewProps) {
  switch (item.preview.component) {
    case "animated-button":
      return (
        <AnimatedButton
          disabled={booleanValue(values, "disabled", false)}
          motionIntensity={oneOf(stringValue(values, "motionIntensity", "balanced"), ["subtle", "balanced", "expressive"] as const, "balanced")}
          onClick={onAction}
          size={oneOf(stringValue(values, "size", "md"), ["sm", "md", "lg"] as const, "md")}
          variant={oneOf(stringValue(values, "variant", "solid"), ["solid", "outline"] as const, "solid")}
          className={background === "light" ? "!border-black/15 !bg-black/[0.03] !text-[#171b15] hover:!bg-black/[0.06]" : ""}
        >
          {stringValue(values, "children", "Button")}
        </AnimatedButton>
      );
    case "text-reveal":
      return (
        <TextReveal
          key={[
            stringValue(values, "text", ""),
            numberValue(values, "duration", 0.48),
            numberValue(values, "delay", 0),
            numberValue(values, "stagger", 0.035),
            stringValue(values, "direction", "up"),
            stringValue(values, "trigger", "in-view"),
          ].join(":")}
          align={oneOf(stringValue(values, "align", "center"), ["left", "center", "right"] as const, "center")}
          className={`max-w-lg text-xl font-medium leading-relaxed tracking-tight ${
            background === "light" ? "text-[#171b15]" : "text-white"
          }`}
          delay={numberValue(values, "delay", 0)}
          direction={oneOf(stringValue(values, "direction", "up"), ["up", "down", "left", "right"] as const, "up")}
          duration={numberValue(values, "duration", 0.48)}
          stagger={numberValue(values, "stagger", 0.035)}
          text={stringValue(values, "text", "")}
          trigger={oneOf(stringValue(values, "trigger", "in-view"), ["in-view", "immediate"] as const, "in-view")}
        />
      );
    case "glow-border-card":
      return (
        <GlowCard
          className="w-full max-w-sm"
          glowColor={stringValue(values, "glowColor", "#c6ff7a")}
          glowIntensity={numberValue(values, "glowIntensity", 0.75)}
          radius={numberValue(values, "radius", 22)}
        >
          <div className="component-preview-card-content">
            {stringValue(values, "children", "Card content")}
          </div>
        </GlowCard>
      );
  }
}
