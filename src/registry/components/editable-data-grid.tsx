"use client";
import "./editable-data-grid.css";

import { useMemo, useState } from "react";
import type { KeyboardEvent } from "react";

export interface EditableDataGridOption {
  value: string;
  label: string;
}

export interface EditableDataGridColumn<T extends Record<string, unknown>> {
  key: Extract<keyof T, string>;
  header: string;
  editable?: boolean;
  editor?: {
    type: "text" | "number" | "select";
    options?: readonly EditableDataGridOption[];
    required?: boolean;
    min?: number;
    max?: number;
  };
}

export interface EditableDataGridProps<T extends Record<string, unknown>> {
  columns: readonly EditableDataGridColumn<T>[];
  rows?: readonly T[];
  defaultRows?: readonly T[];
  ariaLabel?: string;
  className?: string;
  selectedRowIds?: readonly string[];
  onRowsChange?: (rows: T[]) => void;
  onSelectedRowIdsChange?: (ids: string[]) => void;
  onSelectedCellChange?: (cell: { rowId: string; columnKey: string } | null) => void;
  getRowId?: (row: T, index: number) => string;
}

interface EditingCell {
  rowId: string;
  columnKey: string;
  value: string;
}

export function EditableDataGrid<T extends Record<string, unknown>>({
  columns,
  rows: controlledRows,
  defaultRows = [],
  ariaLabel = "Editable data grid",
  className = "",
  selectedRowIds: controlledSelectedIds,
  onRowsChange,
  onSelectedRowIdsChange,
  onSelectedCellChange,
  getRowId = (row, index) =>
    typeof row.id === "string" && row.id.trim() ? row.id : String(index),
}: EditableDataGridProps<T>) {
  const [internalRows, setInternalRows] = useState<T[]>(() => [...defaultRows]);
  const [internalSelectedIds, setInternalSelectedIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<EditingCell | null>(null);
  const [activeCell, setActiveCell] = useState<{ rowId: string; columnKey: string } | null>(null);
  const [editedCells, setEditedCells] = useState<Set<string>>(() => new Set());
  const [validationError, setValidationError] = useState<string | null>(null);
  const rows = controlledRows ?? internalRows;
  const selectedIds = controlledSelectedIds ?? internalSelectedIds;
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  function updateRows(nextRows: T[]) {
    if (controlledRows === undefined) setInternalRows(nextRows);
    onRowsChange?.(nextRows);
  }

  function updateSelection(nextIds: string[]) {
    if (controlledSelectedIds === undefined) setInternalSelectedIds(nextIds);
    onSelectedRowIdsChange?.(nextIds);
  }

  function toggleRow(id: string) {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    updateSelection([...next]);
  }

  function beginEdit(rowId: string, columnKey: string, value: unknown) {
    setActiveCell({ rowId, columnKey });
    onSelectedCellChange?.({ rowId, columnKey });
    setEditing({ rowId, columnKey, value: String(value ?? "") });
    setValidationError(null);
  }

  function saveEdit() {
    if (!editing) return;
    const column = columns.find((candidate) => candidate.key === editing.columnKey);
    if (!column) return;
    const editor = column.editor ?? { type: "text" as const };
    const value = editor.type === "number" ? Number(editing.value) : editing.value;

    if (editor.type === "number" && !Number.isFinite(value)) {
      setValidationError("Enter a valid number.");
      return;
    }
    if (editor.required && String(editing.value).trim().length === 0) {
      setValidationError("This value is required.");
      return;
    }
    if (editor.type === "number" && typeof value === "number") {
      if (editor.min !== undefined && value < editor.min) {
        setValidationError(`Enter a value of at least ${editor.min}.`);
        return;
      }
      if (editor.max !== undefined && value > editor.max) {
        setValidationError(`Enter a value no greater than ${editor.max}.`);
        return;
      }
    }

    updateRows(rows.map((row, index) =>
      getRowId(row, index) === editing.rowId ? { ...row, [editing.columnKey]: value } : row,
    ));
    setEditedCells((current) => new Set(current).add(`${editing.rowId}:${editing.columnKey}`));
    setEditing(null);
    setValidationError(null);
  }

  function cancelEdit() {
    setEditing(null);
    setValidationError(null);
  }

  function handleCellKeyDown(event: KeyboardEvent<HTMLButtonElement>, rowIndex: number, columnIndex: number) {
    const moves: Record<string, [number, number]> = {
      ArrowDown: [1, 0],
      ArrowUp: [-1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    const movement = moves[event.key];
    if (!movement) return;
    const nextRow = Math.max(0, Math.min(rows.length - 1, rowIndex + movement[0]));
    const nextColumn = Math.max(0, Math.min(columns.length - 1, columnIndex + movement[1]));
    const target = event.currentTarget.closest("table")?.querySelector<HTMLButtonElement>(
      `[data-grid-row="${nextRow}"][data-grid-column="${nextColumn}"]`,
    );
    if (target) {
      event.preventDefault();
      target.focus();
    }
  }

  return (
    <div className={`reign-cell-workshop w-full overflow-x-auto rounded-xl border border-white/10 ${className}`}><div className="reign-grid-session" aria-live="polite">{editedCells.size} edited cells{editing ? " / editing" : " / ready"}</div>
      <table aria-label={ariaLabel} className="w-full min-w-[560px] border-collapse text-left text-sm" role="grid">
        <thead className="bg-white/[0.035] text-xs uppercase tracking-wide text-white/55">
          <tr role="row">
            <th className="w-10 px-3 py-3" role="columnheader">
              <span className="sr-only">Select row</span>
            </th>
            {columns.map((column) => (
              <th className="px-4 py-3 font-medium" key={column.key} role="columnheader" scope="col">
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => {
            const rowId = getRowId(row, rowIndex);
            return (
              <tr className="border-t border-white/10 text-white/80" key={rowId} role="row">
                <td className="px-3 py-2" role="gridcell">
                  <input
                    aria-label={`Select row ${rowId}`}
                    checked={selectedSet.has(rowId)}
                    onChange={() => toggleRow(rowId)}
                    type="checkbox"
                  />
                </td>
                {columns.map((column, columnIndex) => {
                  const cellKey = `${rowId}:${column.key}`;
                  const isEditing = editing?.rowId === rowId && editing.columnKey === column.key;
                  const editable = column.editable !== false;
                  return (
                    <td
                      aria-selected={activeCell?.rowId === rowId && activeCell.columnKey === column.key}
                      className={`px-3 py-2 ${editedCells.has(cellKey) ? "bg-blue-400/[0.08]" : ""}`}
                      key={column.key}
                      role="gridcell"
                    >
                      {isEditing ? (
                        <div className="space-y-2">
                          {(column.editor?.type ?? "text") === "select" ? (
                            <select
                              aria-label={`Edit ${column.header} for ${rowId}`}
                              autoFocus
                              className="w-full rounded-md border border-white/15 bg-slate-900 px-2 py-1.5 text-white focus:border-blue-400 focus:outline-none"
                              onChange={(event) => setEditing({ ...editing, value: event.currentTarget.value })}
                              onKeyDown={(event) => {
                                if (event.key === "Escape") cancelEdit();
                                if (event.key === "Enter") saveEdit();
                              }}
                              value={editing.value}
                            >
                              {(column.editor?.options ?? []).map((option) => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                              ))}
                            </select>
                          ) : (
                            <input
                              aria-label={`Edit ${column.header} for ${rowId}`}
                              autoFocus
                              className="w-full rounded-md border border-white/15 bg-slate-900 px-2 py-1.5 text-white focus:border-blue-400 focus:outline-none"
                              max={column.editor?.max}
                              min={column.editor?.min}
                              onChange={(event) => setEditing({ ...editing, value: event.currentTarget.value })}
                              onKeyDown={(event) => {
                                if (event.key === "Escape") cancelEdit();
                                if (event.key === "Enter") saveEdit();
                              }}
                              type={column.editor?.type === "number" ? "number" : "text"}
                              value={editing.value}
                            />
                          )}
                          {validationError && <p className="m-0 text-xs text-rose-300" role="alert">{validationError}</p>}
                          <div className="flex gap-2">
                            <button className="text-xs text-blue-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400" onClick={saveEdit} type="button">Save</button>
                            <button className="text-xs text-white/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400" onClick={cancelEdit} type="button">Cancel</button>
                          </div>
                        </div>
                      ) : editable ? (
                        <button
                          aria-label={`Edit ${column.header} for ${rowId}`}
                          className="w-full rounded px-1 py-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                          data-grid-column={columnIndex}
                          data-grid-row={rowIndex}
                          onClick={() => beginEdit(rowId, column.key, row[column.key])}
                          onKeyDown={(event) => handleCellKeyDown(event, rowIndex, columnIndex)}
                          onFocus={() => {
                            setActiveCell({ rowId, columnKey: column.key });
                            onSelectedCellChange?.({ rowId, columnKey: column.key });
                          }}
                          type="button"
                        >
                          {String(row[column.key] ?? "—")}
                        </button>
                      ) : (
                        String(row[column.key] ?? "—")
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      {rows.length === 0 && <p className="p-5 text-center text-sm text-white/55">No rows to edit.</p>}
    </div>
  );
}
