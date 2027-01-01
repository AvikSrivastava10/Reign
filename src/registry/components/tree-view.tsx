"use client";
import "./tree-view.css";

import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface TreeViewItem {
  id: string;
  label: string;
  children?: readonly TreeViewItem[];
  icon?: ReactNode;
  disabled?: boolean;
}

export interface TreeViewProps {
  items: readonly TreeViewItem[];
  ariaLabel?: string;
  className?: string;
  defaultExpandedIds?: readonly string[];
  defaultSelectedIds?: readonly string[];
  expandedIds?: readonly string[];
  onExpandedChange?: (expandedIds: string[]) => void;
  onSelectionChange?: (selectedIds: string[]) => void;
  selectedIds?: readonly string[];
  selectionMode?: "single" | "multiple";
}

interface FlatItem {
  id: string;
  parentId: string | null;
  depth: number;
  hasChildren: boolean;
  disabled: boolean;
}

function flattenVisibleItems(
  items: readonly TreeViewItem[],
  expanded: ReadonlySet<string>,
  parentId: string | null = null,
  depth = 1,
): FlatItem[] {
  return items.flatMap((item) => {
    const children = item.children ?? [];
    const current: FlatItem = {
      id: item.id,
      parentId,
      depth,
      hasChildren: children.length > 0,
      disabled: Boolean(item.disabled),
    };
    return [
      current,
      ...(children.length > 0 && expanded.has(item.id)
        ? flattenVisibleItems(children, expanded, item.id, depth + 1)
        : []),
    ];
  });
}

export function TreeView({
  items,
  ariaLabel = "Tree view",
  className = "",
  defaultExpandedIds = [],
  defaultSelectedIds = [],
  expandedIds,
  onExpandedChange,
  onSelectionChange,
  selectedIds,
  selectionMode = "single",
}: TreeViewProps) {
  const reducedMotion = useReducedMotion();
  const [internalExpanded, setInternalExpanded] = useState<string[]>([...defaultExpandedIds]);
  const [internalSelection, setInternalSelection] = useState<string[]>([...defaultSelectedIds]);
  const [focusedId, setFocusedId] = useState<string | null>(items[0]?.id ?? null);
  const itemRefs = useRef(new Map<string, HTMLLIElement>());
  const expanded = expandedIds ?? internalExpanded;
  const selection = selectedIds ?? internalSelection;
  const expandedSet = useMemo(() => new Set(expanded), [expanded]);
  const visibleItems = useMemo(() => flattenVisibleItems(items, expandedSet), [expandedSet, items]);

  const activeFocusId = visibleItems.some((item) => item.id === focusedId)
    ? focusedId
    : visibleItems[0]?.id ?? null;

  function updateExpanded(next: string[]) {
    if (expandedIds === undefined) setInternalExpanded(next);
    onExpandedChange?.(next);
  }

  function toggleExpanded(id: string) {
    const next = new Set(expanded);
    if (next.has(id)) {
      next.delete(id);
      if (visibleItems.some((item) => item.id === focusedId && item.parentId === id)) {
        setFocusedId(id);
        itemRefs.current.get(id)?.focus();
      }
    }
    else next.add(id);
    updateExpanded([...next]);
  }

  function selectItem(item: TreeViewItem) {
    if (item.disabled) return;
    const next = selectionMode === "single"
      ? (selection.includes(item.id) ? [] : [item.id])
      : selection.includes(item.id)
        ? selection.filter((id) => id !== item.id)
        : [...selection, item.id];
    if (selectedIds === undefined) setInternalSelection(next);
    onSelectionChange?.(next);
  }

  function focusItem(id: string) {
    setFocusedId(id);
    itemRefs.current.get(id)?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLLIElement>, item: TreeViewItem) {
    event.stopPropagation();
    const index = visibleItems.findIndex((visible) => visible.id === item.id);
    const visible = visibleItems[index];
    if (!visible) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (visibleItems[index + 1]) focusItem(visibleItems[index + 1].id);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (visibleItems[index - 1]) focusItem(visibleItems[index - 1].id);
        break;
      case "Home":
        event.preventDefault();
        if (visibleItems[0]) focusItem(visibleItems[0].id);
        break;
      case "End":
        event.preventDefault();
        if (visibleItems.length > 0) focusItem(visibleItems[visibleItems.length - 1].id);
        break;
      case "ArrowRight":
        if (visible.hasChildren && !expandedSet.has(item.id)) {
          event.preventDefault();
          toggleExpanded(item.id);
        } else if (visible.hasChildren && visibleItems[index + 1]?.depth > visible.depth) {
          event.preventDefault();
          focusItem(visibleItems[index + 1].id);
        }
        break;
      case "ArrowLeft":
        if (visible.hasChildren && expandedSet.has(item.id)) {
          event.preventDefault();
          toggleExpanded(item.id);
        } else if (visible.parentId) {
          event.preventDefault();
          focusItem(visible.parentId);
        }
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        selectItem(item);
        break;
    }
  }

  function renderItems(nodes: readonly TreeViewItem[], depth = 1): ReactNode {
    return nodes.map((item) => {
      const children = item.children ?? [];
      const isExpanded = expandedSet.has(item.id);
      const isSelected = selection.includes(item.id);
      return (
        <li
          aria-disabled={item.disabled || undefined}
          aria-expanded={children.length > 0 ? isExpanded : undefined}
          aria-level={depth}
          aria-selected={isSelected}
          className="list-none outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
          key={item.id}
          onFocus={(event) => { event.stopPropagation(); setFocusedId(item.id); }}
          onKeyDown={(event) => handleKeyDown(event, item)}
          onClick={(event) => {
            event.stopPropagation();
            selectItem(item);
          }}
          ref={(element) => {
            if (element) itemRefs.current.set(item.id, element);
            else itemRefs.current.delete(item.id);
          }}
          role="treeitem"
          tabIndex={activeFocusId === item.id ? 0 : -1}
        >
          <div className={`flex min-h-9 items-center gap-2 rounded-lg px-2 text-sm transition-colors ${isSelected ? "bg-blue-400/15 text-blue-200" : "text-white/75 hover:bg-white/[0.05]"} ${item.disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"} focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400`}>
            {children.length > 0 ? (
              <button
                aria-label={`${isExpanded ? "Collapse" : "Expand"} ${item.label}`}
                className="flex size-5 shrink-0 items-center justify-center rounded text-white/45 hover:text-white"
                onClick={(event) => {
                  event.stopPropagation();
                  toggleExpanded(item.id);
                }}
                tabIndex={-1}
                type="button"
              >
                <span aria-hidden="true">{isExpanded ? "▾" : "▸"}</span>
              </button>
            ) : <span aria-hidden="true" className="w-5 shrink-0" />}
            {item.icon && <span aria-hidden="true" className="shrink-0">{item.icon}</span>}
            <span className="truncate">{item.label}</span>{children.length>0 && <span className="reign-branch-count" aria-hidden="true">{children.length}</span>}
          </div>
          {children.length > 0 && (
            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.ul
                  animate={{ opacity: 1, height: "auto" }}
                  className="ml-3 border-l border-white/10 pl-2"
                  exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
                  initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                  role="group"
                  transition={{ duration: reducedMotion ? 0 : 0.18 }}
                >
                  {renderItems(children, depth + 1)}
                </motion.ul>
              )}
            </AnimatePresence>
          )}
        </li>
      );
    });
  }

  return (
    <ul
      aria-label={ariaLabel}
      aria-multiselectable={selectionMode === "multiple" || undefined}
      className={`reign-branch-cabinet w-full space-y-0.5 rounded-xl border border-white/10 bg-white/[0.025] p-2 ${className}`}
      role="tree"
    >
      {renderItems(items)}
    </ul>
  );
}
