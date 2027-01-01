"use client";
import "./drag-and-drop-list.css";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface ReorderableListItem {
  id: string;
  label: string;
}

export interface DragAndDropListProps {
  items: readonly ReorderableListItem[];
  ariaLabel?: string;
  className?: string;
  onItemsChange?: (items: ReorderableListItem[]) => void;
}

function moveItem(
  items: readonly ReorderableListItem[],
  fromIndex: number,
  toIndex: number,
): ReorderableListItem[] {
  if (fromIndex < 0 || toIndex < 0 || fromIndex >= items.length || toIndex >= items.length || fromIndex === toIndex) {
    return [...items];
  }
  const next = [...items];
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
  return next;
}

export function DragAndDropList({
  items,
  ariaLabel = "Reorderable list",
  className = "",
  onItemsChange,
}: DragAndDropListProps) {
  const reducedMotion = useReducedMotion();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);

  function reorder(fromId: string, toId: string) {
    const fromIndex = items.findIndex((item) => item.id === fromId);
    const toIndex = items.findIndex((item) => item.id === toId);
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
    const next = [...items];
    const [item] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, item);
    onItemsChange?.(next);
  }

  function moveBy(index: number, offset: number) {
    onItemsChange?.(moveItem(items, index, index + offset));
  }

  return (
    <ol aria-label={ariaLabel} className={`reign-sequence-clips w-full space-y-2 ${className}`}>
      <AnimatePresence initial={false}>
        {items.map((item, index) => (
          <motion.li
            animate={{ opacity: 1, y: 0 }}
            className={`flex items-center gap-3 rounded-xl border bg-white/[0.035] px-3 py-2.5 ${targetId === item.id ? "border-blue-400/70" : "border-white/10"}`}
            exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
            initial={reducedMotion ? false : { opacity: 0, y: 5 }}
            key={item.id}
            layout={!reducedMotion}
            onDragOver={(event) => {
              event.preventDefault();
              setTargetId(item.id);
            }}
            onDrop={(event) => {
              event.preventDefault();
              const sourceId = event.dataTransfer.getData("text/plain") || draggedId;
              if (sourceId) reorder(sourceId, item.id);
              setDraggedId(null);
              setTargetId(null);
            }}
            transition={{ duration: 0.18 }}
          >
            <button
              aria-label={`Drag or move ${item.label}`}
              className="cursor-grab touch-none rounded-md px-1 text-white/45 hover:text-blue-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 active:cursor-grabbing"
              draggable
              onDragEnd={() => {
                setDraggedId(null);
                setTargetId(null);
              }}
              onDragStart={(event) => {
                setDraggedId(item.id);
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", item.id);
              }}
              onKeyDown={(event) => {
                if (event.altKey && event.key === "ArrowUp") {
                  event.preventDefault();
                  moveBy(index, -1);
                }
                if (event.altKey && event.key === "ArrowDown") {
                  event.preventDefault();
                  moveBy(index, 1);
                }
              }}
              type="button"
            >
              <span aria-hidden="true">⠿</span>
            </button>
            <span className="min-w-0 flex-1 text-sm text-white/85">{item.label}</span>
            <span className="text-xs tabular-nums text-white/40">{String(index + 1).padStart(2, "0")}</span>
            <div className="flex gap-1">
              <button
                aria-label={`Move ${item.label} up`}
                className="rounded-md px-1.5 py-1 text-xs text-white/50 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-30"
                disabled={index === 0}
                onClick={() => moveBy(index, -1)}
                type="button"
              >
                <span aria-hidden="true">↑</span>
              </button>
              <button
                aria-label={`Move ${item.label} down`}
                className="rounded-md px-1.5 py-1 text-xs text-white/50 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-30"
                disabled={index === items.length - 1}
                onClick={() => moveBy(index, 1)}
                type="button"
              >
                <span aria-hidden="true">↓</span>
              </button>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  );
}
