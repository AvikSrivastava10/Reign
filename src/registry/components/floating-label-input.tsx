"use client";

import { AnimatedInput } from "./animated-input";
import type { AnimatedInputProps } from "./animated-input";

export type FloatingLabelInputProps = Omit<AnimatedInputProps, "labelMode">;

export function FloatingLabelInput(props: FloatingLabelInputProps) {
  return <AnimatedInput {...props} labelMode="floating" />;
}
