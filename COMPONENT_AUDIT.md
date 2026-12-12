# Component usability audit

Reviewed all 169 registry entries against their implementation, public props, event handling, composition, and overlap with other entries. This is a source/API review plus targeted behavior tests, not a claim of exhaustive browser certification.

**Result: 71 retained; 98 removed.**

## Criteria

Keep components that accept application data/content and implement a distinct interaction, visual effect, or meaningful reusable state/geometry. Similar names or shared styles alone are not duplicates. Remove fixed demo data that consumers cannot replace, misleading implementations, trivial native-element wrappers, and redundant variants. A callback is valid application integration, but does not make an otherwise fixed demo reusable.

## Consolidation and migration

| Removed entry | Replacement |
| --- | --- |
| `blur-text` | `TextReveal` with direction, duration, stagger, and trigger props |
| `floating-label-input` | `AnimatedInput labelMode="floating"` |
| `searchable-select` | `AnimatedSelect searchable` |
| `row-expansion-panel` | Single-item `AnimatedAccordion`; use `openItems` and `onOpenChange` for controlled state |

Removed duplicate documentation routes redirect to the canonical component. Other removed demo routes return 404 and are absent from search, sitemap, source exports, and the registry. Old installed source is not deleted from consuming applications. The CLI default and README configuration examples now pin the curated 71-component snapshot. Existing applications with an older registry URL in `reigns.json` must update that URL to use the curated catalog.

## Decisions for every component

| Component | Decision | Implementation evidence / reason |
| --- | --- | --- |
| `animated-button` | Keep | Spring hover/press action with native button props, disabled behavior, and motion preferences. |
| `text-reveal` | Keep | Canonical word-by-word directional blur reveal, with timing, alignment, and trigger configuration. |
| `glow-border-card` | Keep | Composable hover glow surface; distinct edge treatment from the pointer-tracked Spotlight Card. |
| `magnetic-button` | Keep | Actual pointer-position spring attraction; distinct from visual hover or ripple feedback. |
| `ripple-button` | Keep | Creates bounded pointer-origin ripples and keyboard-centered ripples, forwarding native actions. |
| `typewriter-text` | Keep | Real type/delete/pause sequence with timer cleanup and configurable phrases. |
| `animated-counter` | Keep | Interpolates application values with numeric formatting and reduced-motion support. |
| `spotlight-card` | Keep | Tracks pointer coordinates for a radial light effect over arbitrary content. |
| `tilt-card` | Keep | Computes perspective rotation from pointer position; distinct from spotlight/glow effects. |
| `aurora-background` | Keep | Configurable animated color layers around consumer content. |
| `animated-tabs` | Keep | Controlled/uncontrolled tab selection with keyboard navigation and panel relationships. |
| `progress-loader` | Keep | A real determinate linear progress indicator from application values. |
| `animated-accordion` | Keep | Canonical single/multiple disclosure with item content, disabled items, and now controlled open state. |
| `shimmer-button` | Keep | Keyboard-focus and hover light sweep; distinct feedback from the magnetic and ripple buttons. |
| `blur-text` | Remove | Repeats the same word-by-word blur, opacity, and directional reveal; Text Reveal also supports delay and alignment. |
| `animated-dock` | Keep | Navigation anchors with interactive magnification and keyboard movement. |
| `animated-toast` | Keep | Dismissible timed notification with cleanup and alert/status variants. |
| `animated-tooltip` | Keep | Actual delayed hover/focus positioning and viewport collision handling. |
| `animated-popover` | Keep | Anchored non-modal content with outside-dismiss, Escape, and focus restoration. |
| `command-palette` | Keep | Portal modal command search with global shortcut, disabled options, focus trapping, and selection callbacks. |
| `animated-checkbox` | Keep | Native form checkbox plus visible check animation, controlled state, labels, and forwarded constraints. |
| `animated-switch` | Keep | Native checkbox form integration with switch semantics and a distinct thumb interaction. |
| `animated-slider` | Keep | Native range input with configurable bounds/step, controlled state, and live track feedback. |
| `command-menu` | Keep | Scoped anchored grouped command popup; distinct placement and menu use case from the modal palette. |
| `copy-button` | Keep | Clipboard success/failure handling, cleanup, and consumer callbacks rather than an inert copy icon. |
| `progress-ring` | Keep | Circular determinate and indeterminate progress with configurable geometry; distinct from a linear bar. |
| `skeleton-loader` | Keep | Configurable text/media loading geometry and reduced-motion-aware animation. |
| `gradient-text` | Keep | Composable text with configurable color direction and optional animation. |
| `animated-modal` | Keep | Controlled/uncontrolled portal dialog with focus management, Escape, and scroll lock. |
| `animated-breadcrumbs` | Keep | Semantic current-page navigation with configurable items and separator. |
| `animated-metric-card` | Keep | Formats actual application metrics, trend, currency, and animated values. |
| `animated-bar-chart` | Keep | Computes SVG bars for positive/negative data with horizontal/vertical axes. |
| `sparkline` | Keep | Compact trend-line geometry with optional area, endpoints, and extrema; distinct from an axis chart. |
| `circular-statistics` | Keep | Multiple independent progress rings for comparing metrics; not a part-to-whole donut. |
| `animated-line-chart` | Keep | Axis-based line/area geometry for application data and optional grid/points. |
| `comparison-progress-bar` | Keep | Configurable labeled comparison tracks with normalized application values. |
| `animated-donut-chart` | Keep | Part-to-whole segment geometry, legend, and totals from application values. |
| `animated-timeline` | Keep | Structured milestones with status, dates, icons, and responsive orientations. |
| `image-comparison-slider` | Keep | Actual clipped before/after media controlled by a native range input. |
| `infinite-marquee` | Keep | Measured seamless looping with hover/focus pause and motion preferences. |
| `floating-action-menu` | Keep | Actual contextual action opening, disabled items, keyboard focus, and callbacks. |
| `resizable-panels` | Keep | Pointer and keyboard panel resizing with constraints and optional collapse. |
| `animated-list` | Keep | Keyed insertion/removal/reorder animation for a linear content collection. |
| `animated-carousel` | Keep | Actual slide navigation, autoplay pause, indicators, and swipe handling. |
| `staggered-grid` | Keep | Responsive auto-fit grid plus keyed layout animation; distinct from a linear animated list. |
| `animated-input` | Keep | Canonical native input with floating/static labels, adornments, constraints, and validation feedback. |
| `floating-label-input` | Remove | Only forwards props to AnimatedInput with labelMode="floating". |
| `animated-select` | Keep | Canonical fixed-option selection with optional search, disabled choices, form integration, and keyboard navigation. |
| `searchable-select` | Remove | Only forwards props to AnimatedSelect with searchable enabled. |
| `combobox` | Keep | Editable option filtering with optional free text; distinct from fixed-option select. |
| `multi-select` | Keep | Searchable multi-value option selection with removable chips and keyboard handling. |
| `otp-input` | Keep | Paste distribution, per-character rules, focus movement, completion callback, and hidden form value. |
| `password-input` | Keep | Visibility/caret handling and caller-owned strength display on top of the canonical input. |
| `data-table` | Keep | Application-row sorting, filtering, pagination, and selection; not a static table mockup. |
| `file-upload-dropzone` | Keep | Real File objects, drop/picker input, type/size validation, controlled selection, and progress display. |
| `drag-and-drop-list` | Keep | Real keyed reordering with pointer drag and explicit keyboard/touch move controls. |
| `kanban-board` | Keep | Real card reorder/cross-column movement with add/remove callbacks and accessible move controls. |
| `tree-view` | Keep | Recursive expansion, selection, roving focus, and tree keyboard navigation. |
| `date-picker` | Keep | Actual calendar/date bounds, disabled dates, localized date labels, and keyboard date movement. |
| `animated-stepper` | Keep | Configurable workflow steps with navigation, validation gates, and completion callback. |
| `pagination` | Keep | Computed page windows and ellipses, controlled state, bounded navigation, and unique animation identity. |
| `virtualized-data-table` | Keep | Actual visible-row window and spacers for large datasets; distinct performance behavior from Data Table. |
| `editable-data-grid` | Keep | Actual cell edit/save/cancel, typed editors, required/range validation, and row callbacks. |
| `column-visibility-menu` | Keep | Searchable application-column selection and visibility callbacks; distinct table-configuration interaction. |
| `advanced-filter-builder` | Keep | Structured typed filter condition editing with conjunction, reset, and apply callbacks; query execution belongs to the application. |
| `data-table-toolbar` | Keep | Composable selection-count and bulk-action callbacks supporting the table workflow. |
| `row-expansion-panel` | Remove | Repeats the single-section accordion and animated grid-row disclosure. Controlled openItems is now available on the canonical accordion. |
| `column-resizing` | Keep | Real pointer/keyboard column-width changes with per-column constraints. |
| `animated-heatmap` | Keep | Computes cell colors from application values with labels and semantic table structure. |
| `number-stepper` | Remove | Hard-coded 0–99 bounds; no configurable min/max/step or native form value. Adds no distinct interaction beyond a numeric input. |
| `star-rating` | Remove | Fixed five-star demo with no controlled value, disabled/read-only state, configurable scale, or useful native submitted values. |
| `segmented-radio` | Remove | Hard-coded billing intervals; cannot supply options. A named demo rather than a reusable radio group. |
| `toggle-toolbar` | Remove | Only toggles the hard-coded words Bold/Italic/Underline; cannot compose actions or connect editor selection state. |
| `range-selector` | Remove | Fixed 0–100 limits and fixed upper default of 80; no controlled pair or both-default configuration. |
| `color-swatch-picker` | Remove | Three named radio choices with no actual colored swatches or configurable palette. |
| `color-field` | Remove | A native color input plus an output; claimed editable hex value is not an editable text field. |
| `tag-editor` | Keep | Actual free-form token entry, deduplication, removal, and value callback; distinct from fixed-option MultiSelect. |
| `character-counter` | Remove | Fixed 160-character textarea; no configurable limit, native props, or behavior beyond a simple length calculation. |
| `search-input` | Remove | Echoes a query as "Searching for" without providing search behavior; AnimatedInput already supports search. |
| `input-group` | Remove | Hard-coded HTTPS prefix/domain field; does not expose input props or value callbacks. |
| `time-field` | Remove | Thin wrapper around native input[type=time] with no min/max/step/name passthrough. |
| `date-range-field` | Remove | Only reports changes to the start date; end-date changes never reach consumers. |
| `file-size-meter` | Remove | Interactive demo of fixed 100 GB capacity, rather than a meter of application data; progress components cover real values. |
| `password-checklist` | Remove | Hard-coded password rules and a second password field; cannot accept application validation policy. |
| `checklist` | Remove | Hard-coded Plan/Build/Review choices; cannot accept project tasks. |
| `consent-field` | Remove | A required native checkbox with no name/value/checked or disabled props; use AnimatedCheckbox with required. |
| `feedback-scale` | Remove | Fixed radio labels; repeats the same generic radio-group demo as Segmented Radio and Satisfaction Survey. |
| `inline-edit` | Keep | Distinct draft/save/cancel editing workflow with application value callbacks. |
| `unit-input` | Remove | Reports unit changes but never reports the amount; fixed px/rem/% choices. |
| `dismissible-banner` | Remove | Only hides its own title and displays a restore button; no application content or controlled dismiss behavior. |
| `empty-state` | Remove | Static diamond, heading, paragraph, and fixed Create item label; little behavior or styling value over application markup. |
| `error-state` | Remove | Static alert and fixed retry button; supplies no distinct workflow or useful reusable state model. |
| `success-state` | Remove | Same heading/paragraph/action template as Empty State and Error State with different text. |
| `loading-dots` | Remove | Three CSS bounce spans inside an unrelated card shell; no configurable size/color or distinct reusable behavior. |
| `loading-spinner` | Remove | Single CSS spinner inside a card shell; the existing Progress Ring already supports indeterminate progress. |
| `status-badge` | Remove | Fixed green dot and border, with only a title prop; no configurable status semantics. |
| `notification-badge` | Remove | Always announces 3 unread notifications; the actual unread count cannot be supplied. |
| `keyboard-shortcut` | Remove | Always renders Ctrl+K regardless of the requested shortcut; no behavior or key configuration. |
| `callout` | Remove | A static aside with a border; title/description markup alone does not justify a separate client component. |
| `avatar` | Remove | Only derives initials from title; no image, fallback lifecycle, sizing, or useful avatar API. |
| `avatar-group` | Remove | Fixed initials-only overlap layout; no overflow handling or image data; duplicates the limited Avatar presentation. |
| `profile-card` | Remove | Always renders AM initials even when the profile title changes. |
| `pricing-card` | Remove | Price is always $19/month and features are fixed; cannot represent an application plan. |
| `feature-card` | Remove | A fixed decorative glyph plus heading and paragraph; existing content cards accept arbitrary real content. |
| `testimonial-card` | Remove | Attribution always appends Product designer; static quote markup with no unique interaction. |
| `description-list` | Remove | Only maps string tuples to a dl; no behavior beyond semantic native markup. |
| `activity-feed` | Remove | A thin static event list; Animated Timeline already models event status, dates, and content. |
| `leaderboard` | Remove | Displays array order as ranking and appends fixed pts units; no sorting or meaningful ranking behavior. |
| `stat-comparison` | Remove | Hard-coded current value, previous value, and percentage; does not calculate from application data. |
| `bullet-meter` | Remove | Hard-coded revenue, capacity, and target; target is plain text rather than an implemented bullet-chart marker. |
| `vertical-bar-list` | Remove | Misnamed horizontal bars; duplicates Comparison Progress Bar and does not clamp invalid percentages. |
| `step-navigation` | Remove | Fixed Discover/Configure/Finish radios; Animated Stepper already supports real steps and validation. |
| `link-list` | Remove | A plain ul of anchors with no navigation behavior; standard application markup is clearer. |
| `scroll-area` | Remove | Cannot accept children; renders 15 fixed placeholder rows. |
| `aspect-ratio` | Remove | Fixed gradient placeholder and diamond; cannot accept media or a configurable ratio. |
| `separator` | Remove | A native hr between two fixed paragraphs; no useful component abstraction. |
| `expandable-text` | Remove | Native details with a paragraph; duplicates the canonical accordion. |
| `faq-list` | Remove | Maps tuples to native details; the canonical accordion already supports multiple questions and single/multiple-open modes. |
| `notification-preferences` | Remove | Fixed Email/Push/Weekly digest checkboxes; cannot supply an application preference model. |
| `currency-input` | Remove | Formats a number but resets an empty edit to zero; no controlled value or native form props. The API is too limited for real monetary entry. |
| `percentage-input` | Remove | Native numeric input with fixed bounds and an echo; no distinct UI over AnimatedInput type=number. |
| `phone-field` | Remove | Native input[type=tel] wrapper without formatting or country handling; AnimatedInput already supports tel and autocomplete. |
| `url-field` | Remove | Native URL input with simplistic validity text; no distinct workflow beyond native constraints and AnimatedInput errors. |
| `email-list-input` | Remove | Repeats Tag Editor with a fixed email regex; lacks native form integration and application-owned validation policy. |
| `json-editor` | Keep | Actual JSON validation and formatting, with source editing and change callbacks. |
| `code-editor` | Remove | A textarea with a line-number pre; scrolling/wrapping are not synchronized, and it implements no editor behavior. |
| `text-diff` | Remove | Compares lines at matching array positions, so one insertion falsely marks every following line as replaced; not an actual diff algorithm. |
| `word-counter` | Remove | A textarea with text.length and whitespace counts; hard-coded reading speed, no distinct component workflow. |
| `auto-grow-textarea` | Keep | Measures scrollHeight and resizes as text changes; real behavior beyond a styled textarea. |
| `secret-field` | Remove | Read-only password visibility duplicates PasswordInput; native readOnly already covers this use case. |
| `recovery-code-list` | Remove | Plain selectable strings with a fixed safety sentence; does not generate, manage, or regenerate codes. |
| `text-transformer` | Remove | A small text conversion utility with three fixed buttons; not a reusable product UI pattern. |
| `slug-field` | Remove | ASCII-only conversion can erase non-Latin titles; no configurable slug policy or native form behavior. |
| `month-field` | Remove | A bare native input[type=month] wrapper without constraint or form props. |
| `week-field` | Remove | A bare native input[type=week] wrapper without constraint or form props. |
| `weekday-picker` | Remove | Fixed English weekday checkboxes; cannot configure locale, order, or controlled selections. |
| `duration-input` | Remove | Immediate numeric coercion prevents empty intermediate input; lacks controlled value and form integration. |
| `timezone-select` | Remove | Plain select of supplied strings, with no locale-aware zone labels or search; AnimatedSelect accepts the same data. |
| `stopwatch` | Remove | A self-contained timer demo with no elapsed/running callbacks or external control; cannot integrate into an application workflow. |
| `transfer-list` | Remove | Only renders two lists of toggle buttons; missing controlled selection, disabled items, and stale-option reconciliation; MultiSelect covers selection. |
| `seat-picker` | Remove | Always renders 20 seats in five columns; cannot accept real seat IDs, rows, prices, or a controlled booking state. |
| `token-budget` | Remove | Native meter plus numbers; no behavior beyond existing progress components, and hides over-capacity usage by clamping the displayed count. |
| `bento-grid` | Remove | Applies col-span-2 to the first string; no meaningful responsive or composable content API beyond CSS grid. |
| `split-layout` | Remove | Two string-only panels in flex-wrap; Resizable Panels already provides composable content and actual layout interaction. |
| `masonry-grid` | Remove | CSS columns of strings; no card composition or measurement behavior beyond the native CSS utility. |
| `sticky-note` | Remove | An uncontrolled textarea on a yellow background; no note data model or behavior beyond a decorative wrapper. |
| `ruled-paper` | Remove | The same textarea wrapper as Sticky Note with a repeating gradient. |
| `browser-frame` | Remove | A decorative title strip around children; minimal mockup chrome with no reusable interaction. |
| `terminal-window` | Remove | A pre rendering joined strings, not an interactive terminal or meaningful transcript component. |
| `chat-bubble` | Remove | A paragraph with sender and timestamp; no message states, direction, accessibility model, or composable message content. |
| `chat-thread` | Remove | A list of plain sender/text cards; no new-message handling, grouping, focus, or scroll behavior. |
| `message-composer` | Remove | Textarea and send button that clears immediately; no pending, error, disabled, or failed-send recovery workflow. |
| `attachment-list` | Remove | Removes local initialFiles only; cannot reconcile an application-owned file collection or show upload/download state. |
| `audio-player` | Remove | Only wraps the browser audio element, and its preview has no playable source; no custom player implementation. |
| `video-player` | Remove | Only wraps native video, has no playable preview source, and fixes captions to English; no custom playback UX. |
| `satisfaction-survey` | Remove | Fixed three-option radio demo; announces submitted before any asynchronous submission succeeds. |
| `poll` | Remove | A radio field and callback; no result display, vote state, or submission handling to justify a poll abstraction. |
| `reaction-picker` | Remove | Hard-coded four emoji toggles with no counts or controlled reactions; a generic toggle demo rather than an application reaction model. |
| `notification-inbox` | Remove | Initial-only local read flags; cannot reconcile incoming notifications, pending updates, or failures. |
| `changelog` | Remove | A static list of version/date/changes; Animated Timeline already provides a richer configurable release timeline. |
| `resource-list` | Remove | Static name/kind/description cards with no resource links or actions. |
| `feature-matrix` | Remove | Fixed Basic/Pro columns and boolean cells; no configurable comparison plans or cell content. |
| `availability-grid` | Remove | Hard-coded Mon–Wed at 09:00–11:00; cannot represent real schedules or controlled availability. |
| `color-palette` | Keep | Application-owned named swatches with actual clipboard/error feedback and selectable manual fallback values. |
| `gradient-builder` | Keep | Combines color stops, angle editing, live gradient output, and change callbacks into a distinct picker. |
| `font-preview` | Remove | A design-tool font-size slider with no application callback; not a reusable typography primitive. |
| `spacing-scale` | Remove | A CSS ruler for numeric values; a design-system specimen rather than a product UI component. |
| `elevation-stack` | Remove | Repeated labels and computed shadows; a static design specimen rather than a reusable interaction. |
| `expandable-card` | Remove | Native details around children; duplicates the canonical accordion and differs only in border styling. |
