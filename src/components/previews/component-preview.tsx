"use client";
import { ExpandableCard } from "@/registry/components/expandable-card";
import { ElevationStack } from "@/registry/components/elevation-stack";
import { SpacingScale } from "@/registry/components/spacing-scale";
import { FontPreview } from "@/registry/components/font-preview";
import { GradientBuilder } from "@/registry/components/gradient-builder";
import { ColorPalette } from "@/registry/components/color-palette";
import { AvailabilityGrid } from "@/registry/components/availability-grid";
import { FeatureMatrix } from "@/registry/components/feature-matrix";
import { ResourceList } from "@/registry/components/resource-list";
import { Changelog } from "@/registry/components/changelog";
import { NotificationInbox } from "@/registry/components/notification-inbox";
import { ReactionPicker } from "@/registry/components/reaction-picker";
import { Poll } from "@/registry/components/poll";
import { SatisfactionSurvey } from "@/registry/components/satisfaction-survey";
import { VideoPlayer } from "@/registry/components/video-player";
import { AudioPlayer } from "@/registry/components/audio-player";
import { AttachmentList } from "@/registry/components/attachment-list";
import { MessageComposer } from "@/registry/components/message-composer";
import { ChatThread } from "@/registry/components/chat-thread";
import { ChatBubble } from "@/registry/components/chat-bubble";
import { TerminalWindow } from "@/registry/components/terminal-window";
import { BrowserFrame } from "@/registry/components/browser-frame";
import { RuledPaper } from "@/registry/components/ruled-paper";
import { StickyNote } from "@/registry/components/sticky-note";
import { MasonryGrid } from "@/registry/components/masonry-grid";
import { SplitLayout } from "@/registry/components/split-layout";
import { BentoGrid } from "@/registry/components/bento-grid";
import { TokenBudget } from "@/registry/components/token-budget";
import { SeatPicker } from "@/registry/components/seat-picker";
import { TransferList } from "@/registry/components/transfer-list";
import { Stopwatch } from "@/registry/components/stopwatch";
import { TimezoneSelect } from "@/registry/components/timezone-select";
import { DurationInput } from "@/registry/components/duration-input";
import { WeekdayPicker } from "@/registry/components/weekday-picker";
import { WeekField } from "@/registry/components/week-field";
import { MonthField } from "@/registry/components/month-field";
import { SlugField } from "@/registry/components/slug-field";
import { TextTransformer } from "@/registry/components/text-transformer";
import { RecoveryCodeList } from "@/registry/components/recovery-code-list";
import { SecretField } from "@/registry/components/secret-field";
import { AutoGrowTextarea } from "@/registry/components/auto-grow-textarea";
import { WordCounter } from "@/registry/components/word-counter";
import { TextDiff } from "@/registry/components/text-diff";
import { CodeEditor } from "@/registry/components/code-editor";
import { JsonEditor } from "@/registry/components/json-editor";
import { EmailListInput } from "@/registry/components/email-list-input";
import { UrlField } from "@/registry/components/url-field";
import { PhoneField } from "@/registry/components/phone-field";
import { PercentageInput } from "@/registry/components/percentage-input";
import { CurrencyInput } from "@/registry/components/currency-input";

import { NotificationPreferences } from "@/registry/components/notification-preferences";
import { FaqList } from "@/registry/components/faq-list";
import { ExpandableText } from "@/registry/components/expandable-text";
import { Separator } from "@/registry/components/separator";
import { AspectRatio } from "@/registry/components/aspect-ratio";
import { ScrollArea } from "@/registry/components/scroll-area";
import { LinkList } from "@/registry/components/link-list";
import { StepNavigation } from "@/registry/components/step-navigation";
import { VerticalBarList } from "@/registry/components/vertical-bar-list";
import { BulletMeter } from "@/registry/components/bullet-meter";
import { StatComparison } from "@/registry/components/stat-comparison";
import { Leaderboard } from "@/registry/components/leaderboard";
import { ActivityFeed } from "@/registry/components/activity-feed";
import { DescriptionList } from "@/registry/components/description-list";
import { TestimonialCard } from "@/registry/components/testimonial-card";
import { FeatureCard } from "@/registry/components/feature-card";
import { PricingCard } from "@/registry/components/pricing-card";
import { ProfileCard } from "@/registry/components/profile-card";
import { AvatarGroup } from "@/registry/components/avatar-group";
import { Avatar } from "@/registry/components/avatar";
import { Callout } from "@/registry/components/callout";
import { KeyboardShortcut } from "@/registry/components/keyboard-shortcut";
import { NotificationBadge } from "@/registry/components/notification-badge";
import { StatusBadge } from "@/registry/components/status-badge";
import { LoadingSpinner } from "@/registry/components/loading-spinner";
import { LoadingDots } from "@/registry/components/loading-dots";
import { SuccessState } from "@/registry/components/success-state";
import { ErrorState } from "@/registry/components/error-state";
import { EmptyState } from "@/registry/components/empty-state";
import { DismissibleBanner } from "@/registry/components/dismissible-banner";
import { UnitInput } from "@/registry/components/unit-input";
import { InlineEdit } from "@/registry/components/inline-edit";
import { FeedbackScale } from "@/registry/components/feedback-scale";
import { ConsentField } from "@/registry/components/consent-field";
import { Checklist } from "@/registry/components/checklist";
import { PasswordChecklist } from "@/registry/components/password-checklist";
import { FileSizeMeter } from "@/registry/components/file-size-meter";
import { DateRangeField } from "@/registry/components/date-range-field";
import { TimeField } from "@/registry/components/time-field";
import { InputGroup } from "@/registry/components/input-group";
import { SearchInput } from "@/registry/components/search-input";
import { CharacterCounter } from "@/registry/components/character-counter";
import { TagEditor } from "@/registry/components/tag-editor";
import { ColorField } from "@/registry/components/color-field";
import { ColorSwatchPicker } from "@/registry/components/color-swatch-picker";
import { RangeSelector } from "@/registry/components/range-selector";
import { ToggleToolbar } from "@/registry/components/toggle-toolbar";
import { SegmentedRadio } from "@/registry/components/segmented-radio";
import { StarRating } from "@/registry/components/star-rating";
import { NumberStepper } from "@/registry/components/number-stepper";


import { useRef, useState } from "react";
import type { RegistryItem } from "@/lib/registry-schema";
import { parseJsonControlValue } from "@/lib/registry-schema";
import type { PlaygroundValues } from "@/lib/playground-code";
import type { PlaygroundValue } from "@/lib/registry-schema";
import { AnimatedDock } from "@/registry/components/animated-dock";
import { AnimatedAccordion } from "@/registry/components/animated-accordion";
import { AnimatedCounter } from "@/registry/components/animated-counter";
import { AnimatedMetricCard } from "@/registry/components/animated-metric-card";
import { AnimatedBarChart, type AnimatedBarChartPoint } from "@/registry/components/animated-bar-chart";
import { Sparkline } from "@/registry/components/sparkline";
import { CircularStatistics, type CircularStatistic } from "@/registry/components/circular-statistics";
import { AnimatedLineChart, type AnimatedLineChartPoint } from "@/registry/components/animated-line-chart";
import { ComparisonProgressBar, type ComparisonProgressItem } from "@/registry/components/comparison-progress-bar";
import { AnimatedDonutChart, type DonutChartSegment } from "@/registry/components/animated-donut-chart";
import { AnimatedButton } from "@/registry/components/animated-button";
import { AnimatedCheckbox } from "@/registry/components/animated-checkbox";
import { AnimatedBreadcrumbs } from "@/registry/components/animated-breadcrumbs";
import type { AnimatedBreadcrumbItem } from "@/registry/components/animated-breadcrumbs";
import { AnimatedModal } from "@/registry/components/animated-modal";
import { AnimatedPopover } from "@/registry/components/animated-popover";
import { AnimatedSlider } from "@/registry/components/animated-slider";
import { AnimatedSwitch } from "@/registry/components/animated-switch";
import { AnimatedToast } from "@/registry/components/animated-toast";
import { AnimatedTooltip } from "@/registry/components/animated-tooltip";
import { AnimatedTabs } from "@/registry/components/animated-tabs";
import { AuroraBackground } from "@/registry/components/aurora-background";
import type { AnimatedAccordionItem } from "@/registry/components/animated-accordion";
import type { AnimatedDockItem } from "@/registry/components/animated-dock";
import { CommandMenu } from "@/registry/components/command-menu";
import type { CommandMenuItem } from "@/registry/components/command-menu";
import { CommandPalette } from "@/registry/components/command-palette";
import type { CommandPaletteItem } from "@/registry/components/command-palette";
import { CopyButton } from "@/registry/components/copy-button";
import { GradientText } from "@/registry/components/gradient-text";
import { GlowCard } from "@/registry/components/glow-card";
import { MagneticButton } from "@/registry/components/magnetic-button";
import { BlurText } from "@/registry/components/blur-text";
import { ProgressLoader } from "@/registry/components/progress-loader";
import { ProgressRing } from "@/registry/components/progress-ring";
import { RippleButton } from "@/registry/components/ripple-button";
import { ShimmerButton } from "@/registry/components/shimmer-button";
import { SkeletonLoader } from "@/registry/components/skeleton-loader";
import { SpotlightCard } from "@/registry/components/spotlight-card";
import { TextReveal } from "@/registry/components/text-reveal";
import { TiltCard } from "@/registry/components/tilt-card";
import { TypewriterText } from "@/registry/components/typewriter-text";
import { AnimatedTimeline, type AnimatedTimelineItem } from "@/registry/components/animated-timeline";
import { ImageComparisonSlider } from "@/registry/components/image-comparison-slider";
import { InfiniteMarquee } from "@/registry/components/infinite-marquee";
import { FloatingActionMenu, type FloatingActionMenuItem } from "@/registry/components/floating-action-menu";
import { ResizablePanels } from "@/registry/components/resizable-panels";
import { AnimatedList, type AnimatedListItem } from "@/registry/components/animated-list";
import { AnimatedCarousel } from "@/registry/components/animated-carousel";
import { StaggeredGrid } from "@/registry/components/staggered-grid";
import { AnimatedInput } from "@/registry/components/animated-input";
import { FloatingLabelInput } from "@/registry/components/floating-label-input";
import { AnimatedSelect } from "@/registry/components/animated-select";
import type { AnimatedSelectOption } from "@/registry/components/animated-select";
import { SearchableSelect } from "@/registry/components/searchable-select";
import { Combobox } from "@/registry/components/combobox";
import { MultiSelect } from "@/registry/components/multi-select";
import { OtpInput } from "@/registry/components/otp-input";
import { PasswordInput } from "@/registry/components/password-input";
import { DataTable, type DataTableColumn } from "@/registry/components/data-table";
import { DataTableToolbar } from "@/registry/components/data-table-toolbar";
import { RowExpansionPanel } from "@/registry/components/row-expansion-panel";
import { ColumnResizing, type ColumnResizingColumn } from "@/registry/components/column-resizing";
import { AnimatedHeatmap, type HeatmapRow } from "@/registry/components/animated-heatmap";
import { VirtualizedDataTable, type VirtualizedDataTableColumn } from "@/registry/components/virtualized-data-table";
import { EditableDataGrid, type EditableDataGridColumn } from "@/registry/components/editable-data-grid";
import { ColumnVisibilityMenu, type ColumnVisibilityOption } from "@/registry/components/column-visibility-menu";
import { AdvancedFilterBuilder, type FilterCondition, type FilterField } from "@/registry/components/advanced-filter-builder";
import { FileUploadDropzone } from "@/registry/components/file-upload-dropzone";
import { DragAndDropList } from "@/registry/components/drag-and-drop-list";
import { KanbanBoard, type KanbanColumn } from "@/registry/components/kanban-board";
import { TreeView, type TreeViewItem } from "@/registry/components/tree-view";
import { DatePicker } from "@/registry/components/date-picker";
import { AnimatedStepper, type AnimatedStep } from "@/registry/components/animated-stepper";
import { Pagination } from "@/registry/components/pagination";
import { getDefaultPlaygroundValues } from "@/lib/playground-code";

interface ComponentPreviewProps {
  item: RegistryItem;
  values?: PlaygroundValues;
  background?: "dark" | "light" | "grid";
  onAction?: () => void;
  onValueChange?: (value: string) => void;
  onControlChange?: (name: string, value: PlaygroundValue) => void;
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

function parseJsonArray<T>(
  values: PlaygroundValues,
  name: string,
  fallback: readonly T[],
  isItem: (value: unknown) => value is T,
): T[] {
  const raw = stringValue(values, name, "");
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every(isItem)) return parsed;
  } catch {
    return [...fallback];
  }
  return [...fallback];
}

function parseFormattedArray<T>(
  values: PlaygroundValues,
  name: string,
  fallback: readonly T[],
  format: Parameters<typeof parseJsonControlValue>[1],
  isItem: (value: unknown) => value is T,
): T[] {
  const parsed = parseJsonControlValue(stringValue(values, name, ""), format);
  if (!parsed) return [...fallback];
  const validItems = parsed.filter(isItem);
  return validItems.length === parsed.length ? validItems : [...fallback];
}

function isAnimatedBarChartPoint(value: unknown): value is AnimatedBarChartPoint {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const point = value as Record<string, unknown>;
  return typeof point.label === "string" && typeof point.value === "number" && Number.isFinite(point.value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isCircularStatistic(value: unknown): value is CircularStatistic {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const statistic = value as Record<string, unknown>;
  return typeof statistic.label === "string"
    && typeof statistic.value === "number"
    && Number.isFinite(statistic.value)
    && statistic.value >= 0
    && (statistic.color === undefined || (typeof statistic.color === "string" && /^#[\da-fA-F]{6}$/.test(statistic.color)));
}

function isComparisonItem(value: unknown): value is ComparisonProgressItem {
  return isCircularStatistic(value);
}

function isDonutSegment(value: unknown): value is DonutChartSegment {
  return isCircularStatistic(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isDataTableColumn(value: unknown): value is DataTableColumn<Record<string, unknown>> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const column = value as Record<string, unknown>;
  return typeof column.key === "string"
    && typeof column.header === "string"
    && (column.sortable === undefined || typeof column.sortable === "boolean");
}

function isVirtualizedDataTableColumn(value: unknown): value is VirtualizedDataTableColumn<Record<string, unknown>> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const column = value as Record<string, unknown>;
  return typeof column.key === "string"
    && typeof column.header === "string"
    && (column.sortable === undefined || typeof column.sortable === "boolean");
}

function isColumnResizingColumn(value: unknown): value is ColumnResizingColumn<Record<string, unknown>> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const column = value as Record<string, unknown>;
  return typeof column.key === "string"
    && typeof column.header === "string"
    && (column.width === undefined || isFiniteNumber(column.width))
    && (column.minWidth === undefined || isFiniteNumber(column.minWidth))
    && (column.maxWidth === undefined || isFiniteNumber(column.maxWidth));
}

function isHeatmapRow(value: unknown): value is HeatmapRow {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const row = value as Record<string, unknown>;
  return typeof row.label === "string"
    && Array.isArray(row.values)
    && row.values.every(isFiniteNumber);
}

function isEditableDataGridColumn(value: unknown): value is EditableDataGridColumn<Record<string, unknown>> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const column = value as Record<string, unknown>;
  return typeof column.key === "string"
    && typeof column.header === "string"
    && (column.editable === undefined || typeof column.editable === "boolean");
}

function isColumnVisibilityOption(value: unknown): value is ColumnVisibilityOption {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const option = value as Record<string, unknown>;
  return typeof option.id === "string" && typeof option.label === "string";
}

function isFilterField(value: unknown): value is FilterField {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const field = value as Record<string, unknown>;
  return typeof field.id === "string"
    && typeof field.label === "string"
    && ["text", "number", "date", "select"].includes(String(field.type));
}

function isFilterCondition(value: unknown): value is FilterCondition {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const condition = value as Record<string, unknown>;
  return typeof condition.id === "string"
    && typeof condition.field === "string"
    && typeof condition.operator === "string"
    && typeof condition.value === "string";
}

function isTableRow(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTreeViewItem(value: unknown): value is TreeViewItem {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string"
    && typeof item.label === "string"
    && (item.disabled === undefined || typeof item.disabled === "boolean")
    && (item.children === undefined || (Array.isArray(item.children) && item.children.every(isTreeViewItem)));
}

function isKanbanColumn(value: unknown): value is KanbanColumn {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const column = value as Record<string, unknown>;
  return typeof column.id === "string"
    && typeof column.title === "string"
    && Array.isArray(column.cards)
    && column.cards.every((card) =>
      typeof card === "object"
      && card !== null
      && !Array.isArray(card)
      && typeof card.id === "string"
      && typeof card.title === "string"
      && ((card as Record<string, unknown>).description === undefined
        || typeof (card as Record<string, unknown>).description === "string"),
    );
}

function isAnimatedSelectOption(value: unknown): value is AnimatedSelectOption {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const option = value as Record<string, unknown>;
  return typeof option.value === "string"
    && isNonEmptyString(option.label)
    && (option.disabled === undefined || typeof option.disabled === "boolean");
}

function isTimelineItem(value: unknown): value is AnimatedTimelineItem {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string"
    && typeof item.title === "string"
    && (item.description === undefined || typeof item.description === "string")
    && (item.date === undefined || typeof item.date === "string")
    && (item.status === undefined || ["completed", "current", "upcoming"].includes(String(item.status)));
}

function isFloatingActionItem(value: unknown): value is FloatingActionMenuItem {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string"
    && typeof item.label === "string"
    && (item.icon === undefined || typeof item.icon === "string");
}

function isAnimatedListItem(value: unknown): value is AnimatedListItem {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string" && typeof item.label === "string";
}

function getExampleString(item: RegistryItem, name: string, fallback: string): string {
  const value = item.usage.exampleProps?.[name];
  return typeof value === "string" ? value : fallback;
}

function getExampleNumber(item: RegistryItem, name: string, fallback: number): number {
  const value = item.usage.exampleProps?.[name];
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function getExampleArray<T>(
  item: RegistryItem,
  name: string,
  fallback: readonly T[],
  isItem: (value: unknown) => value is T,
): T[] {
  const value = item.usage.exampleProps?.[name];
  return Array.isArray(value) && value.every(isItem) ? value : [...fallback];
}

function isDockItem(value: unknown): value is AnimatedDockItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.label === "string" && typeof item.href === "string" && typeof item.icon === "string";
}

function getDockItems(item: RegistryItem): AnimatedDockItem[] {
  const items = item.usage.exampleProps?.items;
  if (!Array.isArray(items) || !items.every(isDockItem)) {
    throw new Error(`The "${item.id}" registry example must define valid dock items.`);
  }
  return items;
}

function isCommandPaletteItem(value: unknown): value is CommandPaletteItem {
  if (typeof value !== "object" || value === null) return false;
  const command = value as Record<string, unknown>;
  return typeof command.id === "string"
    && typeof command.label === "string"
    && (command.description === undefined || typeof command.description === "string")
    && (command.keywords === undefined || typeof command.keywords === "string");
}

function getCommandPaletteItems(item: RegistryItem): CommandPaletteItem[] {
  const items = item.usage.exampleProps?.items;
  if (!Array.isArray(items) || !items.every(isCommandPaletteItem)) {
    throw new Error(`The "${item.id}" registry example must define valid command items.`);
  }
  return items;
}

function isAccordionItem(value: unknown): value is AnimatedAccordionItem {
  if (typeof value !== "object" || value === null) return false;
  const accordionItem = value as Record<string, unknown>;
  return typeof accordionItem.id === "string"
    && typeof accordionItem.title === "string"
    && typeof accordionItem.content === "string"
    && (accordionItem.disabled === undefined || typeof accordionItem.disabled === "boolean");
}

function getAccordionItems(item: RegistryItem): AnimatedAccordionItem[] {
  const items = item.usage.exampleProps?.items;
  if (!Array.isArray(items) || !items.every(isAccordionItem)) {
    throw new Error(`The "${item.id}" registry example must define valid accordion items.`);
  }
  return items;
}

function isCommandMenuItem(value: unknown): value is CommandMenuItem {
  if (typeof value !== "object" || value === null) return false;
  const command = value as Record<string, unknown>;
  return typeof command.id === "string"
    && typeof command.label === "string"
    && (command.description === undefined || typeof command.description === "string")
    && (command.keywords === undefined || typeof command.keywords === "string")
    && (command.group === undefined || typeof command.group === "string")
    && (command.separatorBefore === undefined || typeof command.separatorBefore === "boolean")
    && (command.disabled === undefined || typeof command.disabled === "boolean")
    && (command.onSelect === undefined || typeof command.onSelect === "function");
}

function getCommandMenuItems(item: RegistryItem): CommandMenuItem[] {
  const items = item.usage.exampleProps?.items;
  if (!Array.isArray(items) || !items.every(isCommandMenuItem)) {
    throw new Error(`The "${item.id}" registry example must define valid command menu items.`);
  }
  return items;
}

function isBreadcrumbItem(value: unknown): value is AnimatedBreadcrumbItem {
  if (typeof value !== "object" || value === null) return false;
  const breadcrumb = value as Record<string, unknown>;
  return typeof breadcrumb.label === "string"
    && (breadcrumb.href === undefined || typeof breadcrumb.href === "string");
}

function getBreadcrumbItems(item: RegistryItem): AnimatedBreadcrumbItem[] {
  const items = item.usage.exampleProps?.items;
  if (!Array.isArray(items) || !items.every(isBreadcrumbItem)) {
    throw new Error(`The "${item.id}" registry example must define valid breadcrumb items.`);
  }
  return items;
}

function AnimatedToastPreview({
  values,
  background,
  onAction,
}: {
  values: PlaygroundValues;
  background: "dark" | "light" | "grid";
  onAction?: () => void;
}) {
  const [showToast, setShowToast] = useState(true);
  const [toastInstance, setToastInstance] = useState(0);

  return (
    <div
      className={`relative flex min-h-48 w-full max-w-sm items-center justify-center overflow-hidden rounded-xl border border-dashed p-6 ${
        background === "light"
          ? "border-black/15 bg-white text-[#171b15]"
          : "border-white/15 bg-slate-950 text-white"
      }`}
    >
      <button
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#60a5fa] px-5 text-sm font-semibold tracking-[-0.01em] text-[#07182e] transition-colors hover:bg-[#93c5fd] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3b82f6] motion-reduce:transition-none"
        type="button"
        onClick={() => {
          setShowToast(true);
          setToastInstance((current) => current + 1);
          onAction?.();
        }}
      >
        {showToast ? "Restart notification" : "Show notification"}
      </button>
      {showToast && (
        <AnimatedToast
          className="!absolute"
          duration={numberValue(values, "duration", 5000)}
          key={[
            stringValue(values, "message", "Changes saved successfully."),
            stringValue(values, "variant", "success"),
            numberValue(values, "duration", 5000),
            stringValue(values, "position", "bottom-right"),
            toastInstance,
          ].join(":")}
          message={stringValue(values, "message", "Changes saved successfully.")}
          onDismiss={() => setShowToast(false)}
          position={oneOf(
            stringValue(values, "position", "bottom-right"),
            ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"] as const,
            "bottom-right",
          )}
          variant={oneOf(stringValue(values, "variant", "success"), ["success", "info", "warning", "error"] as const, "success")}
        />
      )}
    </div>
  );
}

function CommandPalettePreview({
  item,
  values,
  background,
  onAction,
}: {
  item: RegistryItem;
  values: PlaygroundValues;
  background: "dark" | "light" | "grid";
  onAction?: () => void;
}) {
  const [selectedCommand, setSelectedCommand] = useState("");

  return (
    <div
      className={`flex min-h-64 w-full flex-col items-center justify-center gap-5 rounded-xl border border-dashed p-6 ${
        background === "light"
          ? "border-black/15 bg-white text-[#171b15]"
          : "border-white/15 bg-slate-950 text-white"
      }`}
    >
      <CommandPalette
        items={getCommandPaletteItems(item)}
        onSelect={(command) => {
          setSelectedCommand(command.label);
          onAction?.();
        }}
        placeholder={stringValue(values, "placeholder", "Search commands...")}
        shortcut={booleanValue(values, "shortcut", true)}
        triggerLabel={stringValue(values, "triggerLabel", "Search commands")}
      />
      <p aria-live="polite" className={`m-0 text-xs ${background === "light" ? "text-black/50" : "text-white/45"}`}>
        {selectedCommand ? `Selected: ${selectedCommand}` : "Open the palette and try a command."}
      </p>
    </div>
  );
}

function CommandMenuPreview({
  item,
  values,
  background,
  onAction,
}: {
  item: RegistryItem;
  values: PlaygroundValues;
  background: "dark" | "light" | "grid";
  onAction?: () => void;
}) {
  const [selectedCommand, setSelectedCommand] = useState("");

  return (
    <div
      className={`flex min-h-64 w-full flex-col items-center justify-center gap-5 rounded-xl border border-dashed p-6 ${
        background === "light"
          ? "border-black/15 bg-white text-[#171b15]"
          : "border-white/15 bg-slate-950 text-white"
      }`}
    >
      <CommandMenu
        items={getCommandMenuItems(item)}
        onSelect={(command) => {
          setSelectedCommand(command.label);
          onAction?.();
        }}
        placeholder={stringValue(values, "placeholder", "Filter commands...")}
        triggerLabel={stringValue(values, "triggerLabel", "Open commands")}
      />
      <p aria-live="polite" className={`m-0 text-xs ${background === "light" ? "text-black/50" : "text-white/45"}`}>
        {selectedCommand ? `Selected: ${selectedCommand}` : "Open the menu and choose a command."}
      </p>
    </div>
  );
}

export function ComponentPreview({
  item,
  values = getDefaultPlaygroundValues(item),
  background = item.preview.defaultBackground,
  onAction,
  onValueChange,
  onControlChange,
}: ComponentPreviewProps) {
  const previewCardId = useRef(0);
  switch (item.preview.component) {
    case "expandable-card": return <ExpandableCard title={stringValue(values,"title","Expandable Card")} />;
    case "elevation-stack": return <ElevationStack title={stringValue(values,"title","Elevation Stack")} />;
    case "spacing-scale": return <SpacingScale title={stringValue(values,"title","Spacing Scale")} />;
    case "font-preview": return <FontPreview title={stringValue(values,"title","Font Preview")} />;
    case "gradient-builder": return <GradientBuilder title={stringValue(values,"title","Gradient Builder")} />;
    case "color-palette": return <ColorPalette title={stringValue(values,"title","Color Palette")} />;
    case "availability-grid": return <AvailabilityGrid title={stringValue(values,"title","Availability Grid")} />;
    case "feature-matrix": return <FeatureMatrix title={stringValue(values,"title","Feature Matrix")} />;
    case "resource-list": return <ResourceList title={stringValue(values,"title","Resource List")} />;
    case "changelog": return <Changelog title={stringValue(values,"title","Changelog")} />;
    case "notification-inbox": return <NotificationInbox title={stringValue(values,"title","Notification Inbox")} />;
    case "reaction-picker": return <ReactionPicker title={stringValue(values,"title","Reaction Picker")} />;
    case "poll": return <Poll title={stringValue(values,"title","Poll")} onVote={() => onAction?.()} />;
    case "satisfaction-survey": return <SatisfactionSurvey title={stringValue(values,"title","Satisfaction Survey")} onSubmit={() => onAction?.()} />;
    case "video-player": return <VideoPlayer title={stringValue(values,"title","Video Player")} />;
    case "audio-player": return <AudioPlayer title={stringValue(values,"title","Audio Player")} />;
    case "attachment-list": return <AttachmentList title={stringValue(values,"title","Attachment List")} />;
    case "message-composer": return <MessageComposer title={stringValue(values,"title","Message Composer")} onSend={() => onAction?.()} />;
    case "chat-thread": return <ChatThread title={stringValue(values,"title","Chat Thread")} />;
    case "chat-bubble": return <ChatBubble title={stringValue(values,"title","Chat Bubble")} />;
    case "terminal-window": return <TerminalWindow title={stringValue(values,"title","Terminal Window")} />;
    case "browser-frame": return <BrowserFrame title={stringValue(values,"title","Browser Frame")} />;
    case "ruled-paper": return <RuledPaper title={stringValue(values,"title","Ruled Paper")} />;
    case "sticky-note": return <StickyNote title={stringValue(values,"title","Sticky Note")} />;
    case "masonry-grid": return <MasonryGrid title={stringValue(values,"title","Masonry Grid")} />;
    case "split-layout": return <SplitLayout title={stringValue(values,"title","Split Layout")} />;
    case "bento-grid": return <BentoGrid title={stringValue(values,"title","Bento Grid")} />;
    case "token-budget": return <TokenBudget title={stringValue(values,"title","Token Budget")} />;
    case "seat-picker": return <SeatPicker title={stringValue(values,"title","Seat Picker")} />;
    case "transfer-list": return <TransferList title={stringValue(values,"title","Transfer List")} />;
    case "stopwatch": return <Stopwatch title={stringValue(values,"title","Stopwatch")} />;
    case "timezone-select": return <TimezoneSelect title={stringValue(values,"title","Timezone Select")} />;
    case "duration-input": return <DurationInput title={stringValue(values,"title","Duration Input")} />;
    case "weekday-picker": return <WeekdayPicker title={stringValue(values,"title","Weekday Picker")} />;
    case "week-field": return <WeekField title={stringValue(values,"title","Week Field")} />;
    case "month-field": return <MonthField title={stringValue(values,"title","Month Field")} />;
    case "slug-field": return <SlugField title={stringValue(values,"title","Slug Field")} />;
    case "text-transformer": return <TextTransformer title={stringValue(values,"title","Text Transformer")} />;
    case "recovery-code-list": return <RecoveryCodeList title={stringValue(values,"title","Recovery Code List")} />;
    case "secret-field": return <SecretField title={stringValue(values,"title","Secret Field")} />;
    case "auto-grow-textarea": return <AutoGrowTextarea title={stringValue(values,"title","Auto Grow Textarea")} />;
    case "word-counter": return <WordCounter title={stringValue(values,"title","Word Counter")} />;
    case "text-diff": return <TextDiff title={stringValue(values,"title","Text Diff")} />;
    case "code-editor": return <CodeEditor title={stringValue(values,"title","Code Editor")} />;
    case "json-editor": return <JsonEditor title={stringValue(values,"title","Json Editor")} />;
    case "email-list-input": return <EmailListInput title={stringValue(values,"title","Email List Input")} />;
    case "url-field": return <UrlField title={stringValue(values,"title","Url Field")} />;
    case "phone-field": return <PhoneField title={stringValue(values,"title","Phone Field")} />;
    case "percentage-input": return <PercentageInput title={stringValue(values,"title","Percentage Input")} />;
    case "currency-input": return <CurrencyInput title={stringValue(values,"title","Currency Input")} />;
    case "notification-preferences": return <NotificationPreferences title={stringValue(values, "title", "Notification Preferences")} />;
    case "faq-list": return <FaqList title={stringValue(values, "title", "Faq List")} />;
    case "expandable-text": return <ExpandableText title={stringValue(values, "title", "Expandable Text")} />;
    case "separator": return <Separator title={stringValue(values, "title", "Separator")} />;
    case "aspect-ratio": return <AspectRatio title={stringValue(values, "title", "Aspect Ratio")} />;
    case "scroll-area": return <ScrollArea title={stringValue(values, "title", "Scroll Area")} />;
    case "link-list": return <LinkList title={stringValue(values, "title", "Link List")} />;
    case "step-navigation": return <StepNavigation title={stringValue(values, "title", "Step Navigation")} />;
    case "vertical-bar-list": return <VerticalBarList title={stringValue(values, "title", "Vertical Bar List")} />;
    case "bullet-meter": return <BulletMeter title={stringValue(values, "title", "Bullet Meter")} />;
    case "stat-comparison": return <StatComparison title={stringValue(values, "title", "Stat Comparison")} />;
    case "leaderboard": return <Leaderboard title={stringValue(values, "title", "Leaderboard")} />;
    case "activity-feed": return <ActivityFeed title={stringValue(values, "title", "Activity Feed")} />;
    case "description-list": return <DescriptionList title={stringValue(values, "title", "Description List")} />;
    case "testimonial-card": return <TestimonialCard title={stringValue(values, "title", "Testimonial Card")} />;
    case "feature-card": return <FeatureCard title={stringValue(values, "title", "Feature Card")} />;
    case "pricing-card": return <PricingCard title={stringValue(values, "title", "Pricing Card")} onAction={onAction} />;
    case "profile-card": return <ProfileCard title={stringValue(values, "title", "Profile Card")} onAction={onAction} />;
    case "avatar-group": return <AvatarGroup title={stringValue(values, "title", "Avatar Group")} />;
    case "avatar": return <Avatar title={stringValue(values, "title", "Avatar")} />;
    case "callout": return <Callout title={stringValue(values, "title", "Callout")} />;
    case "keyboard-shortcut": return <KeyboardShortcut title={stringValue(values, "title", "Keyboard Shortcut")} />;
    case "notification-badge": return <NotificationBadge title={stringValue(values, "title", "Notification Badge")} onAction={onAction} />;
    case "status-badge": return <StatusBadge title={stringValue(values, "title", "Status Badge")} />;
    case "loading-spinner": return <LoadingSpinner title={stringValue(values, "title", "Loading Spinner")} />;
    case "loading-dots": return <LoadingDots title={stringValue(values, "title", "Loading Dots")} />;
    case "success-state": return <SuccessState title={stringValue(values, "title", "Success State")} onAction={onAction} />;
    case "error-state": return <ErrorState title={stringValue(values, "title", "Error State")} onAction={onAction} />;
    case "empty-state": return <EmptyState title={stringValue(values, "title", "Empty State")} onAction={onAction} />;
    case "dismissible-banner": return <DismissibleBanner title={stringValue(values, "title", "Dismissible Banner")} />;
    case "unit-input": return <UnitInput title={stringValue(values, "title", "Unit Input")} />;
    case "inline-edit": return <InlineEdit title={stringValue(values, "title", "Inline Edit")} />;
    case "feedback-scale": return <FeedbackScale title={stringValue(values, "title", "Feedback Scale")} />;
    case "consent-field": return <ConsentField title={stringValue(values, "title", "Consent Field")} />;
    case "checklist": return <Checklist title={stringValue(values, "title", "Checklist")} />;
    case "password-checklist": return <PasswordChecklist title={stringValue(values, "title", "Password Checklist")} />;
    case "file-size-meter": return <FileSizeMeter title={stringValue(values, "title", "File Size Meter")} />;
    case "date-range-field": return <DateRangeField title={stringValue(values, "title", "Date Range Field")} />;
    case "time-field": return <TimeField title={stringValue(values, "title", "Time Field")} />;
    case "input-group": return <InputGroup title={stringValue(values, "title", "Input Group")} />;
    case "search-input": return <SearchInput title={stringValue(values, "title", "Search Input")} />;
    case "character-counter": return <CharacterCounter title={stringValue(values, "title", "Character Counter")} />;
    case "tag-editor": return <TagEditor title={stringValue(values, "title", "Tag Editor")} />;
    case "color-field": return <ColorField title={stringValue(values, "title", "Color Field")} />;
    case "color-swatch-picker": return <ColorSwatchPicker title={stringValue(values, "title", "Color Swatch Picker")} />;
    case "range-selector": return <RangeSelector title={stringValue(values, "title", "Range Selector")} />;
    case "toggle-toolbar": return <ToggleToolbar title={stringValue(values, "title", "Toggle Toolbar")} />;
    case "segmented-radio": return <SegmentedRadio title={stringValue(values, "title", "Segmented Radio")} />;
    case "star-rating": return <StarRating title={stringValue(values, "title", "Star Rating")} />;
    case "number-stepper": return <NumberStepper title={stringValue(values, "title", "Number Stepper")} />;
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
    case "magnetic-button":
      return (
        <MagneticButton
          disabled={booleanValue(values, "disabled", false)}
          onClick={onAction}
          radius={numberValue(values, "radius", 96)}
          strength={numberValue(values, "strength", 12)}
          variant={oneOf(stringValue(values, "variant", "solid"), ["solid", "outline"] as const, "solid")}
          className={background === "light" ? "!bg-blue-600 !text-white" : ""}
        >
          {stringValue(values, "children", "Come a little closer")}
        </MagneticButton>
      );
    case "shimmer-button":
      return (
        <ShimmerButton
          disabled={booleanValue(values, "disabled", false)}
          intensity={numberValue(values, "intensity", 0.55)}
          onClick={onAction}
          shimmerColor={stringValue(values, "shimmerColor", "#ffffff")}
          speed={numberValue(values, "speed", 1.1)}
          variant={oneOf(stringValue(values, "variant", "solid"), ["solid", "outline"] as const, "solid")}
          className={background === "light" ? "!bg-blue-600 !text-white" : ""}
        >
          {stringValue(values, "children", "Catch the light")}
        </ShimmerButton>
      );
    case "ripple-button":
      return (
        <RippleButton
          disabled={booleanValue(values, "disabled", false)}
          onClick={onAction}
          rippleColor={stringValue(values, "rippleColor", "#ffffff")}
          size={oneOf(stringValue(values, "size", "md"), ["sm", "md", "lg"] as const, "md")}
          variant={oneOf(stringValue(values, "variant", "solid"), ["solid", "outline"] as const, "solid")}
          className={background === "light" ? "!bg-blue-600 !text-white" : ""}
        >
          {stringValue(values, "children", "Make a ripple")}
        </RippleButton>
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
    case "typewriter-text": {
      const phrases = stringValue(values, "texts", "")
        .split(/\r?\n/)
        .map((phrase) => phrase.trim())
        .filter(Boolean);
      return (
        <TypewriterText
          className={`text-xl font-medium leading-relaxed tracking-tight ${background === "light" ? "text-[#171b15]" : "text-white"}`}
          cursor={booleanValue(values, "cursor", true)}
          delay={numberValue(values, "delay", 700)}
          deletingSpeed={numberValue(values, "deletingSpeed", 22)}
          loop={booleanValue(values, "loop", true)}
          speed={numberValue(values, "speed", 42)}
          text={phrases[0] ?? ""}
          texts={phrases}
          key={JSON.stringify([phrases, values.speed, values.deletingSpeed, values.delay, values.loop])}
        />
      );
    }
    case "blur-text":
      return (
        <BlurText
          key={[
            stringValue(values, "text", ""),
            numberValue(values, "duration", 0.5),
            numberValue(values, "stagger", 0.04),
            stringValue(values, "direction", "up"),
            stringValue(values, "trigger", "in-view"),
          ].join(":")}
          className={`max-w-lg text-xl font-medium leading-relaxed tracking-tight ${
            background === "light" ? "text-[#171b15]" : "text-white"
          }`}
          direction={oneOf(stringValue(values, "direction", "up"), ["up", "down", "left", "right"] as const, "up")}
          duration={numberValue(values, "duration", 0.5)}
          stagger={numberValue(values, "stagger", 0.04)}
          text={stringValue(values, "text", "")}
          trigger={oneOf(stringValue(values, "trigger", "in-view"), ["in-view", "immediate"] as const, "in-view")}
        />
      );
    case "animated-counter":
      return (
        <div className="flex items-baseline gap-1">
          <AnimatedCounter
            ariaLabel={`${stringValue(values, "prefix", "")}${numberValue(values, "value", 68)}${stringValue(values, "suffix", "%")}`}
            className="font-mono text-5xl font-semibold tracking-tight text-blue-300"
            decimals={numberValue(values, "decimals", 0)}
            duration={numberValue(values, "duration", 1.2)}
            prefix={stringValue(values, "prefix", "")}
            suffix={stringValue(values, "suffix", "%")}
            value={numberValue(values, "value", 68)}
          />
        </div>
      );
    case "glow-border-card":
      return (
        <GlowCard
          className="w-full max-w-sm"
          glowColor={stringValue(values, "glowColor", "#60a5fa")}
          glowIntensity={numberValue(values, "glowIntensity", 0.75)}
          radius={numberValue(values, "radius", 22)}
        >
          <div className="component-preview-card-content">
            {stringValue(values, "children", "Card content")}
          </div>
        </GlowCard>
      );
    case "spotlight-card":
      return (
        <SpotlightCard
          className="w-full max-w-sm"
          intensity={numberValue(values, "intensity", 0.35)}
          radius={numberValue(values, "radius", 20)}
          spotlightColor={stringValue(values, "spotlightColor", "#60a5fa")}
          spotlightSize={numberValue(values, "spotlightSize", 240)}
        >
          <div className="component-preview-card-content">{stringValue(values, "children", "Follow the light.")}</div>
        </SpotlightCard>
      );
    case "tilt-card":
      return (
        <TiltCard
          className="w-full max-w-sm"
          maxTilt={numberValue(values, "maxTilt", 10)}
          perspective={numberValue(values, "perspective", 900)}
          scale={numberValue(values, "scale", 1.03)}
        >
          <div className="component-preview-card-content">{stringValue(values, "children", "A different perspective.")}</div>
        </TiltCard>
      );
    case "aurora-background":
      return (
        <AuroraBackground
          className="w-full max-w-xl p-8"
          colorA={stringValue(values, "colorA", "#4f46e5")}
          colorB={stringValue(values, "colorB", "#0ea5a4")}
          intensity={numberValue(values, "intensity", 0.65)}
          speed={numberValue(values, "speed", 28)}
        >
          <p className="m-0 text-lg font-medium">Find your north.</p>
          <p className="mb-0 mt-2 text-sm text-slate-200">A quiet field of moving color.</p>
        </AuroraBackground>
      );
    case "animated-checkbox":
      return (
        <AnimatedCheckbox
          key={String(booleanValue(values, "defaultChecked", false))}
          defaultChecked={booleanValue(values, "defaultChecked", false)}
          disabled={booleanValue(values, "disabled", false)}
          label={stringValue(values, "label", "Keep me signed in")}
          onCheckedChange={() => onAction?.()}
          className={background === "light" ? "text-slate-900" : "text-white"}
        />
      );
    case "animated-input":
      return (
        <AnimatedInput
          className="max-w-sm"
          defaultValue={stringValue(values, "defaultValue", "designer@reigns.dev")}
          disabled={booleanValue(values, "disabled", false)}
          error={stringValue(values, "error", "") || undefined}
          helperText={stringValue(values, "helperText", "Your address is only used for sign-in.")}
          label={stringValue(values, "label", "Email address")}
          placeholder={stringValue(values, "placeholder", "you@example.com")}
          type={oneOf(stringValue(values, "type", "email"), ["text", "email", "search", "tel", "url"] as const, "email")}
          labelClassName={background === "light" ? "!text-slate-700" : ""}
        />
      );
    case "floating-label-input":
      return (
        <FloatingLabelInput
          className="max-w-sm"
          defaultValue={stringValue(values, "defaultValue", "hello@reigns.dev")}
          disabled={booleanValue(values, "disabled", false)}
          error={stringValue(values, "error", "") || undefined}
          helperText={stringValue(values, "helperText", "The label floats as the field becomes active.")}
          label={stringValue(values, "label", "Email address")}
          placeholder={stringValue(values, "placeholder", "you@example.com")}
          type={oneOf(stringValue(values, "type", "email"), ["text", "email", "search", "tel", "url"] as const, "email")}
          labelClassName={background === "light" ? "!text-slate-700" : ""}
        />
      );
    case "animated-select": {
      const options = parseJsonArray(
        values,
        "options",
        getExampleArray(item, "options", [
          { value: "design", label: "Design" },
          { value: "engineering", label: "Engineering" },
          { value: "research", label: "Research" },
          { value: "support", label: "Support", disabled: true },
        ], isAnimatedSelectOption),
        isAnimatedSelectOption,
      );
      const defaultValue = stringValue(values, "defaultValue", "engineering");
      return (
        <AnimatedSelect
          className={background === "light" ? "[&_label]:!text-slate-700" : ""}
          defaultValue={defaultValue}
          disabled={booleanValue(values, "disabled", false)}
          key={`${defaultValue}:${JSON.stringify(options)}`}
          label={stringValue(values, "label", "Team")}
          onValueChange={onValueChange}
          options={options}
          placeholder={stringValue(values, "placeholder", "Choose a team")}
        />
      );
    }
    case "searchable-select": {
      const options = parseJsonArray(
        values,
        "options",
        getExampleArray(item, "options", [
          { value: "canada", label: "Canada" },
          { value: "denmark", label: "Denmark" },
          { value: "japan", label: "Japan" },
          { value: "new-zealand", label: "New Zealand" },
          { value: "singapore", label: "Singapore" },
        ], isAnimatedSelectOption),
        isAnimatedSelectOption,
      );
      const defaultValue = stringValue(values, "defaultValue", "japan");
      return (
        <SearchableSelect
          className={background === "light" ? "[&_label]:!text-slate-700" : ""}
          defaultValue={defaultValue}
          disabled={booleanValue(values, "disabled", false)}
          emptyMessage="No countries found."
          key={`${defaultValue}:${JSON.stringify(options)}`}
          label={stringValue(values, "label", "Country")}
          onValueChange={onValueChange}
          options={options}
          placeholder={stringValue(values, "placeholder", "Choose a country")}
          searchPlaceholder={stringValue(values, "searchPlaceholder", "Search countries...")}
        />
      );
    }
    case "combobox": {
      const options = parseJsonArray(
        values,
        "options",
        [
          { value: "design", label: "Design" },
          { value: "engineering", label: "Engineering" },
          { value: "research", label: "Research" },
          { value: "support", label: "Support", disabled: true },
        ],
        isAnimatedSelectOption,
      );
      return (
        <Combobox
          allowFreeText={booleanValue(values, "allowFreeText", false)}
          className={background === "light" ? "[&_label]:!text-slate-700" : ""}
          defaultValue={stringValue(values, "defaultValue", "Engineering")}
          disabled={booleanValue(values, "disabled", false)}
          label={stringValue(values, "label", "Search team")}
          onValueChange={onValueChange}
          options={options}
          placeholder={stringValue(values, "placeholder", "Search teams...")}
        />
      );
    }
    case "multi-select": {
      const options = parseJsonArray(
        values,
        "options",
        [
          { value: "design", label: "Design" },
          { value: "engineering", label: "Engineering" },
          { value: "research", label: "Research" },
          { value: "support", label: "Support", disabled: true },
          { value: "product", label: "Product" },
        ],
        isAnimatedSelectOption,
      );
      const defaultValue = parseJsonArray(values, "defaultValue", ["design", "engineering"], isNonEmptyString);
      return (
        <MultiSelect
          className={background === "light" ? "[&_label]:!text-slate-700" : ""}
          defaultValue={defaultValue}
          disabled={booleanValue(values, "disabled", false)}
          label={stringValue(values, "label", "Teams")}
          maxSelected={numberValue(values, "maxSelected", 3)}
          onValueChange={(selected) => onValueChange?.(JSON.stringify(selected))}
          options={options}
          placeholder={stringValue(values, "placeholder", "Choose teams...")}
        />
      );
    }
    case "otp-input": {
      const length = numberValue(values, "length", 6);
      const pattern = oneOf(stringValue(values, "pattern", "numeric"), ["numeric", "alphanumeric"] as const, "numeric");
      const defaultValue = stringValue(values, "defaultValue", "42");
      return (
        <OtpInput
          className={background === "light" ? "[&_legend]:!text-slate-700" : ""}
          defaultValue={defaultValue}
          disabled={booleanValue(values, "disabled", false)}
          key={`${length}:${pattern}:${defaultValue}`}
          label={stringValue(values, "label", "Verification code")}
          length={length}
          onComplete={onValueChange}
          pattern={pattern}
        />
      );
    }
    case "password-input":
      return (
        <PasswordInput
          className={background === "light" ? "[&_label]:!text-slate-700" : ""}
          defaultValue={stringValue(values, "defaultValue", "reigns-pass")}
          disabled={booleanValue(values, "disabled", false)}
          key={stringValue(values, "defaultValue", "reigns-pass")}
          label={stringValue(values, "label", "Password")}
          placeholder={stringValue(values, "placeholder", "Enter a password")}
          showStrength={booleanValue(values, "showStrength", true)}
          strength={numberValue(values, "strength", 72)}
          strengthLabel={stringValue(values, "strengthLabel", "Good")}
        />
      );
    case "animated-switch":
      return (
        <AnimatedSwitch
          key={String(booleanValue(values, "defaultChecked", false))}
          defaultChecked={booleanValue(values, "defaultChecked", false)}
          disabled={booleanValue(values, "disabled", false)}
          label={stringValue(values, "label", "Enable notifications")}
          onCheckedChange={() => onAction?.()}
          className={background === "light" ? "text-slate-900" : "text-white"}
        />
      );
    case "animated-slider":
      return (
        <AnimatedSlider
          accentColor={stringValue(values, "accentColor", "#60a5fa")}
          defaultValue={numberValue(values, "defaultValue", 64)}
          disabled={booleanValue(values, "disabled", false)}
          key={[numberValue(values, "defaultValue", 64), numberValue(values, "max", 100)].join(":")}
          label={stringValue(values, "label", "Intensity")}
          max={numberValue(values, "max", 100)}
          min={numberValue(values, "min", 0)}
          onValueChange={() => onAction?.()}
          showValue={booleanValue(values, "showValue", true)}
          step={numberValue(values, "step", 1)}
          className={background === "light" ? "text-slate-900" : "text-white"}
        />
      );
    case "animated-tabs":
      return (
        <AnimatedTabs
          ariaLabel="Preview content"
          defaultValue={stringValue(values, "defaultValue", "overview")}
          key={stringValue(values, "defaultValue", "overview")}
          onValueChange={onValueChange}
          variant={oneOf(stringValue(values, "variant", "pill"), ["pill", "underline"] as const, "pill")}
        />
      );
    case "animated-dock":
      return (
        <AnimatedDock
          items={getDockItems(item)}
          magnification={numberValue(values, "magnification", 1.4)}
          showLabels={booleanValue(values, "showLabels", true)}
        />
      );
    case "animated-toast":
      return <AnimatedToastPreview background={background} onAction={onAction} values={values} />;
    case "animated-tooltip":
      return (
        <AnimatedTooltip
          content={stringValue(values, "content", "A small hint, exactly when you need it.")}
          delay={numberValue(values, "delay", 300)}
          duration={numberValue(values, "duration", 140)}
          side={oneOf(stringValue(values, "side", "top"), ["top", "right", "bottom", "left"] as const, "top")}
          className={background === "light" ? "!border-black/15 !bg-black/[0.03] !text-[#171b15]" : ""}
        >
          {stringValue(values, "children", "Hover or focus me")}
        </AnimatedTooltip>
      );
    case "animated-popover":
      return (
        <AnimatedPopover
          align={oneOf(stringValue(values, "align", "start"), ["start", "center", "end"] as const, "start")}
          content={stringValue(values, "content", "A compact panel for secondary details and actions.")}
          side={oneOf(stringValue(values, "side", "bottom"), ["top", "right", "bottom", "left"] as const, "bottom")}
          trigger={stringValue(values, "trigger", "Open details")}
        />
      );
    case "command-palette":
      return <CommandPalettePreview background={background} item={item} onAction={onAction} values={values} />;
    case "command-menu":
      return <CommandMenuPreview background={background} item={item} onAction={onAction} values={values} />;
    case "copy-button":
      return (
        <CopyButton
          errorLabel={stringValue(values, "errorLabel", "Copy failed")}
          label={stringValue(values, "label", "Copy")}
          onCopy={() => onAction?.()}
          successDuration={numberValue(values, "successDuration", 1400)}
          successLabel={stringValue(values, "successLabel", "Copied")}
          text={stringValue(values, "text", "Install with npm install motion@14.14.0")}
          className={background === "light" ? "!border-black/15 !bg-black/[0.03] !text-slate-900 hover:!bg-black/[0.07]" : ""}
        />
      );
    case "progress-ring":
      return (
        <ProgressRing
          color={stringValue(values, "color", "#60a5fa")}
          indeterminate={booleanValue(values, "indeterminate", false)}
          label={stringValue(values, "label", "Progress")}
          showValue={booleanValue(values, "showValue", true)}
          size={numberValue(values, "size", 88)}
          speed={numberValue(values, "speed", 1.4)}
          strokeWidth={numberValue(values, "strokeWidth", 7)}
          trackColor={stringValue(values, "trackColor", "rgba(255,255,255,0.12)")}
          valueColor={background === "light" ? "#171b15" : "#ffffff"}
          value={numberValue(values, "value", 64)}
        />
      );
    case "skeleton-loader":
      return (
        <SkeletonLoader
          shape={oneOf(stringValue(values, "shape", "rectangle"), ["text", "circle", "rectangle", "custom"] as const, "rectangle")}
          speed={numberValue(values, "speed", 1.5)}
          className={background === "light" ? "bg-slate-400/55" : ""}
        />
      );
    case "gradient-text":
      return (
        <GradientText
          animated={booleanValue(values, "animated", true)}
          direction={oneOf(stringValue(values, "direction", "horizontal"), ["horizontal", "vertical", "diagonal"] as const, "horizontal")}
          fromColor={stringValue(values, "fromColor", "#60a5fa")}
          speed={numberValue(values, "speed", 4)}
          toColor={stringValue(values, "toColor", "#7de3ff")}
          className="text-3xl font-semibold tracking-tight"
        >
          {stringValue(values, "children", "Color in motion.")}
        </GradientText>
      );
    case "animated-modal":
      return (
        <AnimatedModal
          description={stringValue(values, "description", "A focused surface for a small, important decision.")}
          title={stringValue(values, "title", "A little more detail")}
          triggerLabel={stringValue(values, "triggerLabel", "Open dialog")}
          onOpenChange={(open) => {
            if (open) onAction?.();
          }}
        >
          {stringValue(values, "children", "Use this space for a concise message, a small form, or a focused confirmation.")}
        </AnimatedModal>
      );
    case "animated-breadcrumbs":
      return (
        <AnimatedBreadcrumbs
          ariaLabel={stringValue(values, "ariaLabel", "Breadcrumb")}
          items={getBreadcrumbItems(item)}
          separator={stringValue(values, "separator", "/")}
          tone={background === "light" ? "light" : "dark"}
        />
      );
    case "progress-loader":
      return (
        <ProgressLoader
          color={stringValue(values, "color", "#60a5fa")}
          label={stringValue(values, "label", "Progress")}
          showValue={booleanValue(values, "showValue", true)}
          value={numberValue(values, "value", 64)}
        />
      );
    case "animated-accordion":
      return (
        <AnimatedAccordion
          defaultOpen={booleanValue(values, "defaultOpen", false)}
          key={`${booleanValue(values, "defaultOpen", false)}:${stringValue(values, "mode", "single")}`}
          mode={oneOf(stringValue(values, "mode", "single"), ["single", "multiple"] as const, "single")}
          items={getAccordionItems(item)}
          onOpenChange={() => onAction?.()}
        />
      );
    case "animated-metric-card":
      return (
        <AnimatedMetricCard
          change={numberValue(values, "change", 12.8)}
          currency={stringValue(values, "currency", "USD")}
          decimals={numberValue(values, "decimals", 0)}
          description={stringValue(values, "description", "Compared with the previous period")}
          duration={numberValue(values, "duration", 1.1)}
          format={oneOf(stringValue(values, "format", "compact"), ["number", "currency", "percent", "compact"] as const, "compact")}
          title={stringValue(values, "title", "Monthly active users")}
          trend={oneOf(stringValue(values, "trend", "positive"), ["positive", "negative", "neutral"] as const, "positive")}
          value={numberValue(values, "value", 12840)}
          className={background === "light" ? "!border-black/10 !bg-white !text-slate-950" : ""}
        />
      );
    case "animated-bar-chart": {
      const fallback = getExampleArray(item, "data", [
        { label: "Mon", value: 34 },
        { label: "Tue", value: 58 },
        { label: "Wed", value: 42 },
        { label: "Thu", value: 76 },
        { label: "Fri", value: 61 },
        { label: "Sat", value: 89 },
        { label: "Sun", value: 68 },
      ], isAnimatedBarChartPoint);
      return (
        <AnimatedBarChart
          ariaLabel="Weekly activity"
          color={stringValue(values, "color", "#60a5fa")}
          cornerRadius={numberValue(values, "cornerRadius", 5)}
          data={parseJsonArray(values, "data", fallback, isAnimatedBarChartPoint)}
          duration={numberValue(values, "duration", 0.7)}
          gap={numberValue(values, "gap", 14)}
          maxValue={numberValue(values, "maxValue", 100)}
          orientation={oneOf(stringValue(values, "orientation", "vertical"), ["vertical", "horizontal"] as const, "vertical")}
          showGrid={booleanValue(values, "showGrid", true)}
          showValues={booleanValue(values, "showValues", false)}
          className={background === "light" ? "text-slate-900" : "text-slate-100"}
        />
      );
    }
    case "sparkline": {
      const fallback = getExampleArray(item, "data", [18, 24, 21, 33, 29, 42, 38, 51, 47, 62], isFiniteNumber);
      return (
        <div className="w-full max-w-sm rounded-xl border border-white/10 bg-slate-950 p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs text-slate-400">Weekly activity</span>
            <span className="text-sm font-semibold text-slate-100">+18.6%</span>
          </div>
          <Sparkline
            area={booleanValue(values, "area", true)}
            data={parseJsonArray(values, "data", fallback, isFiniteNumber)}
            duration={numberValue(values, "duration", 0.9)}
            negativeColor={stringValue(values, "negativeColor", "#ff8c8c")}
            positiveColor={stringValue(values, "positiveColor", "#86efac")}
            showEndpoint={booleanValue(values, "showEndpoint", true)}
            showMinMax={booleanValue(values, "showMinMax", false)}
            strokeWidth={numberValue(values, "strokeWidth", 2.5)}
            trend={oneOf(stringValue(values, "trend", "auto"), ["auto", "positive", "negative", "neutral"] as const, "auto")}
          />
        </div>
      );
    }
    case "circular-statistics": {
      const fallback = getExampleArray(item, "data", [
        { label: "Focus", value: 74, color: "#60a5fa" },
        { label: "Energy", value: 58, color: "#7de3ff" },
        { label: "Balance", value: 86, color: "#c29bff" },
      ], isCircularStatistic);
      return (
        <CircularStatistics
          ariaLabel={stringValue(values, "ariaLabel", "Weekly statistics")}
          centerLabel={stringValue(values, "centerLabel", "Weekly")}
          data={parseJsonArray(values, "data", fallback, isCircularStatistic)}
          duration={numberValue(values, "duration", 0.8)}
          maxValue={numberValue(values, "maxValue", 100)}
          showValues={booleanValue(values, "showValues", true)}
          size={numberValue(values, "size", 168)}
          startAngle={numberValue(values, "startAngle", -90)}
          strokeWidth={numberValue(values, "strokeWidth", 8)}
          trackColor={stringValue(values, "trackColor", "#334155")}
          className={background === "light" ? "text-slate-900" : ""}
        />
      );
    }
    case "animated-line-chart": {
      const fallback = getExampleArray(item, "data", [
        { label: "Jan", value: 24 },
        { label: "Feb", value: 38 },
        { label: "Mar", value: 31 },
        { label: "Apr", value: 57 },
        { label: "May", value: 49 },
        { label: "Jun", value: 72 },
        { label: "Jul", value: 66 },
      ], (value): value is AnimatedLineChartPoint => isAnimatedBarChartPoint(value));
      return (
        <AnimatedLineChart
          ariaLabel={stringValue(values, "ariaLabel", "Monthly activity")}
          color={stringValue(values, "color", "#60a5fa")}
          data={parseJsonArray(values, "data", fallback, (value): value is AnimatedLineChartPoint => isAnimatedBarChartPoint(value))}
          duration={numberValue(values, "duration", 0.9)}
          showArea={booleanValue(values, "showArea", true)}
          showGrid={booleanValue(values, "showGrid", true)}
          showPoints={booleanValue(values, "showPoints", true)}
          strokeWidth={numberValue(values, "strokeWidth", 3)}
          className={background === "light" ? "text-slate-900" : "text-slate-100"}
        />
      );
    }
    case "comparison-progress-bar": {
      const fallback = getExampleArray(item, "items", [
        { label: "Design", value: 82, color: "#60a5fa" },
        { label: "Engineering", value: 67, color: "#7de3ff" },
        { label: "Research", value: 91, color: "#c29bff" },
      ], isComparisonItem);
      return (
        <ComparisonProgressBar
          ariaLabel={stringValue(values, "ariaLabel", "Project completion")}
          duration={numberValue(values, "duration", 0.65)}
          items={parseJsonArray(values, "items", fallback, isComparisonItem)}
          maxValue={numberValue(values, "maxValue", 100)}
          showValues={booleanValue(values, "showValues", true)}
          className={background === "light" ? "text-slate-900" : ""}
        />
      );
    }
    case "animated-donut-chart": {
      const fallback = getExampleArray(item, "data", [
        { label: "Product", value: 42, color: "#60a5fa" },
        { label: "Services", value: 28, color: "#7de3ff" },
        { label: "Research", value: 18, color: "#c29bff" },
        { label: "Other", value: 12, color: "#ff9f87" },
      ], isDonutSegment);
      return (
        <AnimatedDonutChart
          ariaLabel="Revenue distribution"
          centerLabel={stringValue(values, "centerLabel", "Share")}
          data={parseJsonArray(values, "data", fallback, isDonutSegment)}
          duration={numberValue(values, "duration", 0.85)}
          showLegend={booleanValue(values, "showLegend", true)}
          size={numberValue(values, "size", 176)}
          startAngle={numberValue(values, "startAngle", -90)}
          thickness={numberValue(values, "thickness", 22)}
          className={background === "light" ? "text-slate-900" : ""}
        />
      );
    }
    case "animated-timeline": {
      const fallback = getExampleArray(item, "items", [
        { id: "design", title: "Design approved", description: "The visual direction is ready.", date: "May 12", status: "completed" },
        { id: "build", title: "Development", description: "Core interactions are in progress.", date: "May 18", status: "current" },
        { id: "launch", title: "Launch", description: "Ship the finished experience.", date: "May 26", status: "upcoming" },
      ], isTimelineItem);
      return (
        <div className="w-full overflow-x-auto rounded-2xl border border-white/10 bg-slate-950 p-6">
          <AnimatedTimeline
            ariaLabel="Product launch timeline"
            duration={numberValue(values, "duration", 0.45)}
            items={fallback}
            orientation={oneOf(stringValue(values, "orientation", "vertical"), ["vertical", "horizontal"] as const, "vertical")}
            stagger={numberValue(values, "stagger", 0.1)}
          />
        </div>
      );
    }
    case "image-comparison-slider": {
      return (
        <div className="w-full max-w-lg">
          <ImageComparisonSlider
            afterAlt="A bright, finished landscape illustration"
            afterLabel={getExampleString(item, "afterLabel", "After")}
            afterSrc={getExampleString(item, "afterSrc", "")}
            ariaLabel="Before and after image comparison"
            beforeAlt="A muted, unfinished landscape illustration"
            beforeLabel={getExampleString(item, "beforeLabel", "Before")}
            beforeSrc={getExampleString(item, "beforeSrc", "")}
            orientation={oneOf(stringValue(values, "orientation", "horizontal"), ["horizontal", "vertical"] as const, "horizontal")}
            defaultPosition={numberValue(values, "defaultPosition", 50)}
            key={[stringValue(values, "orientation", "horizontal"), numberValue(values, "defaultPosition", 50)].join(":")}
          />
        </div>
      );
    }
    case "infinite-marquee": {
      const direction = oneOf(
        stringValue(values, "direction", "left"),
        ["left", "right", "up", "down"] as const,
        "left",
      );
      return (
        <div className={`w-full rounded-2xl border border-white/10 bg-slate-950 p-5 ${direction === "up" || direction === "down" ? "h-56" : ""}`}>
          <InfiniteMarquee
            ariaLabel="Moving component highlights"
            className={direction === "up" || direction === "down" ? "h-full" : ""}
            direction={direction}
            duration={numberValue(values, "duration", 18)}
            gap={numberValue(values, "gap", 24)}
          >
            <span className="inline-flex min-h-12 items-center whitespace-nowrap rounded-full border border-[#60a5fa]/25 bg-[#60a5fa]/[0.07] px-5 text-sm font-medium text-[#bfdbfe]">
              {stringValue(values, "children", "Motion with room to breathe")}
            </span>
          </InfiniteMarquee>
        </div>
      );
    }
    case "floating-action-menu": {
      const actions = getExampleArray(item, "items", [
        { id: "compose", label: "Compose", icon: "✎" },
        { id: "share", label: "Share", icon: "↗" },
        { id: "save", label: "Save", icon: "☆" },
      ], isFloatingActionItem);
      return (
        <div className="relative min-h-64 w-full rounded-2xl border border-dashed border-white/15 bg-slate-950/60 p-5">
          <div className="max-w-xs text-sm text-slate-400">
            Open the floating action button to explore its keyboard-ready actions.
          </div>
          <FloatingActionMenu
            direction={oneOf(stringValue(values, "direction", "up"), ["up", "down", "left", "right"] as const, "up")}
            items={actions}
            onAction={() => onAction?.()}
            positioning="absolute"
            position={oneOf(
              stringValue(values, "position", "bottom-right"),
              ["top-left", "top-right", "bottom-left", "bottom-right"] as const,
              "bottom-right",
            )}
            showLabels={booleanValue(values, "showLabels", true)}
          />
        </div>
      );
    }
    case "resizable-panels": {
      return (
        <ResizablePanels
          key={[
            stringValue(values, "orientation", "horizontal"),
            numberValue(values, "defaultSize", 38),
            numberValue(values, "minSize", 20),
            booleanValue(values, "collapsible", false),
          ].join(":")}
          ariaLabel="Workspace panels"
          collapsible={booleanValue(values, "collapsible", false)}
          defaultSize={numberValue(values, "defaultSize", 38)}
          first={getExampleString(item, "first", "Project files")}
          minSize={numberValue(values, "minSize", 20)}
          orientation={oneOf(stringValue(values, "orientation", "horizontal"), ["horizontal", "vertical"] as const, "horizontal")}
          second={getExampleString(item, "second", "Select a file to inspect its details.")}
        />
      );
    }
    case "animated-list": {
      const fallback = getExampleArray(item, "items", [
        { id: "tokens", label: "Define design tokens" },
        { id: "components", label: "Build reusable components" },
        { id: "docs", label: "Publish the documentation" },
      ], isAnimatedListItem);
      return (
        <AnimatedList
          ariaLabel="Project tasks"
          direction={oneOf(stringValue(values, "direction", "vertical"), ["vertical", "horizontal"] as const, "vertical")}
          duration={numberValue(values, "duration", 0.32)}
          gap={numberValue(values, "gap", 12)}
          items={parseJsonArray(values, "items", fallback, isAnimatedListItem)}
          stagger={numberValue(values, "stagger", 0.06)}
        />
      );
    }
    case "animated-carousel": {
      const fallback = getExampleArray(item, "slides", [
        "Build a visual rhythm.",
        "Keep interactions purposeful.",
        "Make every detail accessible.",
      ], isNonEmptyString);
      const slides = parseJsonArray(values, "slides", fallback, isNonEmptyString);
      return (
        <AnimatedCarousel
          autoplay={booleanValue(values, "autoplay", false)}
          ariaLabel="Design principles"
          initialIndex={numberValue(values, "initialIndex", 0)}
          interval={numberValue(values, "interval", 4000)}
          key={`${JSON.stringify(slides)}:${numberValue(values, "initialIndex", 0)}`}
          loop={booleanValue(values, "loop", true)}
          showIndicators={booleanValue(values, "showIndicators", true)}
          slides={slides}
        />
      );
    }
    case "staggered-grid": {
      const fallback = getExampleArray(item, "items", [
        { id: "motion", label: "Motion" },
        { id: "type", label: "Typography" },
        { id: "color", label: "Color" },
        { id: "space", label: "Spacing" },
      ], isAnimatedListItem);
      return (
        <StaggeredGrid
          ariaLabel="Design system building blocks"
          duration={numberValue(values, "duration", 0.32)}
          gap={numberValue(values, "gap", 16)}
          items={parseJsonArray(values, "items", fallback, isAnimatedListItem)}
          minItemWidth={numberValue(values, "minItemWidth", 150)}
          stagger={numberValue(values, "stagger", 0.06)}
        />
      );
    }
    case "data-table": {
      const fallbackColumns: DataTableColumn<Record<string, unknown>>[] = [
        { key: "name", header: "Name" },
        { key: "role", header: "Role" },
        { key: "status", header: "Status" },
      ];
      const columns = getExampleArray(item, "columns", fallbackColumns, isDataTableColumn);
      const rows = getExampleArray(item, "rows", [
        { name: "Alex Morgan", role: "Designer", status: "Active" },
        { name: "Casey Chen", role: "Engineer", status: "Active" },
        { name: "Jordan Lee", role: "Product", status: "Away" },
        { name: "Taylor Reed", role: "Research", status: "Active" },
        { name: "Sam Rivera", role: "Engineer", status: "Away" },
        { name: "Morgan Park", role: "Designer", status: "Active" },
      ], isTableRow);
      const selectedRowIds = parseFormattedArray(values, "selectedRowIds", [], "strings", isNonEmptyString);
      return (
        <DataTable
          ariaLabel={getExampleString(item, "ariaLabel", "Team members")}
          className={background === "light" ? "[&_input]:!bg-white [&_input]:!text-slate-900 [&_th]:!text-slate-500 [&_td]:!text-slate-700 [&_tr]:!border-slate-200 [&_button]:!text-slate-700" : ""}
          columns={columns}
          loading={booleanValue(values, "loading", false)}
          onPageChange={(page) => onControlChange?.("page", page)}
          onSearchQueryChange={(query) => {
            onControlChange?.("searchQuery", query);
            onControlChange?.("page", 1);
          }}
          onSelectionChange={(ids) => onControlChange?.("selectedRowIds", JSON.stringify(ids))}
          page={numberValue(values, "page", 1)}
          pageSize={numberValue(values, "pageSize", 3)}
          rows={rows}
          searchable={booleanValue(values, "searchable", true)}
          searchQuery={stringValue(values, "searchQuery", "")}
          selectable={booleanValue(values, "selectable", true)}
          selectedRowIds={selectedRowIds}
        />
      );
    }
    case "virtualized-data-table": {
      const columns = getExampleArray(item, "columns", [
        { key: "name", header: "Name" },
        { key: "team", header: "Team" },
      ], isVirtualizedDataTableColumn);
      const rows = getExampleArray(item, "rows", [
        { id: "member-01", name: "Alex Morgan", team: "Design" },
        { id: "member-02", name: "Casey Chen", team: "Engineering" },
        { id: "member-03", name: "Jordan Lee", team: "Product" },
        { id: "member-04", name: "Taylor Reed", team: "Research" },
        { id: "member-05", name: "Sam Rivera", team: "Engineering" },
        { id: "member-06", name: "Morgan Park", team: "Design" },
        { id: "member-07", name: "Riley Kim", team: "Product" },
        { id: "member-08", name: "Jamie Patel", team: "Research" },
        { id: "member-09", name: "Avery Brooks", team: "Design" },
        { id: "member-10", name: "Drew Wilson", team: "Engineering" },
        { id: "member-11", name: "Skyler Gray", team: "Product" },
        { id: "member-12", name: "Quinn Davis", team: "Research" },
      ], isTableRow);
      return (
        <VirtualizedDataTable
          ariaLabel={getExampleString(item, "ariaLabel", "Team directory")}
          className={background === "light" ? "[&_input]:!bg-white [&_input]:!text-slate-900 [&_th]:!bg-slate-100 [&_th]:!text-slate-600 [&_td]:!text-slate-700 [&_tr]:!border-slate-200 [&_button]:!text-slate-700" : ""}
          height={numberValue(values, "height", 252)}
          onSearchQueryChange={(query) => onControlChange?.("searchQuery", query)}
          pageSize={numberValue(values, "pageSize", rows.length)}
          rowHeight={numberValue(values, "rowHeight", 42)}
          rows={rows}
          searchQuery={stringValue(values, "searchQuery", "")}
          columns={columns}
        />
      );
    }
    case "editable-data-grid": {
      const columns = getExampleArray(item, "columns", [
        { key: "name", header: "Name", editor: { type: "text" as const } },
        { key: "role", header: "Role", editor: { type: "select" as const, options: [
          { value: "Design", label: "Design" },
          { value: "Engineering", label: "Engineering" },
          { value: "Product", label: "Product" },
        ] } },
      ], isEditableDataGridColumn);
      const fallbackRows = getExampleArray(item, "rows", [
        { id: "alex", name: "Alex Morgan", role: "Design" },
        { id: "casey", name: "Casey Chen", role: "Engineering" },
        { id: "jordan", name: "Jordan Lee", role: "Product" },
      ], isTableRow);
      const rows = parseFormattedArray(values, "rows", fallbackRows, "grid-rows", isTableRow);
      const selectedRowIds = parseFormattedArray(values, "selectedRowIds", [], "strings", isNonEmptyString);
      return (
        <EditableDataGrid
          ariaLabel={getExampleString(item, "ariaLabel", "Editable team directory")}
          className={background === "light" ? "[&_th]:!bg-slate-100 [&_th]:!text-slate-600 [&_td]:!text-slate-700 [&_tr]:!border-slate-200 [&_button]:!text-slate-700" : ""}
          columns={columns}
          rows={rows}
          onRowsChange={(next) => onControlChange?.("rows", JSON.stringify(next))}
          onSelectedRowIdsChange={(ids) => onControlChange?.("selectedRowIds", JSON.stringify(ids))}
          selectedRowIds={selectedRowIds}
        />
      );
    }
    case "column-visibility-menu": {
      const columns = getExampleArray(item, "columns", [
        { id: "name", label: "Name" },
        { id: "role", label: "Role" },
        { id: "status", label: "Status" },
      ], isColumnVisibilityOption);
      const visibleColumns = parseFormattedArray(
        values,
        "visibleColumns",
        columns.map((column) => column.id),
        "strings",
        isNonEmptyString,
      );
      return (
        <ColumnVisibilityMenu
          ariaLabel={getExampleString(item, "ariaLabel", "Team table columns")}
          columns={columns}
          visibleColumns={visibleColumns}
          onVisibleColumnsChange={(next) => onControlChange?.("visibleColumns", JSON.stringify(next))}
        />
      );
    }
    case "advanced-filter-builder": {
      const fallbackFields: FilterField[] = [
        { id: "name", label: "Name", type: "text" },
        { id: "team", label: "Team", type: "select", options: [
          { value: "design", label: "Design" },
          { value: "engineering", label: "Engineering" },
          { value: "product", label: "Product" },
        ] },
        { id: "active", label: "Active projects", type: "number" },
      ];
      const fields = getExampleArray(item, "fields", fallbackFields, isFilterField);
      const fallbackConditions: FilterCondition[] = [];
      const conditions = parseFormattedArray(values, "conditions", fallbackConditions, "filter-conditions", isFilterCondition);
      return (
        <AdvancedFilterBuilder
          ariaLabel={getExampleString(item, "ariaLabel", "Project filters")}
          className={background === "light" ? "[&_section]:!border-slate-200 [&_section]:!bg-slate-50 [&_p]:!text-slate-700 [&_select]:!border-slate-300 [&_select]:!bg-white [&_select]:!text-slate-800 [&_input]:!border-slate-300 [&_input]:!bg-white [&_input]:!text-slate-800 [&_button]:!text-slate-700" : ""}
          conjunction={oneOf(stringValue(values, "conjunction", "and"), ["and", "or"] as const, "and")}
          conditions={conditions}
          fields={fields}
          onConditionsChange={(next) => onControlChange?.("conditions", JSON.stringify(next))}
          onConjunctionChange={(next) => onControlChange?.("conjunction", next)}
          onApply={() => onAction?.()}
        />
      );
    }
    case "data-table-toolbar":
      return (
        <DataTableToolbar
          ariaLabel="Team table toolbar"
          actions={[
            { id: "archive", label: "Archive", onSelect: () => onAction?.() },
            { id: "export", label: "Export", onSelect: () => onAction?.() },
          ]}
          className={background === "light" ? "[&_input]:!border-slate-300 [&_input]:!bg-white [&_input]:!text-slate-900 [&_span]:!text-slate-700 [&_button]:!text-slate-700" : ""}
          onClearSelection={() => onControlChange?.("selectedCount", 0)}
          onQueryChange={(query) => onControlChange?.("query", query)}
          placeholder="Search team members..."
          query={stringValue(values, "query", "")}
          selectedCount={numberValue(values, "selectedCount", 2)}
        />
      );
    case "row-expansion-panel":
      return (
        <RowExpansionPanel
          className={background === "light" ? "[&_button]:!text-slate-800 [&_div]:!border-slate-200 [&_div>div]:!text-slate-600" : ""}
          expanded={booleanValue(values, "expanded", false)}
          onExpandedChange={(expanded) => onControlChange?.("expanded", expanded)}
          title={stringValue(values, "title", "Details")}
          expandLabel={stringValue(values, "expandLabel", "Show details")}
          collapseLabel={stringValue(values, "collapseLabel", "Hide details")}
        >
          {stringValue(values, "children", "Additional information for this row appears here.")}
        </RowExpansionPanel>
      );
    case "column-resizing": {
      const columns = getExampleArray(item, "columns", [
        { key: "name", header: "Name", minWidth: 120, maxWidth: 360 },
        { key: "team", header: "Team", minWidth: 100, maxWidth: 280 },
        { key: "location", header: "Location", minWidth: 110, maxWidth: 300 },
      ], isColumnResizingColumn);
      const rows = getExampleArray(item, "rows", [
        { id: "alex", name: "Alex Morgan", team: "Design", location: "Toronto" },
        { id: "casey", name: "Casey Chen", team: "Engineering", location: "Vancouver" },
        { id: "jordan", name: "Jordan Lee", team: "Product", location: "New York" },
      ], isTableRow);
      const widths = parseFormattedArray(values, "columnWidths", columns.map((column) => column.width ?? 180), "numbers", isFiniteNumber);
      return (
        <ColumnResizing
          ariaLabel="Resizable team directory"
          className={background === "light" ? "[&_thead]:!bg-slate-100 [&_th]:!border-slate-200 [&_th]:!text-slate-600 [&_td]:!border-slate-200 [&_td]:!text-slate-700 [&_tr]:!border-slate-200" : ""}
          columnWidths={widths}
          columns={columns}
          onColumnWidthsChange={(next) => onControlChange?.("columnWidths", JSON.stringify(next))}
          rows={rows}
        />
      );
    }
    case "animated-heatmap": {
      const columns = getExampleArray(item, "columns", ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], isNonEmptyString);
      const fallbackRows: HeatmapRow[] = [
        { label: "Week 1", values: [2, 4, 1, 5, 3, 0, 1] },
        { label: "Week 2", values: [5, 2, 4, 3, 6, 1, 0] },
        { label: "Week 3", values: [1, 3, 6, 2, 4, 0, 2] },
        { label: "Week 4", values: [4, 5, 2, 6, 3, 1, 0] },
      ];
      const rows = parseFormattedArray(values, "rows", fallbackRows, "heatmap-rows", isHeatmapRow);
      return (
        <AnimatedHeatmap
          ariaLabel="Weekly activity heatmap"
          className={background === "light" ? "[&_th]:!text-slate-600" : ""}
          columns={columns}
          duration={numberValue(values, "duration", 0.3)}
          fromColor={stringValue(values, "fromColor", "#172033")}
          rows={rows}
          showValues={booleanValue(values, "showValues", true)}
          toColor={stringValue(values, "toColor", "#60a5fa")}
        />
      );
    }
    case "file-upload-dropzone":
      return (
        <FileUploadDropzone
          accept={stringValue(values, "accept", ".png,.jpg,.pdf")}
          className={background === "light" ? "[&_p]:!text-slate-700 [&>div]:!border-slate-300 [&>div]:!bg-slate-50 [&_li]:!border-slate-200 [&_li]:!bg-white [&_li_span]:!text-slate-700 [&_button]:!text-blue-700" : ""}
          maxSize={numberValue(values, "maxSize", 5 * 1024 * 1024)}
          multiple={booleanValue(values, "multiple", true)}
          onFilesChange={() => onAction?.()}
          uploadProgress={numberValue(values, "uploadProgress", 42)}
          uploading={booleanValue(values, "uploading", true)}
        />
      );
    case "drag-and-drop-list": {
      const fallback = getExampleArray(item, "items", [
        { id: "tokens", label: "Define design tokens" },
        { id: "components", label: "Build reusable components" },
        { id: "docs", label: "Publish the documentation" },
      ], isAnimatedListItem);
      const items = parseFormattedArray(values, "items", fallback, "list-items", isAnimatedListItem);
      return (
        <DragAndDropList
          ariaLabel="Project tasks"
          className={background === "light" ? "[&_li]:!border-slate-200 [&_li]:!bg-white [&_li_span]:!text-slate-700 [&_button]:!text-slate-500" : ""}
          items={items}
          onItemsChange={(next) => onControlChange?.("items", JSON.stringify(next))}
        />
      );
    }
    case "kanban-board": {
      const fallback: KanbanColumn[] = [
        { id: "todo", title: "To do", cards: [{ id: "brief", title: "Write project brief", description: "Align on scope and goals." }, { id: "research", title: "Review references" }] },
        { id: "doing", title: "In progress", cards: [{ id: "prototype", title: "Build first prototype" }] },
        { id: "done", title: "Done", cards: [{ id: "kickoff", title: "Kickoff meeting" }] },
      ];
      const columns = parseFormattedArray(values, "columns", fallback, "kanban-columns", isKanbanColumn);
      return (
        <KanbanBoard
          ariaLabel="Project workflow"
          className={background === "light" ? "[&_section]:!border-slate-200 [&_section]:!bg-slate-100 [&_li]:!border-slate-200 [&_li]:!bg-white [&_h3]:!text-slate-800 [&_span]:!text-slate-600 [&_p]:!text-slate-500 [&_button]:!text-slate-600" : ""}
          columns={columns}
          onAddCard={(columnId) => {
            const id = `preview-card-${++previewCardId.current}`;
            onControlChange?.("columns", JSON.stringify(columns.map((column) =>
              column.id === columnId
                ? { ...column, cards: [...column.cards, { id, title: "New task" }] }
                : column,
            )));
          }}
          onCardRemove={(cardId, columnId) => {
            onControlChange?.("columns", JSON.stringify(columns.map((column) =>
              column.id === columnId
                ? { ...column, cards: column.cards.filter((card) => card.id !== cardId) }
                : column,
            )));
          }}
          onColumnsChange={(next) => onControlChange?.("columns", JSON.stringify(next))}
        />
      );
    }
    case "tree-view": {
      const fallback: TreeViewItem[] = [
        { id: "src", label: "src", children: [
          { id: "app", label: "app", children: [{ id: "page", label: "page.tsx" }, { id: "styles", label: "globals.css" }] },
          { id: "components", label: "components", children: [{ id: "button", label: "button.tsx" }, { id: "card", label: "card.tsx" }] },
        ] },
        { id: "package", label: "package.json" },
      ];
      const items = parseFormattedArray(values, "items", fallback, "tree-items", isTreeViewItem);
      const expandedIds = parseFormattedArray(values, "expandedIds", ["src", "components"], "strings", isNonEmptyString);
      const selectedIds = parseFormattedArray(values, "selectedIds", [], "strings", isNonEmptyString);
      return (
        <TreeView
          ariaLabel="Project files"
          className={background === "light" ? "[&_li>div]:!text-slate-700 [&_li>div:hover]:!bg-slate-100" : ""}
          expandedIds={expandedIds}
          items={items}
          onExpandedChange={(ids) => onControlChange?.("expandedIds", JSON.stringify(ids))}
          onSelectionChange={(ids) => onControlChange?.("selectedIds", JSON.stringify(ids))}
          selectedIds={selectedIds}
          selectionMode={oneOf(stringValue(values, "selectionMode", "single"), ["single", "multiple"] as const, "single")}
        />
      );
    }
    case "date-picker": {
      const selectedValue = stringValue(values, "value", "2026-03-15");
      return (
        <DatePicker
          ariaLabel="Project deadline"
          className={background === "light" ? "!bg-white !text-slate-900 [&_h2]:!text-slate-900 [&_button]:!text-slate-600 [&_p]:!text-slate-600" : ""}
          key={selectedValue}
          locale={oneOf(stringValue(values, "locale", "en-US"), ["en-US", "en-GB", "fr-FR"] as const, "en-US")}
          onValueChange={(next) => onControlChange?.("value", next)}
          value={selectedValue || null}
        />
      );
    }
    case "animated-stepper": {
      const steps = getExampleArray(item, "steps", [
        { id: "details", title: "Details", description: "Add the project basics." },
        { id: "team", title: "Team", description: "Choose who will work on it." },
        { id: "review", title: "Review", description: "Confirm your selections." },
        { id: "launch", title: "Launch", description: "Create the workspace." },
      ], (value): value is AnimatedStep => {
        if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
        const step = value as Record<string, unknown>;
        return typeof step.id === "string" && typeof step.title === "string";
      });
      return (
        <AnimatedStepper
          allowStepClick={booleanValue(values, "allowStepClick", true)}
          className={background === "light" ? "[&_h3]:!text-slate-900 [&_p]:!text-slate-600 [&_button]:!text-slate-700" : ""}
          currentStep={numberValue(values, "currentStep", 1)}
          onStepChange={(step) => onControlChange?.("currentStep", step)}
          orientation={oneOf(stringValue(values, "orientation", "horizontal"), ["horizontal", "vertical"] as const, "horizontal")}
          steps={steps}
        />
      );
    }
    case "pagination": {
      const totalPages = getExampleNumber(item, "totalPages", 8);
      return (
        <Pagination
          ariaLabel="Component examples"
          className={background === "light" ? "[&_button]:!text-slate-600" : ""}
          onPageChange={(page) => onControlChange?.("page", page)}
          page={numberValue(values, "page", 3)}
          showFirstLast={booleanValue(values, "showFirstLast", true)}
          siblingCount={numberValue(values, "siblingCount", 1)}
          totalPages={totalPages}
        />
      );
    }
  }
}
