"use client";
import "./kanban-board.css";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  cards: readonly KanbanCard[];
}

export interface KanbanBoardProps {
  columns: readonly KanbanColumn[];
  ariaLabel?: string;
  className?: string;
  onAddCard?: (columnId: string) => void;
  onCardRemove?: (cardId: string, columnId: string) => void;
  onColumnsChange?: (columns: KanbanColumn[]) => void;
}

function moveCard(
  columns: readonly KanbanColumn[],
  cardId: string,
  sourceColumnId: string,
  targetColumnId: string,
  targetIndex: number,
): KanbanColumn[] {
  const source = columns.find((column) => column.id === sourceColumnId);
  const cardIndex = source?.cards.findIndex((card) => card.id === cardId) ?? -1;
  if (!source || cardIndex < 0 || !columns.some((column) => column.id === targetColumnId)) {
    return columns.map((column) => ({ ...column, cards: [...column.cards] }));
  }

  const card = source.cards[cardIndex];
  const next = columns.map((column) => ({ ...column, cards: [...column.cards] }));
  const sourceCopy = next.find((column) => column.id === sourceColumnId);
  const targetCopy = next.find((column) => column.id === targetColumnId);
  if (!sourceCopy || !targetCopy) return next;

  sourceCopy.cards.splice(cardIndex, 1);
  const adjustedIndex = sourceColumnId === targetColumnId && cardIndex < targetIndex
    ? targetIndex - 1
    : targetIndex;
  const destination = Math.max(0, Math.min(adjustedIndex, targetCopy.cards.length));
  targetCopy.cards.splice(destination, 0, card);
  return next;
}

export function KanbanBoard({
  columns,
  ariaLabel = "Kanban board",
  className = "",
  onAddCard,
  onCardRemove,
  onColumnsChange,
}: KanbanBoardProps) {
  const reducedMotion = useReducedMotion();
  const [draggedCard, setDraggedCard] = useState<{ id: string; columnId: string } | null>(null);

  function move(
    cardId: string,
    sourceColumnId: string,
    targetColumnId: string,
    targetIndex: number,
  ) {
    onColumnsChange?.(moveCard(columns, cardId, sourceColumnId, targetColumnId, targetIndex));
  }

  return (
    <div aria-label={ariaLabel} className={`reign-task-terminal flex w-full gap-3 overflow-x-auto pb-2 ${className}`} role="region" tabIndex={0}>
      {columns.map((column, columnIndex) => (
        <section
          aria-label={`${column.title} column`}
          className="w-64 min-w-64 rounded-2xl border border-white/10 bg-white/[0.025] p-3"
          key={column.id}
          onDragOver={(event) => {
            if (draggedCard) event.preventDefault();
          }}
          onDrop={(event) => {
            event.preventDefault();
            if (draggedCard) move(draggedCard.id, draggedCard.columnId, column.id, column.cards.length);
            setDraggedCard(null);
          }}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-white/90">{column.title}</h3>
            <span className="rounded-full bg-white/[0.07] px-2 py-0.5 text-xs tabular-nums text-white/55">
              {column.cards.length}
            </span>
          </div>
          <ol aria-label={`${column.title} cards`} className="min-h-20 space-y-2">
            <AnimatePresence initial={false}>
              {column.cards.map((card, cardIndex) => (
                <motion.li
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-white/10 bg-slate-950/80 p-3"
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                  initial={reducedMotion ? false : { opacity: 0, y: 5 }}
                  key={card.id}
                  layout={!reducedMotion}
                  onDragOver={(event) => {
                    if (draggedCard) event.preventDefault();
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    if (draggedCard) {
                      move(draggedCard.id, draggedCard.columnId, column.id, cardIndex);
                    }
                    setDraggedCard(null);
                  }}
                  transition={{ duration: 0.18 }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium text-white/90">{card.title}</span>
                    {onCardRemove && (
                      <button
                        aria-label={`Remove ${card.title}`}
                        className="rounded px-1 text-xs text-white/45 hover:text-red-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                        onClick={() => onCardRemove(card.id, column.id)}
                        type="button"
                      >
                        ×
                      </button>
                    )}
                  </div>
                  {card.description && <p className="mt-1 text-xs leading-relaxed text-white/50">{card.description}</p>}
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2">
                    <button
                      aria-label={`Drag ${card.title} to reorder or move columns`}
                      className="cursor-grab touch-none rounded px-1 text-white/40 hover:text-blue-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 active:cursor-grabbing"
                      draggable
                      onDragEnd={() => setDraggedCard(null)}
                      onDragStart={(event) => {
                        setDraggedCard({ id: card.id, columnId: column.id });
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", card.id);
                      }}
                      type="button"
                    >
                      <span aria-hidden="true">⠿</span>
                    </button>
                    <div className="flex gap-1">
                      <button
                        aria-label={`Move ${card.title} up`}
                        className="rounded px-1.5 py-1 text-xs text-white/45 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-30"
                        disabled={cardIndex === 0}
                        onClick={() => move(card.id, column.id, column.id, cardIndex - 1)}
                        type="button"
                      >
                        <span aria-hidden="true">↑</span>
                      </button>
                      <button
                        aria-label={`Move ${card.title} down`}
                        className="rounded px-1.5 py-1 text-xs text-white/45 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-30"
                        disabled={cardIndex === column.cards.length - 1}
                        onClick={() => move(card.id, column.id, column.id, cardIndex + 2)}
                        type="button"
                      >
                        <span aria-hidden="true">↓</span>
                      </button>
                      {columnIndex > 0 && (
                        <button
                          aria-label={`Move ${card.title} to ${columns[columnIndex - 1].title}`}
                          className="rounded px-1.5 py-1 text-xs text-white/45 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                          onClick={() => move(card.id, column.id, columns[columnIndex - 1].id, columns[columnIndex - 1].cards.length)}
                          type="button"
                        >
                          <span aria-hidden="true">←</span>
                        </button>
                      )}
                      {columnIndex < columns.length - 1 && (
                        <button
                          aria-label={`Move ${card.title} to ${columns[columnIndex + 1].title}`}
                          className="rounded px-1.5 py-1 text-xs text-white/45 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                          onClick={() => move(card.id, column.id, columns[columnIndex + 1].id, columns[columnIndex + 1].cards.length)}
                          type="button"
                        >
                          <span aria-hidden="true">→</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
          {onAddCard && (
            <button
              className="mt-3 w-full rounded-lg border border-dashed border-white/15 py-2 text-xs text-white/55 hover:border-blue-400/50 hover:text-blue-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
              onClick={() => onAddCard(column.id)}
              type="button"
            >
              + Add card
            </button>
          )}
        </section>
      ))}
    </div>
  );
}
