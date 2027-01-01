"use client";
import "./column-resizing.css";

import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";

export interface ColumnResizingColumn<T extends Record<string, unknown>> {
  key: Extract<keyof T, string>;
  header: string;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  render?: (row: T) => ReactNode;
}

export interface ColumnResizingProps<T extends Record<string, unknown>> {
  columns: readonly ColumnResizingColumn<T>[];
  rows: readonly T[];
  columnWidths?: readonly number[];
  defaultColumnWidths?: readonly number[];
  ariaLabel?: string;
  className?: string;
  emptyMessage?: string;
  onColumnWidthsChange?: (widths: number[]) => void;
}

interface ActiveResize {
  columnIndex: number;
  pointerId: number;
  startX: number;
  startWidth: number;
}

function getBounds<T extends Record<string, unknown>>(column: ColumnResizingColumn<T>) {
  const min = Math.max(48, Number.isFinite(column.minWidth) ? Number(column.minWidth) : 96);
  const max = Math.max(min, Number.isFinite(column.maxWidth) ? Number(column.maxWidth) : 640);
  return { min, max };
}

function getWidth<T extends Record<string, unknown>>(
  column: ColumnResizingColumn<T>,
  value: number | undefined,
): number {
  const { min, max } = getBounds(column);
  const width = Number.isFinite(value) ? Number(value) : column.width ?? 180;
  return Math.min(max, Math.max(min, width));
}

export function ColumnResizing<T extends Record<string, unknown>>({
  columns,
  rows,
  columnWidths: controlledWidths,
  defaultColumnWidths,
  ariaLabel = "Resizable data table",
  className = "",
  emptyMessage = "No rows to display.",
  onColumnWidthsChange,
}: ColumnResizingProps<T>) {
  const [internalWidths, setInternalWidths] = useState<number[]>(() =>
    columns.map((column, index) => getWidth(column, defaultColumnWidths?.[index])),
  );
  const activeResize = useRef<ActiveResize | null>(null);
  const widths = columns.map((column, index) =>
    getWidth(column, controlledWidths?.[index] ?? internalWidths[index]),
  );

  function updateWidth(columnIndex: number, width: number) {
    const nextWidths = widths.map((current, index) =>
      index === columnIndex ? getWidth(columns[index], width) : current,
    );
    if (controlledWidths === undefined) setInternalWidths(nextWidths);
    onColumnWidthsChange?.(nextWidths);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>, columnIndex: number) {
    const column = columns[columnIndex];
    if (!column) return;
    const bounds = getBounds(column);
    const step = event.shiftKey ? 32 : 8;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      updateWidth(columnIndex, widths[columnIndex] + (event.key === "ArrowRight" ? step : -step));
    } else if (event.key === "Home") {
      event.preventDefault();
      updateWidth(columnIndex, bounds.min);
    } else if (event.key === "End") {
      event.preventDefault();
      updateWidth(columnIndex, bounds.max);
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const active = activeResize.current;
    if (!active || active.pointerId !== event.pointerId) return;
    updateWidth(active.columnIndex, active.startWidth + event.clientX - active.startX);
  }

  return (
    <div
      aria-label={ariaLabel}
      className={`reign-column-bench w-full overflow-x-auto rounded-xl border border-white/10 ${className}`}
    >
      <table
        aria-label={ariaLabel}
        className="border-collapse text-left text-sm"
        style={{ tableLayout: "fixed", width: widths.reduce((total, width) => total + width, 0) }}
      >
        <thead className="bg-white/[0.035] text-xs uppercase tracking-wide text-white/55">
          <tr>
            {columns.map((column, index) => {
              const bounds = getBounds(column);
              return (
              <th
                className="relative border-b border-white/10 px-4 py-3 font-medium"
                key={column.key}
                scope="col"
                style={{ width: widths[index], minWidth: widths[index] }}
              >
                <span className="block overflow-hidden text-ellipsis whitespace-nowrap pr-2">{column.header}</span>
                <div
                  aria-label={`Resize ${column.header} column`}
                  aria-orientation="vertical"
                  aria-valuemax={bounds.max}
                  aria-valuemin={bounds.min}
                  aria-valuenow={widths[index]}
                  aria-valuetext={`${widths[index]} pixels`}
                  className="absolute inset-y-0 right-0 z-10 w-2 touch-none cursor-col-resize bg-transparent transition-colors hover:bg-blue-400/60 focus-visible:bg-blue-400 focus-visible:outline-none"
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  onLostPointerCapture={() => { activeResize.current = null; }}
                  onPointerCancel={() => { activeResize.current = null; }}
                  onPointerDown={(event) => {
                    event.preventDefault();
                    activeResize.current = {
                      columnIndex: index,
                      pointerId: event.pointerId,
                      startX: event.clientX,
                      startWidth: widths[index],
                    };
                    event.currentTarget.setPointerCapture(event.pointerId);
                  }}
                  onPointerMove={handlePointerMove}
                  onPointerUp={(event) => {
                    if (activeResize.current?.pointerId !== event.pointerId) return;
                    activeResize.current = null;
                    event.currentTarget.releasePointerCapture(event.pointerId);
                  }}
                  role="separator"
                  tabIndex={0}
                />
              </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.07] text-white/80">
          {rows.length === 0 ? (
            <tr>
              <td className="px-4 py-8 text-center text-white/55" colSpan={Math.max(1, columns.length)}>
                {emptyMessage}
              </td>
            </tr>
          ) : rows.map((row, rowIndex) => (
            <tr key={typeof row.id === "string" ? row.id : rowIndex}>
              {columns.map((column, columnIndex) => (
                <td
                  className="overflow-hidden border-b border-white/[0.06] px-4 py-3 text-ellipsis whitespace-nowrap"
                  key={column.key}
                  style={{ width: widths[columnIndex], minWidth: widths[columnIndex] }}
                >
                  {column.render ? column.render(row) : String(row[column.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
