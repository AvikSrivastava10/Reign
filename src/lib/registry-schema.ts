import { z } from "zod";

const packageNamePattern = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;
const exactVersionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
const dockExampleItemsSchema = z.array(z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  icon: z.string().min(1),
})).min(1);
const commandPaletteExampleItemsSchema = z.array(z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  description: z.string().optional(),
  keywords: z.string().optional(),
})).min(1).superRefine((items, context) => {
  const ids = items.map((item) => item.id);
  if (new Set(ids).size !== ids.length) {
    context.addIssue({ code: "custom", message: "Command example IDs must be unique." });
  }
});
const accordionExampleItemsSchema = z.array(z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  content: z.string(),
  disabled: z.boolean().optional(),
})).min(1).superRefine((items, context) => {
  const ids = items.map((item) => item.id);
  if (new Set(ids).size !== ids.length) {
    context.addIssue({ code: "custom", message: "Accordion example IDs must be unique." });
  }
});
const commandMenuExampleItemsSchema = z.array(z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  description: z.string().optional(),
  keywords: z.string().optional(),
  group: z.string().optional(),
  separatorBefore: z.boolean().optional(),
  disabled: z.boolean().optional(),
})).min(1).superRefine((items, context) => {
  const ids = items.map((item) => item.id);
  if (new Set(ids).size !== ids.length) {
    context.addIssue({ code: "custom", message: "Command menu example IDs must be unique." });
  }
});
const breadcrumbExampleItemsSchema = z.array(z.object({
  label: z.string().min(1),
  href: z.string().min(1).optional(),
})).min(1);

const floatingActionExampleItemsSchema = z.array(z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  icon: z.string().optional(),
})).min(1).superRefine((items, context) => {
  const ids = items.map((item) => item.id);
  if (new Set(ids).size !== ids.length) {
    context.addIssue({ code: "custom", message: "Floating action IDs must be unique." });
  }
});
const listExampleItemsSchema = z.array(z.object({
  id: z.string().min(1),
  label: z.string().min(1),
})).min(1).superRefine((items, context) => {
  const ids = items.map((item) => item.id);
  if (new Set(ids).size !== ids.length) {
    context.addIssue({ code: "custom", message: "List item IDs must be unique." });
  }
});
const dataTableExampleSchema = z.object({
  ariaLabel: z.string().min(1).optional(),
  columns: z.array(z.object({
    key: z.string().min(1),
    header: z.string().min(1),
    sortable: z.boolean().optional(),
  }).strict()).min(1),
  pageSize: z.number().int().positive().optional(),
  rows: z.array(z.record(z.string(), z.unknown())).min(1),
}).superRefine((example, context) => {
  const keys = example.columns.map((column) => column.key);
  if (new Set(keys).size !== keys.length) {
    context.addIssue({ code: "custom", path: ["columns"], message: "Data table column keys must be unique." });
  }
  example.rows.forEach((row, rowIndex) => {
    if (keys.some((key) => !(key in row))) {
      context.addIssue({
        code: "custom",
        path: ["rows", rowIndex],
        message: "Every data table row must provide a value for each configured column.",
      });
    }
  });
});
const stepperExampleItemsSchema = z.array(z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
})).min(1).superRefine((items, context) => {
  const ids = items.map((item) => item.id);
  if (new Set(ids).size !== ids.length) {
    context.addIssue({ code: "custom", message: "Stepper example IDs must be unique." });
  }
});
const timelineExampleItemsSchema = z.array(z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  date: z.string().optional(),
  status: z.enum(["completed", "current", "upcoming"]).optional(),
})).min(1).superRefine((items, context) => {
  const ids = items.map((item) => item.id);
  if (new Set(ids).size !== ids.length) {
    context.addIssue({ code: "custom", message: "Timeline item IDs must be unique." });
  }
});

function isTreeItem(value: unknown, ids: Set<string>): boolean {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  if (!Object.keys(item).every((key) => ["id", "label", "children", "disabled"].includes(key))) return false;
  if (
    typeof item.id !== "string"
    || item.id.trim().length === 0
    || typeof item.label !== "string"
    || item.label.trim().length === 0
    || (item.disabled !== undefined && typeof item.disabled !== "boolean")
    || ids.has(item.id)
  ) return false;
  ids.add(item.id);
  if (item.children === undefined) return true;
  return Array.isArray(item.children) && item.children.every((child) => isTreeItem(child, ids));
}

function isKanbanColumn(value: unknown, ids: Set<string>): boolean {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const column = value as Record<string, unknown>;
  if (
    !Object.keys(column).every((key) => ["id", "title", "cards"].includes(key))
    || typeof column.id !== "string"
    || column.id.trim().length === 0
    || typeof column.title !== "string"
    || column.title.trim().length === 0
    || !Array.isArray(column.cards)
    || ids.has(column.id)
  ) return false;
  ids.add(column.id);
  return column.cards.every((value) => {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
    const card = value as Record<string, unknown>;
    if (
      !Object.keys(card).every((key) => ["id", "title", "description"].includes(key))
      || typeof card.id !== "string"
      || card.id.trim().length === 0
      || typeof card.title !== "string"
      || card.title.trim().length === 0
      || (card.description !== undefined && typeof card.description !== "string")
      || ids.has(card.id)
    ) return false;
    ids.add(card.id);
    return true;
  });
}

export type JsonControlFormat = "numbers" | "points" | "comparisons" | "segments" | "strings" | "list-items" | "select-options" | "tree-items" | "kanban-columns" | "grid-rows" | "filter-conditions" | "heatmap-rows";

function isJsonControlItem(value: unknown, format: JsonControlFormat): boolean {
  if (format === "numbers") return typeof value === "number" && Number.isFinite(value);
  if (format === "strings") return typeof value === "string" && value.trim().length > 0;
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;

  const item = value as Record<string, unknown>;
  if (format === "list-items") {
    return Object.keys(item).every((key) => key === "id" || key === "label")
      && typeof item.id === "string"
      && item.id.trim().length > 0
      && typeof item.label === "string"
      && item.label.trim().length > 0;
  }
  if (format === "select-options") {
    return Object.keys(item).every((key) => key === "value" || key === "label" || key === "disabled")
      && typeof item.value === "string"
      && item.value.trim().length > 0
      && typeof item.label === "string"
      && item.label.trim().length > 0
      && (item.disabled === undefined || typeof item.disabled === "boolean");
  }
  const validColor = (color: unknown) => color === undefined
    || (typeof color === "string" && /^#[\da-fA-F]{6}$/.test(color));
  const allowedKeys = format === "points" ? ["label", "value"] : ["label", "value", "color"];
  if (!Object.keys(item).every((key) => allowedKeys.includes(key))) return false;
  if (
    typeof item.label !== "string"
    || item.label.trim().length === 0
    || typeof item.value !== "number"
    || !Number.isFinite(item.value)
  ) {
    return false;
  }
  if (format === "points") return true;
  return item.value >= 0 && validColor(item.color);
}

export function parseJsonControlValue(value: string, format: JsonControlFormat): unknown[] | null {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return null;
    if (format === "grid-rows") {
      const valid = parsed.every((row) =>
        typeof row === "object"
        && row !== null
        && !Array.isArray(row)
        && Object.entries(row).every(([key, cell]) =>
          key.length > 0
          && (cell === null || ["string", "number", "boolean"].includes(typeof cell))
          && (typeof cell !== "number" || Number.isFinite(cell)),
        )
        && (row.id === undefined || typeof row.id === "string"),
      );
      if (!valid) return null;
      const ids = parsed.flatMap((row) =>
        typeof row === "object" && row !== null && !Array.isArray(row) && typeof row.id === "string"
          ? [row.id]
          : [],
      );
      return new Set(ids).size === ids.length ? parsed : null;
    }
    if (format === "filter-conditions") {
      const operators = ["contains", "equals", "not-equals", "starts-with", "greater-than", "less-than"];
      const valid = parsed.every((condition) =>
        typeof condition === "object"
        && condition !== null
        && !Array.isArray(condition)
        && Object.keys(condition).every((key) => ["id", "field", "operator", "value"].includes(key))
        && typeof condition.id === "string"
        && condition.id.trim().length > 0
        && typeof condition.field === "string"
        && condition.field.trim().length > 0
        && typeof condition.operator === "string"
        && operators.includes(condition.operator)
        && typeof condition.value === "string",
      );
      if (!valid) return null;
      const ids = parsed.map((condition) => (condition as { id: string }).id);
      return new Set(ids).size === ids.length ? parsed : null;
    }
    if (format === "heatmap-rows") {
      const valid = parsed.every((row) =>
        typeof row === "object"
        && row !== null
        && !Array.isArray(row)
        && Object.keys(row).every((key) => key === "label" || key === "values")
        && typeof row.label === "string"
        && row.label.trim().length > 0
        && Array.isArray(row.values)
        && row.values.every((cell: unknown) => typeof cell === "number" && Number.isFinite(cell)),
      );
      if (!valid) return null;
      const labels = parsed.map((row) => (row as { label: string }).label);
      return new Set(labels).size === labels.length ? parsed : null;
    }
    if (format === "tree-items") {
      const ids = new Set<string>();
      return parsed.length > 0 && parsed.every((item) => isTreeItem(item, ids)) ? parsed : null;
    }
    if (format === "kanban-columns") {
      const ids = new Set<string>();
      return parsed.length > 0 && parsed.every((item) => isKanbanColumn(item, ids)) ? parsed : null;
    }
    if (!parsed.every((item) => isJsonControlItem(item, format))) return null;
    if (format === "list-items" || format === "select-options") {
      const identifiers = parsed.map((item) =>
        format === "list-items" ? (item as { id: string }).id : (item as { value: string }).value,
      );
      if (new Set(identifiers).size !== identifiers.length) return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

const textControl = z.object({
  name: z.string().regex(/^[A-Za-z][A-Za-z0-9]*$/),
  label: z.string().min(1),
  type: z.literal("text"),
  defaultValue: z.string(),
  description: z.string().optional(),
  placeholder: z.string().optional(),
  multiline: z.boolean().optional(),
  maxLength: z.number().int().positive().optional(),
});

const jsonControl = z.object({
  name: z.string().regex(/^[A-Za-z][A-Za-z0-9]*$/),
  label: z.string().min(1),
  type: z.literal("json"),
  format: z.enum(["numbers", "points", "comparisons", "segments", "strings", "list-items", "select-options", "tree-items", "kanban-columns", "grid-rows", "filter-conditions", "heatmap-rows"]),
  defaultValue: z.string(),
  description: z.string().optional(),
  maxLength: z.number().int().positive().optional(),
}).superRefine((control, context) => {
  if (control.maxLength !== undefined && control.defaultValue.length > control.maxLength) {
    context.addIssue({ code: "custom", path: ["defaultValue"], message: "Default JSON must fit within maxLength." });
  }
  if (parseJsonControlValue(control.defaultValue, control.format) === null) {
    context.addIssue({
      code: "custom",
      path: ["defaultValue"],
      message: `Default JSON must be an array of valid ${control.format}.`,
    });
  }
});

const numericControl = z.object({
  name: z.string().regex(/^[A-Za-z][A-Za-z0-9]*$/),
  label: z.string().min(1),
  type: z.enum(["number", "slider"]),
  defaultValue: z.number(),
  min: z.number(),
  max: z.number(),
  step: z.number(),
  description: z.string().optional(),
});

const colorControl = z.object({
  name: z.string().regex(/^[A-Za-z][A-Za-z0-9]*$/),
  label: z.string().min(1),
  type: z.literal("color"),
  defaultValue: z.string().regex(/^#[\da-fA-F]{6}$/),
  description: z.string().optional(),
});

const toggleControl = z.object({
  name: z.string().regex(/^[A-Za-z][A-Za-z0-9]*$/),
  label: z.string().min(1),
  type: z.literal("toggle"),
  defaultValue: z.boolean(),
  description: z.string().optional(),
});

const optionControl = z.object({
  name: z.string().regex(/^[A-Za-z][A-Za-z0-9]*$/),
  label: z.string().min(1),
  type: z.enum(["select", "segmented"]),
  defaultValue: z.string().min(1),
  options: z.array(z.object({
    label: z.string().min(1),
    value: z.string().min(1),
  })).min(1),
  description: z.string().optional(),
});

export const playgroundControlSchema = z.discriminatedUnion("type", [
  textControl,
  jsonControl,
  numericControl,
  colorControl,
  toggleControl,
  optionControl,
]).superRefine((control, context) => {
  if (control.type === "text" && control.maxLength !== undefined && control.defaultValue.length > control.maxLength) {
    context.addIssue({ code: "custom", path: ["defaultValue"], message: "Default text must fit within maxLength." });
  }

  if (control.type === "number" || control.type === "slider") {
    if (control.min >= control.max) {
      context.addIssue({ code: "custom", path: ["max"], message: "Maximum must be greater than minimum." });
    }
    if (control.step <= 0) {
      context.addIssue({ code: "custom", path: ["step"], message: "Step must be greater than zero." });
    }
    if (control.defaultValue < control.min || control.defaultValue > control.max) {
      context.addIssue({ code: "custom", path: ["defaultValue"], message: "Default value must be within the control range." });
    } else if (control.step > 0) {
      const stepCount = (control.defaultValue - control.min) / control.step;
      if (Math.abs(stepCount - Math.round(stepCount)) > 1e-8) {
        context.addIssue({ code: "custom", path: ["defaultValue"], message: "Default value must align with the configured step." });
      }
    }
  }

  if ((control.type === "select" || control.type === "segmented")
    && !control.options.some((option) => option.value === control.defaultValue)) {
    context.addIssue({ code: "custom", path: ["defaultValue"], message: "Default value must match one of the options." });
  }

  if (control.type === "select" || control.type === "segmented") {
    const optionValues = control.options.map((option) => option.value);
    if (new Set(optionValues).size !== optionValues.length) {
      context.addIssue({ code: "custom", path: ["options"], message: "Option values must be unique." });
    }
  }
});

const relativePathSchema = z.string()
  .min(1)
  .refine(
    (value) => !value.startsWith("/")
      && !value.includes("\\")
      && !/^[a-zA-Z]:/.test(value)
      && !value.split("/").includes("..")
      && !value.split("/").includes("."),
    "Path must be a normalized project-relative path.",
  );

const componentSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(1),
  type: z.literal("registry:component"),
  description: z.string().min(1),
  category: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
  status: z.enum(["stable", "beta", "planned"]),
  styling: z.array(z.string().min(1)),
  preview: z.object({
    component: z.enum([
      "expandable-card",
      "elevation-stack",
      "spacing-scale",
      "font-preview",
      "gradient-builder",
      "color-palette",
      "availability-grid",
      "feature-matrix",
      "resource-list",
      "changelog",
      "notification-inbox",
      "reaction-picker",
      "poll",
      "satisfaction-survey",
      "video-player",
      "audio-player",
      "attachment-list",
      "message-composer",
      "chat-thread",
      "chat-bubble",
      "terminal-window",
      "browser-frame",
      "ruled-paper",
      "sticky-note",
      "masonry-grid",
      "split-layout",
      "bento-grid",
      "token-budget",
      "seat-picker",
      "transfer-list",
      "stopwatch",
      "timezone-select",
      "duration-input",
      "weekday-picker",
      "week-field",
      "month-field",
      "slug-field",
      "text-transformer",
      "recovery-code-list",
      "secret-field",
      "auto-grow-textarea",
      "word-counter",
      "text-diff",
      "code-editor",
      "json-editor",
      "email-list-input",
      "url-field",
      "phone-field",
      "percentage-input",
      "currency-input",
      "notification-preferences",
      "faq-list",
      "expandable-text",
      "separator",
      "aspect-ratio",
      "scroll-area",
      "link-list",
      "step-navigation",
      "vertical-bar-list",
      "bullet-meter",
      "stat-comparison",
      "leaderboard",
      "activity-feed",
      "description-list",
      "testimonial-card",
      "feature-card",
      "pricing-card",
      "profile-card",
      "avatar-group",
      "avatar",
      "callout",
      "keyboard-shortcut",
      "notification-badge",
      "status-badge",
      "loading-spinner",
      "loading-dots",
      "success-state",
      "error-state",
      "empty-state",
      "dismissible-banner",
      "unit-input",
      "inline-edit",
      "feedback-scale",
      "consent-field",
      "checklist",
      "password-checklist",
      "file-size-meter",
      "date-range-field",
      "time-field",
      "input-group",
      "search-input",
      "character-counter",
      "tag-editor",
      "color-field",
      "color-swatch-picker",
      "range-selector",
      "toggle-toolbar",
      "segmented-radio",
      "star-rating",
      "number-stepper",
      "animated-button",
      "magnetic-button",
      "shimmer-button",
      "ripple-button",
      "text-reveal",
      "typewriter-text",
      "blur-text",
      "animated-counter",
      "glow-border-card",
      "spotlight-card",
      "tilt-card",
      "aurora-background",
      "animated-tabs",
      "progress-loader",
      "animated-accordion",
      "animated-dock",
      "animated-toast",
      "animated-tooltip",
      "animated-popover",
      "command-palette",
      "command-menu",
      "animated-checkbox",
      "animated-switch",
      "animated-slider",
      "copy-button",
      "progress-ring",
      "skeleton-loader",
      "gradient-text",
      "animated-modal",
      "animated-breadcrumbs",
      "animated-metric-card",
      "animated-bar-chart",
      "sparkline",
      "circular-statistics",
      "animated-line-chart",
      "comparison-progress-bar",
      "animated-donut-chart",
      "animated-timeline",
      "image-comparison-slider",
      "infinite-marquee",
      "floating-action-menu",
      "resizable-panels",
      "animated-list",
      "animated-carousel",
      "staggered-grid",
      "data-table",
      "file-upload-dropzone",
      "drag-and-drop-list",
      "kanban-board",
      "tree-view",
      "date-picker",
      "animated-stepper",
      "pagination",
      "virtualized-data-table",
      "editable-data-grid",
      "column-visibility-menu",
      "advanced-filter-builder",
      "data-table-toolbar",
      "row-expansion-panel",
      "column-resizing",
      "animated-heatmap",
      "animated-input",
      "floating-label-input",
      "animated-select",
      "searchable-select",
      "combobox",
      "multi-select",
      "otp-input",
      "password-input",
    ]),
    backgrounds: z.array(z.enum(["dark", "light", "grid"])).min(1),
    defaultBackground: z.enum(["dark", "light", "grid"]),
    defaultViewport: z.enum(["desktop", "tablet", "mobile"]),
    responsive: z.boolean(),
  }),
  playground: z.object({
    controls: z.array(playgroundControlSchema),
  }),
  documentation: z.object({
    route: z.string().min(1),
  }),
  dependencies: z.array(z.string()),
  dependencyVersions: z.record(z.string().regex(packageNamePattern), z.string().regex(exactVersionPattern)),
  registryDependencies: z.array(z.string()),
  files: z.array(z.object({
    path: relativePathSchema,
    target: relativePathSchema,
    type: z.literal("registry:component"),
  })).min(1),
  install: z.string().min(1),
  usage: z.object({
    importName: z.string().regex(/^[A-Z][A-Za-z0-9]*$/),
    importPath: z.string().startsWith("@/"),
    exampleProps: z.record(z.string().regex(/^[A-Za-z][A-Za-z0-9]*$/), z.unknown()).optional(),
  }),
  props: z.array(z.object({
    name: z.string().min(1),
    type: z.string().min(1),
    default: z.string().optional(),
    description: z.string().min(1),
  })),
  accessibility: z.string().min(1),
});

const supportedControlNames = {
  "expandable-card": ["title"],
  "elevation-stack": ["title"],
  "spacing-scale": ["title"],
  "font-preview": ["title"],
  "gradient-builder": ["title"],
  "color-palette": ["title"],
  "availability-grid": ["title"],
  "feature-matrix": ["title"],
  "resource-list": ["title"],
  "changelog": ["title"],
  "notification-inbox": ["title"],
  "reaction-picker": ["title"],
  "poll": ["title"],
  "satisfaction-survey": ["title"],
  "video-player": ["title"],
  "audio-player": ["title"],
  "attachment-list": ["title"],
  "message-composer": ["title"],
  "chat-thread": ["title"],
  "chat-bubble": ["title"],
  "terminal-window": ["title"],
  "browser-frame": ["title"],
  "ruled-paper": ["title"],
  "sticky-note": ["title"],
  "masonry-grid": ["title"],
  "split-layout": ["title"],
  "bento-grid": ["title"],
  "token-budget": ["title"],
  "seat-picker": ["title"],
  "transfer-list": ["title"],
  "stopwatch": ["title"],
  "timezone-select": ["title"],
  "duration-input": ["title"],
  "weekday-picker": ["title"],
  "week-field": ["title"],
  "month-field": ["title"],
  "slug-field": ["title"],
  "text-transformer": ["title"],
  "recovery-code-list": ["title"],
  "secret-field": ["title"],
  "auto-grow-textarea": ["title"],
  "word-counter": ["title"],
  "text-diff": ["title"],
  "code-editor": ["title"],
  "json-editor": ["title"],
  "email-list-input": ["title"],
  "url-field": ["title"],
  "phone-field": ["title"],
  "percentage-input": ["title"],
  "currency-input": ["title"],
  "notification-preferences": ["title"],
  "faq-list": ["title"],
  "expandable-text": ["title"],
  "separator": ["title"],
  "aspect-ratio": ["title"],
  "scroll-area": ["title"],
  "link-list": ["title"],
  "step-navigation": ["title"],
  "vertical-bar-list": ["title"],
  "bullet-meter": ["title"],
  "stat-comparison": ["title"],
  "leaderboard": ["title"],
  "activity-feed": ["title"],
  "description-list": ["title"],
  "testimonial-card": ["title"],
  "feature-card": ["title"],
  "pricing-card": ["title"],
  "profile-card": ["title"],
  "avatar-group": ["title"],
  "avatar": ["title"],
  "callout": ["title"],
  "keyboard-shortcut": ["title"],
  "notification-badge": ["title"],
  "status-badge": ["title"],
  "loading-spinner": ["title"],
  "loading-dots": ["title"],
  "success-state": ["title"],
  "error-state": ["title"],
  "empty-state": ["title"],
  "dismissible-banner": ["title"],
  "unit-input": ["title"],
  "inline-edit": ["title"],
  "feedback-scale": ["title"],
  "consent-field": ["title"],
  "checklist": ["title"],
  "password-checklist": ["title"],
  "file-size-meter": ["title"],
  "date-range-field": ["title"],
  "time-field": ["title"],
  "input-group": ["title"],
  "search-input": ["title"],
  "character-counter": ["title"],
  "tag-editor": ["title"],
  "color-field": ["title"],
  "color-swatch-picker": ["title"],
  "range-selector": ["title"],
  "toggle-toolbar": ["title"],
  "segmented-radio": ["title"],
  "star-rating": ["title"],
  "number-stepper": ["title"],
  "animated-button": ["children", "variant", "size", "motionIntensity", "disabled"],
  "magnetic-button": ["children", "strength", "radius", "variant", "disabled"],
  "shimmer-button": ["children", "shimmerColor", "speed", "intensity", "variant", "disabled"],
  "ripple-button": ["children", "variant", "size", "rippleColor", "disabled"],
  "text-reveal": ["text", "duration", "delay", "stagger", "direction", "align", "trigger"],
  "typewriter-text": ["texts", "speed", "deletingSpeed", "delay", "cursor", "loop"],
  "blur-text": ["text", "direction", "duration", "stagger", "trigger"],
  "animated-counter": ["value", "duration", "prefix", "suffix", "decimals"],
  "glow-border-card": ["children", "glowColor", "glowIntensity", "radius"],
  "spotlight-card": ["children", "spotlightColor", "intensity", "spotlightSize", "radius"],
  "tilt-card": ["children", "maxTilt", "perspective", "scale"],
  "aurora-background": ["children", "colorA", "colorB", "intensity", "speed"],
  "animated-tabs": ["defaultValue", "variant"],
  "progress-loader": ["value", "label", "color", "showValue"],
  "animated-accordion": ["title", "children", "defaultOpen", "mode"],
  "animated-dock": ["magnification", "showLabels"],
  "animated-toast": ["message", "variant", "duration", "position"],
  "animated-tooltip": ["children", "content", "side", "delay", "duration"],
  "animated-popover": ["trigger", "content", "side", "align"],
  "command-palette": ["triggerLabel", "placeholder", "shortcut"],
  "animated-checkbox": ["label", "defaultChecked", "disabled"],
  "animated-switch": ["label", "defaultChecked", "disabled"],
  "animated-slider": ["label", "min", "max", "step", "defaultValue", "accentColor", "showValue", "disabled"],
  "command-menu": ["triggerLabel", "placeholder"],
  "copy-button": ["text", "successDuration", "label", "successLabel", "errorLabel"],
  "progress-ring": ["value", "size", "strokeWidth", "color", "trackColor", "label", "showValue", "indeterminate", "speed"],
  "skeleton-loader": ["shape", "width", "height", "radius", "speed"],
  "gradient-text": ["children", "fromColor", "toColor", "direction", "speed", "animated"],
  "animated-modal": ["title", "description", "children", "triggerLabel"],
  "animated-breadcrumbs": ["ariaLabel", "separator"],
  "animated-metric-card": ["value", "title", "description", "change", "trend", "format", "currency", "duration", "decimals"],
  "animated-bar-chart": ["data", "orientation", "color", "duration", "maxValue", "showGrid", "showValues", "gap", "cornerRadius"],
  "sparkline": ["data", "positiveColor", "negativeColor", "duration", "strokeWidth", "area", "showEndpoint", "showMinMax", "trend"],
  "circular-statistics": ["data", "maxValue", "size", "strokeWidth", "trackColor", "startAngle", "centerLabel", "showValues", "duration", "ariaLabel"],
  "animated-line-chart": ["data", "color", "duration", "showGrid", "showArea", "showPoints", "strokeWidth", "ariaLabel"],
  "comparison-progress-bar": ["items", "maxValue", "showValues", "duration", "ariaLabel"],
  "animated-donut-chart": ["data", "size", "thickness", "startAngle", "centerLabel", "showLegend", "duration"],
  "animated-timeline": ["orientation", "duration", "stagger"],
  "image-comparison-slider": ["orientation", "defaultPosition"],
  "infinite-marquee": ["children", "direction", "duration", "gap"],
  "floating-action-menu": ["position", "direction", "showLabels"],
  "resizable-panels": ["orientation", "defaultSize", "minSize", "collapsible"],
  "animated-list": ["items", "direction", "duration", "stagger", "gap"],
  "animated-carousel": ["slides", "initialIndex", "autoplay", "interval", "loop", "showIndicators"],
  "staggered-grid": ["items", "minItemWidth", "gap", "duration", "stagger"],
  "data-table": ["searchQuery", "pageSize", "page", "selectable", "selectedRowIds", "loading", "searchable"],
  "virtualized-data-table": ["searchQuery", "rowHeight", "height", "pageSize"],
  "editable-data-grid": ["rows", "selectedRowIds"],
  "column-visibility-menu": ["visibleColumns"],
  "advanced-filter-builder": ["conditions", "conjunction"],
  "data-table-toolbar": ["query", "selectedCount"],
  "row-expansion-panel": ["title", "children", "expanded", "expandLabel", "collapseLabel"],
  "column-resizing": ["columnWidths"],
  "animated-heatmap": ["rows", "fromColor", "toColor", "showValues", "duration"],
  "file-upload-dropzone": ["accept", "multiple", "maxSize", "uploading", "uploadProgress"],
  "drag-and-drop-list": ["items"],
  "kanban-board": ["columns"],
  "tree-view": ["items", "expandedIds", "selectedIds", "selectionMode"],
  "date-picker": ["value", "minDate", "maxDate", "locale"],
  "animated-stepper": ["currentStep", "orientation", "allowStepClick"],
  "pagination": ["totalPages", "page", "siblingCount", "showFirstLast"],
  "animated-input": ["label", "defaultValue", "placeholder", "type", "helperText", "error", "disabled"],
  "floating-label-input": ["label", "defaultValue", "placeholder", "type", "helperText", "error", "disabled"],
  "animated-select": ["label", "options", "defaultValue", "placeholder", "disabled"],
  "searchable-select": ["label", "options", "defaultValue", "placeholder", "searchPlaceholder", "disabled"],
  "combobox": ["label", "options", "defaultValue", "placeholder", "allowFreeText", "disabled"],
  "multi-select": ["label", "options", "defaultValue", "placeholder", "maxSelected", "disabled"],
  "otp-input": ["label", "length", "defaultValue", "pattern", "disabled"],
  "password-input": ["label", "placeholder", "defaultValue", "showStrength", "strength", "strengthLabel", "disabled"],
} as const;

export const registrySchema = z.object({
  $schema: z.string().url(),
  name: z.string().min(1),
  homepage: z.string().url(),
  items: z.array(componentSchema).min(1),
}).superRefine((registry, context) => {
  const ids = new Set<string>();
  const targets = new Set<string>();
  const itemIds = new Set(registry.items.map((item) => item.id));

  registry.items.forEach((item, index) => {
    if (ids.has(item.id)) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "id"],
        message: `Duplicate component ID "${item.id}".`,
      });
    }
    ids.add(item.id);

    if (new Set(item.dependencies).size !== item.dependencies.length) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "dependencies"],
        message: "Dependencies must not contain duplicates.",
      });
    }

    if (!item.dependencies.every((dependency) => packageNamePattern.test(dependency))) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "dependencies"],
        message: "Dependencies must be valid npm package names.",
      });
    }

    const dependencyNames = new Set(item.dependencies);
    if (
      item.dependencies.some((dependency) => !item.dependencyVersions[dependency])
      || Object.keys(item.dependencyVersions).some((dependency) => !dependencyNames.has(dependency))
    ) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "dependencyVersions"],
        message: "Every dependency must have exactly one pinned version, with no unused version entries.",
      });
    }

    item.registryDependencies.forEach((dependency) => {
      if (!itemIds.has(dependency)) {
        context.addIssue({
          code: "custom",
          path: ["items", index, "registryDependencies"],
          message: `Unknown registry dependency "${dependency}".`,
        });
      }
    });

    if (item.documentation.route !== `/components/${item.id}`) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "documentation", "route"],
        message: `Documentation route must be "/components/${item.id}".`,
      });
    }

    if (!item.preview.backgrounds.includes(item.preview.defaultBackground)) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "preview", "defaultBackground"],
        message: "Default background must be one of the supported backgrounds.",
      });
    }

    const controlNames = new Set<string>();
    item.playground.controls.forEach((control, controlIndex) => {
      if (controlNames.has(control.name)) {
        context.addIssue({
          code: "custom",
          path: ["items", index, "playground", "controls", controlIndex, "name"],
          message: `Duplicate playground control "${control.name}".`,
        });
      }
      controlNames.add(control.name);

      const allowedControls: readonly string[] = supportedControlNames[item.preview.component];
      if (!allowedControls.includes(control.name)) {
        context.addIssue({
          code: "custom",
          path: ["items", index, "playground", "controls", controlIndex, "name"],
          message: `Control "${control.name}" is not supported by the "${item.preview.component}" preview.`,
        });
      }
    });
    Object.keys(item.usage.exampleProps ?? {}).forEach((name) => {
      if (controlNames.has(name)) {
        context.addIssue({
          code: "custom",
          path: ["items", index, "usage", "exampleProps", name],
          message: `Example prop "${name}" must not duplicate a playground control.`,
        });
      }
    });
    if (
      item.preview.component === "animated-dock"
      && !dockExampleItemsSchema.safeParse(item.usage.exampleProps?.items).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "usage", "exampleProps", "items"],
        message: "Animated Dock examples must include at least one valid label, href, and icon.",
      });
    }
    if (
      item.preview.component === "command-palette"
      && !commandPaletteExampleItemsSchema.safeParse(item.usage.exampleProps?.items).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "usage", "exampleProps", "items"],
        message: "Command Palette examples must include unique IDs and non-empty labels.",
      });
    }
    if (
      item.preview.component === "animated-accordion"
      && !accordionExampleItemsSchema.safeParse(item.usage.exampleProps?.items).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "usage", "exampleProps", "items"],
        message: "Animated Accordion examples must include unique IDs, titles, and string content.",
      });
    }
    if (
      item.preview.component === "command-menu"
      && !commandMenuExampleItemsSchema.safeParse(item.usage.exampleProps?.items).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "usage", "exampleProps", "items"],
        message: "Command Menu examples must include unique IDs and non-empty labels.",
      });
    }
    if (
      item.preview.component === "animated-breadcrumbs"
      && !breadcrumbExampleItemsSchema.safeParse(item.usage.exampleProps?.items).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "usage", "exampleProps", "items"],
        message: "Animated Breadcrumbs examples must include at least one labeled item.",
      });
    }

    if (!itemIds.has(item.preview.component)) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "preview", "component"],
        message: `Unknown component reference "${item.preview.component}".`,
      });
    }

    item.files.forEach((file) => {
      if (file.target.split("/").includes("node_modules")) {
        context.addIssue({
          code: "custom",
          path: ["items", index, "files"],
          message: "Component destinations must not write into node_modules.",
        });
      }
      if (targets.has(file.target)) {
        context.addIssue({
          code: "custom",
          path: ["items", index, "files"],
          message: `Duplicate component installation target "${file.target}".`,
        });
      }
      targets.add(file.target);
    });

    if (
      item.preview.component === "floating-action-menu"
      && !floatingActionExampleItemsSchema.safeParse(item.usage.exampleProps?.items).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "usage", "exampleProps", "items"],
        message: "Floating Action Menu examples must include unique IDs and non-empty labels.",
      });
    }
    if (
      item.preview.component === "animated-timeline"
      && !timelineExampleItemsSchema.safeParse(item.usage.exampleProps?.items).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "usage", "exampleProps", "items"],
        message: "Timeline examples must include unique IDs and non-empty titles.",
      });
    }
    if (
      (item.preview.component === "animated-list" || item.preview.component === "staggered-grid")
      && item.usage.exampleProps?.items !== undefined
      && !listExampleItemsSchema.safeParse(item.usage.exampleProps?.items).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "usage", "exampleProps", "items"],
        message: "List examples must include unique IDs and non-empty labels.",
      });
    }
    if (
      item.preview.component === "drag-and-drop-list"
      && item.usage.exampleProps?.items !== undefined
      && !listExampleItemsSchema.safeParse(item.usage.exampleProps.items).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "usage", "exampleProps", "items"],
        message: "Drag-and-drop list examples must include unique IDs and non-empty labels.",
      });
    }
    if (
      item.preview.component === "data-table"
      && !dataTableExampleSchema.safeParse(item.usage.exampleProps).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "usage", "exampleProps"],
        message: "Data table examples must include unique columns and rows with values for each column.",
      });
    }
    if (
      item.preview.component === "animated-stepper"
      && !stepperExampleItemsSchema.safeParse(item.usage.exampleProps?.steps).success
    ) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "usage", "exampleProps", "steps"],
        message: "Stepper examples must include unique IDs and non-empty step titles.",
      });
    }
    if (
      item.preview.component === "pagination"
      && (!Number.isInteger(item.usage.exampleProps?.totalPages) || Number(item.usage.exampleProps?.totalPages) < 1)
    ) {
      context.addIssue({
        code: "custom",
        path: ["items", index, "usage", "exampleProps", "totalPages"],
        message: "Pagination examples must define a positive integer totalPages.",
      });
    }
  });
});

export type PlaygroundControl = z.infer<typeof playgroundControlSchema>;
export type PlaygroundValue = string | number | boolean;
export type RegistryItem = z.infer<typeof componentSchema>;
export type RegistryData = z.infer<typeof registrySchema>;
