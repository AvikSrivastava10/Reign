"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

export interface TypewriterTextProps {
  text?: string;
  texts?: readonly string[];
  className?: string;
  speed?: number;
  deletingSpeed?: number;
  delay?: number;
  cursor?: boolean;
  loop?: boolean;
}

interface TypewriterCycleProps {
  phrases: readonly string[];
  speed: number;
  deletingSpeed: number;
  delay: number;
  cursor: boolean;
  loop: boolean;
  className: string;
}

function subscribeToNothing() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

function parsePhrases(serialized: string): string[] {
  const parsed: unknown = JSON.parse(serialized);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((phrase): phrase is string => typeof phrase === "string" && phrase.length > 0);
}

function TypewriterCycle({
  phrases,
  speed,
  deletingSpeed,
  delay,
  cursor,
  loop,
  className,
}: TypewriterCycleProps) {
  const reduceMotion = useReducedMotion();
  const isMounted = useSyncExternalStore(subscribeToNothing, getClientSnapshot, getServerSnapshot);
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    if (!isMounted || reduceMotion || phrases.length === 0 || phrases.every((phrase) => phrase.length === 0)) return;

    let phraseIndex = 0;
    let currentText = "";
    let characterCount = 0;
    let deleting = false;
    let timeout = 0;
    const characters = phrases.map((phrase) => Array.from(phrase));

    function tick() {
      const phraseCharacters = characters[phraseIndex] ?? [];
      if (deleting) {
        characterCount = Math.max(0, characterCount - 1);
        currentText = phraseCharacters.slice(0, characterCount).join("");
        setDisplayedText(currentText);
        if (characterCount === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          characterCount = 0;
          timeout = window.setTimeout(tick, Math.max(0, delay));
        } else {
          timeout = window.setTimeout(tick, Math.max(12, deletingSpeed));
        }
        return;
      }

      characterCount = Math.min(phraseCharacters.length, characterCount + 1);
      currentText = phraseCharacters.slice(0, characterCount).join("");
      setDisplayedText(currentText);
      if (characterCount === phraseCharacters.length) {
        if (!loop && phraseIndex === phrases.length - 1) return;
        deleting = true;
        timeout = window.setTimeout(tick, Math.max(0, delay));
      } else {
        timeout = window.setTimeout(tick, Math.max(12, speed));
      }
    }

    timeout = window.setTimeout(tick, Math.max(0, delay));
    return () => window.clearTimeout(timeout);
  }, [delay, deletingSpeed, isMounted, loop, phrases, reduceMotion, speed]);

  const accessibleText = phrases.join(" ");
  const hasReducedMotion = isMounted && reduceMotion === true;

  return (
    <span className={className}>
      <span aria-hidden="true">{hasReducedMotion ? phrases[0] ?? "" : displayedText}</span>
      {cursor && (
        <motion.span
          aria-hidden="true"
          animate={hasReducedMotion ? undefined : { opacity: [1, 0, 1] }}
          className="ml-1 inline-block h-[1em] w-0.5 translate-y-0.5 bg-current"
          transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
        />
      )}
      <span className="sr-only">{accessibleText}</span>
    </span>
  );
}

export function TypewriterText({
  text = "",
  texts,
  className = "",
  speed = 42,
  deletingSpeed = 22,
  delay = 700,
  cursor = true,
  loop = true,
}: TypewriterTextProps) {
  const phraseSource = JSON.stringify(texts?.length ? texts : [text]);
  const stablePhrases = useMemo(() => {
    const parsed = parsePhrases(phraseSource);
    return parsed.length > 0 ? parsed : [text];
  }, [phraseSource, text]);
  const cycleKey = JSON.stringify([stablePhrases, speed, deletingSpeed, delay, cursor, loop]);

  return (
    <TypewriterCycle
      className={className}
      cursor={cursor}
      delay={delay}
      deletingSpeed={deletingSpeed}
      key={cycleKey}
      loop={loop}
      phrases={stablePhrases}
      speed={speed}
    />
  );
}
