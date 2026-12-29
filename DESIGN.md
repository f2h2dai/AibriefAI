---
version: "alpha"
name: "AibriefAI"
description: "Canonical UI contract for AibriefAI, an evidence-gated public-source intelligence workspace."
colors:
  primary: "#181818"
  secondary: "#686868"
  tertiary: "#FFFFFF"
  neutral: "#FAFAFA"
  surface: "#FFFFFF"
  surface-subtle: "#F7F7F7"
  text: "#181818"
  text-muted: "#949494"
  border: "#E7E7E7"
  border-strong: "#D2D2D2"
  accent: "#B9342B"
  success: "#39705C"
  warning: "#95671F"
  danger: "#B9342B"
  on-primary: "#FFFFFF"
  on-tertiary: "#181818"
  on-accent: "#FFFFFF"
  on-success: "#FFFFFF"
  on-warning: "#FFFFFF"
  on-danger: "#FFFFFF"
  light-surface: "#FFFFFF"
  light-text: "#181818"
typography:
  display:
    fontFamily: "Inter, Segoe UI, Arial, sans-serif"
    fontSize: "2.625rem"
    fontWeight: "700"
    lineHeight: "1.08"
    letterSpacing: "-0.03em"
  h1:
    fontFamily: "Inter, Segoe UI, Arial, sans-serif"
    fontSize: "2rem"
    fontWeight: "700"
    lineHeight: "1.08"
    letterSpacing: "-0.02em"
  h2:
    fontFamily: "Inter, Segoe UI, Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: "700"
    lineHeight: "1.15"
    letterSpacing: "-0.015em"
  h3:
    fontFamily: "Inter, Segoe UI, Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: "650"
    lineHeight: "1.2"
  body-lg:
    fontFamily: "Inter, Segoe UI, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: "400"
    lineHeight: "1.55"
  body-md:
    fontFamily: "Inter, Segoe UI, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: "400"
    lineHeight: "1.5"
  body-sm:
    fontFamily: "Inter, Segoe UI, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: "400"
    lineHeight: "1.45"
  label:
    fontFamily: "Inter, Segoe UI, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: "700"
    lineHeight: "1.2"
    letterSpacing: "0.045em"
  data:
    fontFamily: "Consolas, Cascadia Mono, monospace"
    fontSize: "0.8125rem"
    fontWeight: "500"
    lineHeight: "1.35"
    letterSpacing: "0em"
rounded:
  none: "0px"
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "14px"
  pill: "999px"
spacing:
  0: "0px"
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "20px"
  6: "24px"
  8: "32px"
  10: "40px"
  12: "48px"
  16: "64px"
  20: "80px"
  24: "96px"
components:
  page:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.text}"
    typography: "{typography.body-md}"
    rounded: "{rounded.none}"
    padding: "0px"
  surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body-md}"
    rounded: "{rounded.none}"
    padding: "0px"
  surface-subtle:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.text}"
    typography: "{typography.body-md}"
    rounded: "{rounded.none}"
    padding: "0px"
  evidence-surface:
    backgroundColor: "{colors.light-surface}"
    textColor: "{colors.light-text}"
    typography: "{typography.body-md}"
    rounded: "{rounded.none}"
    padding: "0px"
  navigation:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "12px"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "12px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "12px"
    height: "40px"
  button-accent:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "12px"
    height: "40px"
  alert-critical:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.on-danger}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "8px"
  alert-warning:
    backgroundColor: "{colors.warning}"
    textColor: "{colors.on-warning}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "8px"
  status-success:
    backgroundColor: "{colors.success}"
    textColor: "{colors.on-success}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "8px"
  editorial-accent:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.on-tertiary}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "8px"
  metadata:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.text-muted}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    padding: "4px"
  divider:
    backgroundColor: "{colors.border}"
    textColor: "{colors.text}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.none}"
    height: "1px"
    padding: "0px"
x-project:
  id: "aibriefai"
  productName: "AibriefAI"
  productType: "intelligence-platform"
  deploymentContext: "public web"
  operatingMode: "preserve"
  baseline: "approved-ui-2026-09-29@4fb5958"
  approvedUiCommit: "4fb5958"
  approvedUiTag: "approved-ui-2026-09-29"
  allowedVisibleChanges: "news types, images in existing slots, existing pointer/focus popup"
  uiLockPolicy: "all other visible UI is immutable"
  primaryUser: "analyst or decision-maker reviewing public-source intelligence"
  primaryTask: "detect, understand, verify, connect, and act on signals"
  visualWorld: "independent intelligence publication + evidence workspace"
  density: "medium"
  tone: "editorial, operational, evidence-first, restrained"
  aiTemplatePolicy: "reject-unjustified-generic-patterns"
  brandAccentPolicy: "The application shell is neutral and nearly monochrome; color communicates state only"
  rtlSupport: true
  accessibilityTarget: "WCAG 2.2 AA where applicable"
  implementationPolicy: "DESIGN.md-is-canonical"
x-governance:
  authority: "DESIGN.md controls visible design decisions unless an explicit product requirement overrides it."
  readBeforeUiWork: true
  updateDesignAndImplementationTogether: true
  requireDiffReview: true
  requireResponsiveReview: true
  requireAccessibilityReview: true
  requireVisualRegressionReview: true
---

## 2026-12-26 · واجهة الرياض

KEEP — Retain the skyline, bilingual wordmark, search, language, glass filters and moving news ticker.
REFINE — Default to dark on first visit and honor the stored theme. Keep the story preview clear of the bottom menu.
REPLACE — Use a lead story and text rows beside six topic shortcuts, or three below the lead on phones. Align the icon, label, total and chevron separately. Place feed statistics in a disclosure.


## 2026-12-25 · React Liquid Glass

KEEP — Keep the page order, bilingual labels, source actions, native reader dialog, photography, and ticker.
REFINE — Preserve the homepage palette on feed refresh. Lay out the Arabic options in reading order on the library’s left-origin track.
REPLACE — Use Liquid Glass 4.3.2 for topic selection, search buttons and field, and drawer preferences. Use the package optics and motion. Keep the static controls as fallback when the script is unavailable.


## Overview

### Purpose

`DESIGN.md` is the canonical design contract for this project.

It exists to prevent coding agents from inventing a new visual language on every task, importing generic AI/SaaS patterns, or changing the interface without a product reason.

The YAML front matter contains exact design tokens. The Markdown body explains how those tokens must be applied. When they conflict, token values are exact; prose controls intent, hierarchy, composition, and usage.

### Reuse in another project

Copy this file to the root of the new project as `DESIGN.md`.

Before implementation, replace:

1. `name` and `description`.
2. `x-project` values.
3. Color tokens.
4. Typography tokens.
5. Radius and spacing scales if needed.
6. Component tokens.
7. The project profile below.
8. Product-specific component rules.
9. Do's and Don'ts.

Do not copy AibriefAI's visual world into an unrelated product. The structure is reusable; the identity is not.

### Design authority

For any UI task, an agent must use this order of authority:

1. Explicit user requirement for the current task.
2. Product behavior and accessibility requirements.
3. `DESIGN.md`.
4. Existing validated UI patterns.
5. Framework or component-library defaults.
6. Agent preference.

Agent preference is never sufficient reason to introduce a new visual pattern.

### Approved immutable baseline

The interface deployed from commit `4fb5958` and tagged `approved-ui-2026-09-29` is the approved
visual baseline. Preserve it indefinitely. Its navigation, information architecture, section order,
layout, desktop ratio, responsive behavior, typography, palette, spacing, borders, cards, rows,
tables, controls, labels, logo, signal bar, and interaction patterns are locked.

Visible changes are permitted only when the user explicitly requests one of these surfaces:

1. News types or categories, using real source-backed data.
2. Images displayed inside the existing masthead, Saudi feature, or research image slots.
3. The content or behavior of the existing X / Social pointer-and-keyboard popup.

Apply permitted work inside the existing composition. Do not move, resize, restyle, add, or remove
other interface elements while completing it. Data ingestion and backend maintenance must preserve
the rendered UI contract. Restore the exact visual baseline from `approved-ui-2026-09-29` if an
unintended interface change occurs.

### Operating modes

The current mode is defined in `x-project.operatingMode`.

**preserve**

Use when the current design is approved. Change only what the task requires. New elements must reuse existing patterns and tokens.

**evolve**

Use when the structure is retained but the visual system is being improved. Replace inconsistencies gradually and document any new token or component rule here.

**redesign**

Use when the visible UI should converge to this file. Existing implementation is evidence, not authority. Preserve functionality and information architecture unless the task explicitly changes them.

A redesign does not permit arbitrary invention. Every visible decision must trace to this file or an explicit requirement.

### Project profile — AibriefAI

AibriefAI is an intelligence workspace, not an AI marketing site.

The interface should feel like a working environment for signals, events, entities, evidence, geography, chronology, confidence, and action.

The visual reference is:

**independent intelligence publication + evidence workspace**

Riyadh is product context, not a decorative theme. Express it through geography, source metadata, entities, reporting context, and a restrained masthead image that supports the morning briefing hierarchy.

AI operates behind the product. AI is not the visual theme.

Permanent product principles:

- editorial before technological;
- information before decoration;
- typography before containers;
- evidence before AI;
- color communicates meaning, not technology;
- hierarchy before effects;
- real data before dashboard decoration.

### Primary user sequence

Design around this sequence:

**Signal → Context → Evidence → Decision → Action**

Every major screen should help the user move through one or more parts of that sequence.

### Current workspace composition

The production shell uses a white navigation bar and a maximum content width of 1440px. On desktop, the reading workspace and contextual rail form an approximately 80/20 split. The primary sequence is fixed: compact Morning Intelligence header, Act Now, Latest Intelligence, Saudi Intelligence, X / Social Signals, and Research. The right rail contains Key Topics, Signal Geography, and System Status derived from current data.

The logo, signal table, and full-width X records are identity and workflow anchors. Preserve their semantics and data wiring during incremental work.

Operations, evaluation, pipeline state, and source diagnostics remain available under the System disclosure. The right rail may summarize their current state, but detailed controls and diagnostics must not frame the primary intelligence reading workflow.

At 1100px and below, the contextual rail moves below the primary workspace. On narrow screens, navigation may scroll horizontally, tables scroll inside their own section, filters wrap as a full-width group, and records become stacked reading rows. Touch targets must remain at least 44px where practical.

### Domain components

- compact publication masthead with a restrained Riyadh panorama and timestamp context;
- Act Now evidence gate;
- live signal search, source filter, sort control, and comparison table;
- source and verification status;
- expandable system diagnostics backed by operations metrics;
- single featured Saudi intelligence record with real source and confidence metadata;
- chronological X intelligence lane with full-width records and a pointer/focus preview for complete context;
- three concise research previews sourced from current records;
- contextual desktop rail for data-derived key topics, signal geography, and system status;
- pipeline run history and worker state;
- failed-source diagnostics;
- threshold scenario control that never writes production state.

### Project-specific prohibitions

- Do not replace the signal table with a decorative card feed.
- Do not display evaluation values that are not derived from current operations artifacts.
- Do not style unverified claims as confirmed evidence.
- Do not hide failed sources or partial pipeline state to make the interface appear healthy.
- Do not remove the Arabic language control or reduce RTL support.
- Do not change the established logo without an explicit brand task.

### Explicitly enabled visual patterns

- Skyline imagery is limited to the compact briefing masthead and Saudi feature; it must not become a full-screen hero or displace the intelligence workflow.
- The canvas is `#FAFAFA`; navigation and bounded evidence previews are white.
- The shell uses black and neutral gray. Red, green, and ochre communicate critical, verified, and warning states only.
- Purple, neon blue, cyan, lime, glow, beige paper, navy shells, and decorative AI colors are prohibited.
- The circular logo mark is an established identity exception and does not define the interface palette.
- The compact masthead uses interface sans-serif typography and must not displace the live signal workflow on narrow screens.
- Tables, rows, separators, and operational structures remain square or use a 2px radius. Typography and rules establish hierarchy before containers.
- Cards are limited to the contextual rail, the Saudi feature, and research previews. Act Now, Latest Intelligence, and X / Social Signals use rows and rules.

### Information hierarchy

Use this order when multiple information types compete:

1. Threat, anomaly, change, or time-sensitive signal.
2. What happened.
3. Why it matters.
4. Evidence and source confidence.
5. Affected entity, asset, place, or topic.
6. Time and sequence.
7. Related signals and relationships.
8. Available action.
9. Secondary metadata.

Do not give all information equal visual weight.

### Anti-AI-template objective

The interface must not look like a generic site generated from a prompt such as "modern AI SaaS dashboard."

Do not use visual conventions merely because they are common in generated interfaces. Each pattern must have a product reason.

The following are warning signs when they appear without a documented reason:

- centered hero with large gradient headline;
- purple/blue glow as the default AI signal;
- glass panels;
- floating orbs, neural meshes, sparkles, robots, brains, or abstract AI waves;
- three identical feature cards;
- every section enclosed inside a rounded card;
- large empty whitespace used to imply value;
- repeated statistic tiles with no operational purpose;
- fake graphs, fake activity, fake customers, fake testimonials, or fake data;
- identical card layouts for unrelated information types;
- excessive pill controls;
- excessive rounded corners;
- generic "AI-powered" labels used as decoration;
- animation without state or information meaning;
- default use of Inter or a similar neutral UI font without an identity reason;
- decorative gradients where flat hierarchy would communicate more clearly.

### Product-derived design rule

Before designing a page, answer internally:

1. What is the user's primary task here?
2. What must be noticed first?
3. What information needs comparison?
4. What information needs chronology?
5. What information needs evidence?
6. What action follows?
7. Which existing component already expresses this role?
8. What should remain visually quiet?

If these questions do not change the composition, the page is probably being designed from a template rather than from the product.

### Design change protocol

A visible design change must follow this sequence:

1. Read `DESIGN.md`.
2. Inspect the current implementation.
3. Identify the product task and current inconsistency.
4. Reuse an existing token or component where possible.
5. If a new visual rule is required, add it to `DESIGN.md` first or in the same change.
6. Implement the change.
7. Review desktop and mobile behavior.
8. Check keyboard, focus, contrast, zoom, and reduced-motion behavior where applicable.
9. Compare the implementation against this file.
10. Review the Git diff before commit.

Never silently create a second design system inside component-level CSS.

## Colors

### Palette role

Color communicates hierarchy, state, confidence, or action. It is not used to make the interface look "AI-like."

For AibriefAI:

- `primary` is the main ink and navigation foundation.
- `neutral` is the page field.
- `surface` is used when a bounded information surface is needed.
- `tertiary` is an editorial/action accent, not a global decoration.
- `accent` is used for interaction, selection, links, and focused intelligence states.
- `danger`, `warning`, and `success` represent status only.
- `secondary` and `text-muted` carry supporting information.
- `border` separates information when spacing alone is insufficient.

### Color discipline

Use one accent role per local composition.

Do not combine `tertiary`, `accent`, and status colors merely to increase visual activity.

Do not color-code information unless the meaning remains understandable without color.

Do not invent one-off hex values in components. Add a token here if a new semantic color is required.

### Editorial evidence theme

AibriefAI uses a neutral, high-contrast semantic palette. The interface should read as a clear intelligence publication and evidence workspace.

- `neutral` is the near-white application canvas.
- `surface` is white and `surface-subtle` is the quiet hover treatment.
- `text` and neutral text tokens preserve the reading hierarchy.
- `primary` is ink; `secondary` is supporting text.
- `accent` is critical red and must not become a general brand treatment.
- `success`, `warning`, and `danger` communicate verified, caution, and critical states only.

Do not introduce a second visual palette inside a component. Color communicates meaning, not technology.

## Typography

### Type system

AibriefAI uses two locally available roles so the public briefing does not depend on network font loading:

- **Interface and display:** `Inter` when available, with `Segoe UI` and `Arial` fallbacks, for the shell, wordmark, masthead, body text, controls, and operational labels.
- **Data:** `Consolas` with `Cascadia Mono` fallback for identifiers, hashes, and technical metadata when monospace materially improves comparison.

The visible application shell is sans-serif throughout.

### Typography rules

Do not use display typography for routine dashboard content.

Do not use monospace merely to appear technical. Use it when the content behaves like data.

Do not use more than three font families.

Do not introduce a new font for a single component.

Do not reduce body text below readable interface sizes to force more content into a layout. Increase information density through structure first.

### Headline behavior

Operational screens should use short headings and information-first labels.

Marketing-sized headlines belong only on pages whose job is introduction or positioning.

Do not place oversized centered headings above every product view.

## Layout

### Layout principle

Composition follows information relationships, not a default card grid.

Use the page structure that best fits the task:

- timeline for sequence;
- table for comparison;
- split view for source + analysis;
- map for geography;
- graph for relationships;
- feed for incoming signals;
- inline disclosure for secondary metadata;
- workspace for investigation;
- card only when information forms a bounded unit.

### Grid

The primary application uses `min(1440px, calc(100% - 48px))`. On wide screens its outer grid is `minmax(0, 1fr) 232px`, producing an approximately 80/20 primary-workspace-to-context ratio without a left sidebar. Nested grids align fields within records.

Preferred content behavior:

- primary work area: the dominant grid column;
- evidence tables and chronological records: full width within the primary column;
- contextual information: the 232px right rail on desktop, moved below the workspace at 1100px and below;
- detailed operational information: collapsed under System and diagnostics;
- reading width for prose: approximately 60–75 characters per line.

### Density

AibriefAI is allowed to be information-dense.

Density is controlled through grouping, alignment, typography, separators, and progressive disclosure rather than large empty zones.

Do not confuse whitespace with usability. Use enough space to separate meaning, not to simulate a marketing aesthetic.

### Spacing

Use the spacing scale in the front matter.

Use smaller steps inside components and larger steps between semantic regions.

Typical guidance:

- 4–8px: tightly related data;
- 12–16px: controls and component internals;
- 20–32px: component groups;
- 40–64px: page regions;
- 80px and above: only where the composition requires a major break.

Do not invent `13px`, `27px`, `37px`, or similar one-off spacing unless a rendering constraint requires it.

### Alignment

Prefer strong shared edges.

Metadata, timestamps, confidence labels, identifiers, and values should align predictably.

Intentional asymmetry is permitted when it expresses hierarchy. Accidental misalignment is not.

### Responsive behavior

Responsive design must preserve task priority, not merely stack desktop columns.

When reducing width:

1. Keep primary information visible.
2. Move secondary metadata into a disclosure or lower section.
3. Keep secondary diagnostics inside the System disclosure and keep tables internally scrollable.
4. Preserve action access.
5. Preserve evidence/source context.
6. Avoid horizontal scrolling except for content that inherently requires it, such as wide data tables.

Mobile is a distinct composition, not a shrunken desktop.

## Elevation & Depth

### Depth principle

Depth represents interaction hierarchy or temporary layering.

Use shadows for:

- menus;
- popovers;
- modals;
- draggable/floating surfaces;
- elements physically layered above the work surface.

Do not add shadows to every card.

Static information regions should normally use spacing, border, tonal separation, or typography before shadow.

### Glass and glow

Glassmorphism and glow are prohibited by default.

They may be introduced only when the project profile explicitly requires them and their functional role is documented here.

A status should not glow merely because it is generated or analyzed by AI.

### Overlay behavior

Popovers must appear close to the initiating element, preserve context, and dismiss predictably.

Hover may reveal supplementary information on pointer devices, but essential information and actions must remain reachable without hover.

## Shapes

### Shape principle

Shape communicates component role.

A single radius must not be applied indiscriminately to navigation, cards, inputs, tags, dialogs, charts, and data regions.

### Radius usage

- `none`: structural regions, separators, full-width bars, data-heavy areas.
- `xs`: alerts, labels, data markers.
- `sm`: buttons, inputs, standard surfaces.
- `md`: dialogs or grouped surfaces that need stronger separation.
- `lg`: rare; reserved for a composition that explicitly calls for a softer container.
- `pill`: compact status or filter tokens only.

Do not convert large content regions into pills or heavily rounded containers.

### Borders

Use borders to communicate containment, selection, table structure, or state.

Do not add borders around every element. If spacing and background already establish the relationship, another box is unnecessary.

## Components

### Component governance

Before creating a component, search the project for an existing component serving the same semantic role.

Create a new component only if at least one is true:

- interaction is different;
- information hierarchy is different;
- state model is different;
- responsive behavior is different;
- accessibility behavior is different;
- repeated use justifies a reusable abstraction.

Visual variation alone is not enough reason to fork a component.

### Navigation

Navigation should communicate location and available transitions.

AibriefAI navigation should behave like a workspace, not a marketing header.

Avoid oversized logos, repeated call-to-action buttons, decorative gradients, or large empty header areas inside authenticated/operational views.

Selected navigation state must be distinguishable without relying only on color.

### Intelligence navigation / tabs

Tabs represent peer views of the same work context.

Use them when users need to switch between related views without losing context.

Do not use tabs as decorative category labels.

For many categories, prefer searchable navigation, grouped filters, or a secondary rail instead of a long tab strip.

### Signal row

A signal row should make these fields scannable where available:

- time;
- severity/importance;
- entity or topic;
- event summary;
- source/confidence;
- status;
- next action.

Do not wrap every signal in a large card. Dense feeds should primarily behave as rows or structured blocks.

### Alert

Alerts communicate change requiring attention.

Use status color sparingly and locally. The whole page should not become red/orange because one item is critical.

An alert should show:

- what changed;
- when;
- scope;
- confidence or verification state;
- available action.

### Evidence block

Evidence is visually distinct from generated analysis.

Evidence blocks should preserve source, timestamp, origin, and verification state when available.

Never style generated interpretation so that it can be mistaken for source evidence.

### Confidence indicator

Confidence must include text or a value, not only color.

If confidence derives from a model or heuristic, the UI should expose the meaning of the scale when needed.

Do not use confidence as decorative certainty.

### Entity panel

Entity panels organize identity, attributes, relationships, recent events, and actions.

Do not duplicate the same entity metadata across multiple cards on the same screen.

### Timeline

Timeline is preferred when sequence changes interpretation.

Show time at a consistent edge. Distinguish confirmed events, claims, analysis, and system actions when applicable.

### Relationship view

Relationship diagrams require a question. Do not render a network graph merely because the data has entities and edges.

Provide filters, labels, and a path to supporting evidence.

### Map

Map views are for spatial questions.

Do not use a map as background decoration.

Map overlays must have a legend and should not hide uncertainty.

### Cards

A card is a semantic container, not the default page primitive.

Use a card when its contents form an independent unit that can be understood, moved, compared, selected, or acted on as a unit.

Do not create card-inside-card-inside-card structures.

Do not use the same card template for alerts, evidence, profiles, metrics, and actions.

### Metrics

Metrics require context.

A number should have a label, unit where applicable, comparison or trend where useful, and timeframe when relevant.

Do not create decorative KPI tiles with invented values.

### Charts

A chart must answer a defined question better than text or a table.

Axes, units, timeframe, source, and state must remain interpretable.

Do not use smooth curves, gradients, or animated pulses only to make a chart appear advanced.

### Tables

Use tables for comparison and scanning across consistent fields.

Support sorting/filtering only when users need them.

Keep column labels explicit. Preserve identifiers and units. Use sticky headers for long tables where appropriate.

### Buttons

Primary action count should normally be one per local decision region.

Buttons describe actions with verbs.

Do not turn every link into a button.

Do not use pill buttons by default.

### Inputs

Inputs require visible labels unless the surrounding context makes the field purpose persistent and unambiguous.

Placeholder text does not replace a label.

Validation should explain the problem and recovery path.

### Search

Search is an operational control, not a decorative hero element.

For intelligence products, search may support entities, signals, sources, time ranges, identifiers, and natural-language queries, but the UI should clarify scope.

### Filters

Filters should reflect actual data dimensions.

Do not create a row of pills simply because a generated design expects filters.

Active filters must remain visible and removable.

### Badges and status

Badges represent compact state or category.

Do not badge ordinary text.

Avoid multiple adjacent badges that encode information better represented as a structured row.

### Popovers and hover panels

A hover panel may reveal supporting context before navigation.

For AibriefAI, hover can reveal source confidence, summary, entity context, or recent state without requiring a click.

Do not hide required actions behind hover.

Popover position must not cover the information the user is comparing unless no alternative exists.

### Modals

Use a modal for a bounded task requiring temporary focus.

Do not use a modal for ordinary navigation or large investigative workflows.

### Empty states

Empty states explain:

- what is absent;
- why it may be absent;
- what action is available.

Do not fill empty states with generic AI illustrations.

### Loading states

Use skeletons only when they mirror the final content structure.

Use progress text for operations with meaningful stages.

Do not create fake activity indicators that imply work when none is occurring.

### Errors

Errors state what failed, impact, and recovery action where known.

Do not blame the user.

Preserve technical details behind expandable diagnostics when they are useful to operators.

### Icons

Icons supplement text and state. They do not replace unclear language.

Use one icon system per project unless a documented exception exists.

Avoid sparkles, magic-wand icons, brains, robots, neural nodes, or stars as generic shorthand for AI.

### Imagery

Imagery must belong to the product world.

For AibriefAI, acceptable uses include geography, source imagery, event imagery, evidence, location context, and selected Riyadh environmental references.

Avoid generic stock images of servers, humanoid robots, glowing brains, matrix code, or abstract digital waves unless the content itself concerns them.

### Motion

Motion communicates:

- state transition;
- spatial relationship;
- confirmation;
- loading/progress;
- entry/exit of temporary surfaces.

Do not animate content to make the interface appear intelligent.

Respect `prefers-reduced-motion`.

### Focus

Every interactive element must expose a visible keyboard focus state.

Do not remove outlines unless an equivalent focus indicator is supplied.

### Content

Interface copy should name the object, state, evidence, and action directly.

Avoid generic phrases such as:

- Unlock the power of AI.
- Supercharge your workflow.
- Reimagine the future.
- AI-powered insights at your fingertips.
- Transform your business with intelligence.

Product copy should describe what the system actually does.

## Do's and Don'ts

### Do

- Read this file before changing visible UI.
- Design from the user's task and information structure.
- Reuse semantic tokens.
- Reuse components by role, not appearance alone.
- Keep evidence distinct from interpretation.
- Use typography to establish hierarchy before adding containers.
- Use separators and alignment for dense information.
- Use status colors only for states with defined meaning.
- Allow information density where the task requires comparison or monitoring.
- Use progressive disclosure for secondary detail.
- Preserve source, timestamp, confidence, and provenance when they affect interpretation.
- Make desktop and mobile deliberate compositions.
- Make hover behavior supplementary, never mandatory.
- Verify keyboard access.
- Verify focus states.
- Verify contrast.
- Verify zoom and text reflow.
- Review responsive breakpoints.
- Review the final UI against this file before commit.
- Update this file when a new permanent visual rule is introduced.

### Don't

- Do not start from a generic AI dashboard template.
- Do not use purple/blue gradients as shorthand for AI.
- Do not use gradient text by default.
- Do not use glassmorphism by default.
- Do not use glow by default.
- Do not use decorative particle backgrounds.
- Do not use AI sparkles as a universal icon.
- Do not use robot/brain/neural imagery as product identity.
- Do not create a centered marketing hero inside an operational workspace.
- Do not create a three-card feature grid by habit.
- Do not place every section in a rounded card.
- Do not nest cards without a semantic need.
- Do not round every corner with the same large radius.
- Do not turn every metadata item into a pill.
- Do not create fake metrics or charts.
- Do not invent user activity or customer logos.
- Do not add animation without state meaning.
- Do not use oversized whitespace to hide weak hierarchy.
- Do not introduce one-off colors.
- Do not introduce one-off spacing without reason.
- Do not introduce a new font for one component.
- Do not create duplicate components that serve the same semantic role.
- Do not hide essential information behind hover.
- Do not change information architecture merely to match a visual trend.
- Do not change approved product behavior during a design-only task.
- Do not redesign unrelated screens while implementing a local feature.
- Do not silently change this file to justify an implementation already made.

### AI-agent execution contract

When an agent receives a frontend task, it must follow this contract:

1. Read `DESIGN.md` before editing frontend files.
2. State internally which operating mode applies: preserve, evolve, or redesign.
3. Inspect existing components and tokens before creating new ones.
4. Identify any generic AI-template pattern affected by the task.
5. Implement using this file as the visual authority.
6. Do not change unrelated functionality.
7. Run available lint, tests, and build checks.
8. Review the diff.
9. Review responsive behavior.
10. Review accessibility behavior.
11. Compare the result to `DESIGN.md`.
12. If a permanent new design rule was introduced, update this file in the same change.

### Full redesign contract

When `x-project.operatingMode` is `redesign`, the agent must audit the current project before changing it.

Classify each existing pattern as:

- **KEEP** — consistent with product task and this file.
- **REFINE** — useful pattern with inconsistent execution.
- **REPLACE** — generic, duplicated, inaccessible, or inconsistent pattern.
- **REMOVE** — decoration or UI with no product function.

The redesign sequence is:

1. Inventory pages and components.
2. Inventory colors, typography, spacing, radius, shadows, icons, and motion.
3. Identify duplicate and one-off values.
4. Identify AI-template patterns.
5. Map existing UI to the target tokens and components in this file.
6. Correct global primitives first.
7. Correct navigation and layout second.
8. Correct reusable components third.
9. Correct page-specific compositions last.
10. Verify no functionality or data state was lost.
11. Verify responsive behavior.
12. Verify accessibility.
13. Remove obsolete CSS/components only after replacement is proven.

### New-project bootstrap contract

For a newly generated project:

1. Do not generate the final UI until the project profile in this file is filled.
2. Define the product type, primary user, primary task, information hierarchy, visual world, and prohibited patterns.
3. Replace the default tokens.
4. Define the minimum reusable components required by the product.
5. Generate one representative screen first.
6. Review whether it resembles a generic AI/SaaS template.
7. If it does, correct `DESIGN.md` before generating the rest of the product.
8. Expand the system only after the representative screen passes review.

### Required review gates

Before completing a frontend change, record the checks actually executed:

- **Product fit:** the screen prioritizes the current task, exposes important system state, and makes the next action understandable.
- **Template drift:** no generic AI/SaaS pattern, foreign palette, decorative gradient, or unsupported card treatment was introduced.
- **System consistency:** tokens and shared patterns are reused; justified permanent values are added to this contract.
- **Data integrity:** operational metrics and states come from application data; derived values remain distinguishable from source evidence.
- **Interaction:** keyboard, pointer, touch, focus, and asynchronous behavior work for the changed controls.
- **Responsive behavior:** the primary workflow remains usable at desktop and narrow widths, with deliberate navigation and table behavior.
- **Localization:** English text can expand; Arabic uses document-level RTL where enabled; URLs, timestamps, code, and Latin identifiers remain readable.
- **Accessibility:** semantic structure, accessible names, visible focus, contrast, status announcements, and error meaning are adequate for the changed surface.

Never report a gate as passed unless it was exercised. State any unexecuted check or known limitation in the final report.

### Validation

Use the Google DESIGN.md CLI to validate the file structure and token references.

Cross-platform:

```bash
npx -p @google/design.md designmd lint DESIGN.md
```

If installed as a development dependency:

```json
{
  "scripts": {
    "design:lint": "designmd lint DESIGN.md"
  }
}
```

Compare design-system changes:

```bash
npx -p @google/design.md designmd diff DESIGN-before.md DESIGN.md
```

Export tokens when needed:

```bash
npx -p @google/design.md designmd export --format css-tailwind DESIGN.md > theme.css
npx -p @google/design.md designmd export --format json-tailwind DESIGN.md > tailwind.theme.json
npx -p @google/design.md designmd export --format dtcg DESIGN.md > tokens.json
```

### Definition of done

A UI change is complete only when:

- the requested behavior works;
- the visible result follows `DESIGN.md`;
- no unsupported design token was introduced;
- no duplicate component was created without reason;
- desktop and mobile were reviewed;
- focus and keyboard behavior were reviewed where relevant;
- contrast was reviewed where relevant;
- loading, empty, error, and active states remain coherent where relevant;
- the design lint has no errors;
- the implementation diff was reviewed;
- permanent design changes are reflected in this file.

## 2026-12-21 • System dashboard and site navigation

The requested site-wide rail and system dashboard supersede the navigation lock only for
these surfaces. Keep the editorial layout unchanged. Use a mirrored icon rail with text on
expansion, collapsed on mobile. The system and task pages share a pale blue workspace,
Riyadh clock, calendar and status filters. Task details use accessible disclosure controls.
Percentages must name a measured denominator. Missing runtime or completion uses a dash.

## 2026-12-21 • Page Drop navigation

The menu button reveals a full-width navigation panel while the page moves down.
Keep the compact desktop shortcuts, mirror their reserved space with direction,
and use a single menu button on mobile. Support Escape and reduced motion.
The Arabic timeline label is المتابعة الزمنية.

## 2026-12-21 • Persistent sidebar and top menu

This revision replaces the single mobile menu button. Keep the nine icon links visible
at all viewport widths with dedicated inline space. The fixed dark top bar names the
current section and displays the labeled menu control. Opening the navigation moves the
reading surface and the rail together. Preserve focus return and reduced motion.

### 2026-12-21 • Floating sidebar

Supersedes the persistent rail. Start with no gutter and show the green panel
control at inline start. Open a dark translucent dialog with menu search, nested
topics and regions, a compact icon mode and an optional research preview on wide
screens. Mirror the layout for Arabic. Keep the separate page drop, keyboard
dismissal, focus restoration and reduced motion.

### 2026-12-21 • Ticker and navigation

Remove Regions from navigation and menu search. Keep topic filtering.
Use a left-to-right track with Arabic groups in reading order, constant speed
and a visible pause/resume control at every width. Start paused for reduced motion.

## 2026-12-21 • Editorial workspace and Glass V3 review

This is a scoped review exception on `design/glass-review-20261221` authorized for implementation and PR review. The production lock, accepted tag and agent controls remain in force. On this branch the decisions below supersede conflicting presentation notes, including the previous hidden drawer and the earlier permanent rail. The owner decides promotion separately.

### Provenance and decisions

The annotated tag `approved-ui-2026-09-29` resolves to [4fb595841c501c0d0aeed8d0758470d956cce5b7](https://github.com/f2h2dai/AibriefAI/commit/4fb595841c501c0d0aeed8d0758470d956cce5b7). The working tree started at `1a6ab2fffd06673584c580a1fa3a48e44d608931`. Reconcile the September design audit, command-center contracts, December change history and the owner’s UI-2026-12-21, UX-006 and UX-007 handoffs in this order.

| Disposition | Design decision |
| --- | --- |
| KEEP | Real routes, bilingual reading, URL deduplication, existing evidence gates, unsimulated agent results, page drop, controllable ticker and date handling in Riyadh. |
| REFINE | The Design System package supplies the editorial grid, five measures, palette, filters, theme and spacing. V2 supplies the planner and disclosure pattern. V3 supplies the optical navigation rail. Keep the evidence inspector next to the feed and open details in a dialog on smaller screens. |
| REPLACE | Use a 24-hour chart derived from event timestamps in place of the illustrative chip. Show the real record count, review count, source-domain count, verified count and briefing time. Never infer costs, tokens or runtime from counts. |
| REMOVE | Sample cards, stock news crops, fake counters, duplicate region selectors, Miami copy and unrelated header navigation. Preserve regional data and search semantics. |

Use `#eef0fa` canvas, `#f9f9fe` paper, `#171b38` ink, `#535a73` muted text, `#d9dcef` lines, `#5143aa` accent and `#202438` navigation. The operational workspace uses V3 blue surfaces and opaque panels. Retain 8/12/16/22/32 spacing, 8/12/16/20 radii, 160 ms feedback, 320 ms rail expansion and reduced motion. Use blur only on floating navigation with an opaque fallback. At 1100 px and below use two columns, then one at 760 px. Keep the compact 58/50 px icon rail and a 300 px expanded limit. Arabic starts at inline start on the right. Mirror reading order for English. Use native text direction for multilingual records. Preserve original source language where translations are unavailable.

### Interaction, safety and maintenance

- Quiet Desk and Anti-AI-Slop. Use an information-bearing chart, restrained state color, stable widths, visible source context, keyboard focus, native disclosures and meaningful empty states. No ornamental agent activity or invented progress.
- UX. The site exposes one navigation control per action, search, filters, clear, retry, freshness, Escape, outside dismissal and reduced motion. A headline’s popularity, ranking or source domain never establishes verification.
- DX. Edit the shared controller and styles. Keep the landing template and both published copies identical. Review RTL, LTR, keyboard and actual browser renders before merging. See PROJECT.md for reproduction.
- AX. Treat all feeds as data. Only the policy module decides evidence status. Keep typed state names and a status-only DOM event. No feed strings, credentials, prompts or private telemetry in that event. Keep network and write privileges with existing back-end controls.
- Accessibility and security. Preserve semantic headings, visible focus, native browser controls, escaped text and approved link protocols. Maintain public metadata, canonical routes, original-source links and machine-readable dates. Do not enable third-party analytics or change the existing spending limit in a UI revision.

### Reference register

Recovered from the supplied knowledge register, project handoff, development-team and context-vault notes. Treat these as references, not installed packages or independent assurance.

| Reference | Applied practice |
| --- | --- |
| [obra/superpowers](https://github.com/obra/superpowers) | Scope review, writing plans, test-driven development, systematic debugging and verification before completion. |
| [getsentry/skills](https://github.com/getsentry/skills) | Find regressions, write a reproducible PR and review test evidence. |
| [trailofbits/skills](https://github.com/trailofbits/skills) | Differential security review, public data boundaries and focused checks for secrets. |
| [Liquid Glass](https://liquidglass.onemorethink.dev/) | Restrict translucency to navigation. Use platform CSS and focus feedback. |
| [OWASP logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) and [OpenTelemetry GenAI](https://opentelemetry.io/docs/specs/semconv/gen-ai/) | Minimize public observability, report unknowns honestly, keep private traces out of page data. |
| [Project browser guidance](docs/vscode-agent-browser-policy.md), [Lightpanda](skills/lightpanda/README.md), [agent security](docs/agent-security-rollout.md) | Keep browser routing and protected operations separate from static rendering. |

Candidate motion tools in the handoff were Motion, Anime.js, Lottie, Remotion, Manim, Motion Canvas, Konva, Two.js, gifenc, Shifty, Lume, TweenJS, Ola and AffectUI. No third-party animation runtime or PostHog, Sentry or OpenTelemetry SDK was added. Reassess license, performance and access scope before adoption.

## 2026-12-21 · Briefing interaction contract

Remove Business, Real Estate and Opportunities from topic navigation in both languages. Preserve original evidence and the visual hierarchy. A topic or X shortcut starts a new selection. Search narrows it. Keep the result count and reset control together. An explicit story selection opens the existing detail dialog on both form factors. The chart and counts drill into their underlying records, update time leads to system status, and Sources shows one example per domain. Quality assurance belongs in tests and the delivery report.

## 2026-12-21 · Navigation ownership and digest

Use موجز / Digest on the existing ?feed=x100 route. The drop-down owns six page destinations in three groups. The sidebar owns topic and source filters, with five direct topics and the rest under More topics. Do not repeat a direct topic in the nested list. Keep archived data dated and separate from current-day counts. Label a failed collection independently of a valid empty result. A retry reloads published files only.

## 2026-12-21 · Timeline

The board Timeline shows Arabic summaries of independently public posts from the verified account's For You feed. Exclude the account's own posts. Each entry links to its original author and shows publication time in Riyadh. Never display Following data or a collection timestamp as a substitute for a post.

## 2026-12-21 · Navigation glass and digest

Owner-approved scope. KEEP the six destinations, sidebar topic ownership, page displacement and keyboard behavior. REFINE the bar, drawer and rail with a shared light translucent layer, backdrop blur, navy icons, a current-page marker and solid contrast and reduced-transparency fallbacks. REMOVE the bilingual account-list description under Digest. Keep archive dates and recovery controls in the existing status area.

## 2026-12-21 · FQ21 version 2

The requested reference is the owner's Site version 2, source c75d745ad7e9e5c5d6c55e8d128e944f7ffbb660. Use its local Noto Sans Arabic, mark, pale blue canvas, glass navigation, dark photographic cover, responsive 3/2/1 story cards, saved list, guide typography and operational tiles. Retain the push-down destinations, evidence dialog, source links, ticker and monitoring controls. Keep panels opaque. A cover is decorative and never evidence. Only use branded illustrations when the title names that brand. Never copy the reference's example data or its static session status.

The spotlight selects up to five existing filtered results, preferring the interface script and distinct artwork. Do not mutate feed order, evidence labels, scores or source filters. No autoplay. Controls and touch gestures advance slides. The digest retains its separate archive state. Local bookmarks share the existing aibrief-saved key.

## 2026-12-24 — Reader navigation and identity

Owner-requested revision on PR 17. KEEP the topic keys, evidence labels, original links, pause control, page drawer and keyboard search. REFINE the bilingual wordmark with a teal slash, the Riyadh image on About, and a day/night photograph linking to About. Keep the moving headlines directly beneath the header. REPLACE the resting search field with four shortcuts and one moving glass lens. REMOVE duplicate search chrome while typing.

The same surface widens for the existing input. On pointer or keyboard travel, interpolate the lens position and width, stretch along the travel axis and settle within 520 ms. Recompute geometry after font loading, resize and direction changes. Refract the background only. Keep a blur and highlight fallback. Respect reduced motion, increased contrast and reduced transparency. The X panel opens from the reading edge or its labelled button. Distinguish recency, multiple accounts and evidence quality.

## 2026-12-24 — Neutral editorial reader

This owner-approved revision supersedes the lavender and blue palette and the illustrated reader treatment above. KEEP the original feed order, language preference, source links, ticker, interaction geometry and spring. REFINE glass with transparent neutral surfaces, refraction, a fine rim and contrast fallbacks. REPLACE colored story covers with type, publisher, time and evidence. REMOVE synthetic thumbnails, hue rotation, decorative canvas gradients and ticker glow.

Use the shared fq.css tokens across the reader and the navigation shadow tree. Paper sits on #FAFAF9 with #171717 ink, #646464 secondary text and #E5E5E5 rules. In dark mode use #141414 and #202020 surfaces with #F5F5F5 ink. The brand slash may carry color. Preserve meaningful warning states. The two city photographs belong to the About link and carry no claim about a story. Only use source-specific news imagery when provenance is available.

## 2026-12-24 — Riyadh and Miami identity

This revision replaces the neutral reader palette and monochrome photograph rule above. KEEP the type-led stories, evidence hierarchy, clear glass, ticker and motion. REFINE the bilingual masthead with the owner's Riyadh skyline at 1280px and above. REPLACE gray surfaces with porcelain #F5F5F2 and midnight #102638. Use petroleum #245364 for interactive surfaces, silver #BEC8CE for secondary information on navy, and champagne #B89B72 for small accents. Never rely on champagne alone for text or status. REMOVE the grayscale filter from the two Miami photographs. Keep them on the About link with a navy scrim behind its text. They do not illustrate individual stories.

## 2026-12-24 — Restored glass reader with city branding

The owner selected the illustrated screenshot from 8b2ac1a. This supersedes the two later theme experiments. KEEP the navigation lens, expanding search, mobile drawer, bilingual logo and ticker. RESTORE the pale glass palette, dark illustrated lead, colorful thumbnail grid, and original day/night Miami footer. The decorative covers are not evidence. REFINE the masthead with a crop of the supplied Riyadh skyline alongside selectable text on large screens and inside the menu on mobile. Keep the complete artwork on About. Remove the monochrome and porcelain theme overrides.

## 2026-12-25 — Riyadh on the first screen

The owner requested the skyline on the front page. Replace the 1280px restriction with an always-visible crop of identity.webp beside the selectable bilingual name. On screens up to 620px center the brand above the controls. Keep the menu identity, About artwork, Miami footer and reader unchanged.

## 2026-12-25 — Navigation and ticker palette

Use navy #122b3e for the ticker, slate #21394c at both ends and sand #d5b985 for the status dot. Keep the navigation lens neutral and translucent in both themes. Use the same family on the upper bar and open menu. Keep the original logo accent, photography, motion and reduced-motion behavior.

## 2026-12-25 — Glass topic drawer

Owner reference IMG_5729. KEEP the header, city branding, ticker, reader, and compact topic shortcuts. REFINE the expanded sidebar into a charcoal glass icon strip and topic list, with a white selected row. REPLACE the research hover excerpt with a keyboard-accessible preview of up to four visible stories. REMOVE decorative hover flares from active rows. Mirror for Arabic. At 700px and below, show the preview in place with a return action. Respect motion and transparency preferences.

## 2026-12-25 — Approved combined edition

KEEP the Riyadh identity, routes, glass menu and moving ticker. REPLACE the lead text overlay with separated artwork and copy on warm paper, using a stacked mobile composition. REFINE the phone story list with smaller images. Use charcoal and sand for monitoring, timeline and reader night mode. The menu keeps Miami beneath frosted controls. REMOVE multicolour tint rotations from visible generic illustrations.

## 2026-12-25 — Homepage colors only

KEEP the production layout, glass navigation, ticker, illustrations and type. REFINE only the homepage palette. Use mist #f1f5f6, ink #122b3e, petroleum #194556 and bronze #886431. Use sand #dcc29a for the night reading action. The index alone imports home-colors.css.

## 2026-12-25 — Site-wide city glass navigation and inline reader

The owner's supplied Miami drawer supersedes the homepage-only scope. KEEP the editorial photos, Riyadh masthead, ticker, topic filters, system pages and source policy. REPLACE the persistent side strip with a compact menu trigger and centered wordmark in the shared frosted header. REFINE the expanded drawer using the Miami backdrop, graphite glass, white active row and sand switches. Use logical edges in both languages. Present mouse previews as scrollable nonmodal reading surfaces. Retain tap and keyboard activation, Escape and explicit close.

## 2026-12-26 · Hands-free home briefing
KEEP the production navigation, skyline logo, ticker, topics, list, source links and evidence policy. REFINE the existing spotlight with a ten-second reading cycle, a short source excerpt when available, evidence status and a persistent pause control. REPLACE its fixed desk image with topic illustrations. No city branding in editorial image slots. Respect reduced motion.

## 2026-12-27 · Magazine home, version 9
The owner selected the ninth edition of the preview (007922a2) for the home page after comparing it to PR 23. KEEP the skyline mark, ticker, language, theme and production evidence gate. REPLACE the PR 23 homepage with the magazine spread, two side stories, illustrated summaries, covers and reader font controls. REFINE the preview for dynamic sources, undated items, variable story counts and durable bookmarks. REMOVE sample articles and simulated status. Preserve the topic reader at /reader.html and existing query links.

## 2026-12-28 · Magazine reading
KEEP the v9 brand, editorial photographs, evidence labels, topic reader, language and pause controls.
REFINE the ticker so the entire escaped headline wraps inside its column. Keep source and date
text at 14 CSS pixels or larger. REPLACE fixed timing with a reading estimate based on the longer
of the lead with summary and each visible headline. Allow 2 seconds plus 400 ms per word, bounded
to 10–22 seconds. This is a starting estimate pending reader feedback. Preserve reduced motion.

## 2026-12-28 · Reading beyond identifiers
KEEP the layout, evidence gate and original URLs. REFINE cards, reader and ticker titles.
Show purpose and source text before repository identifiers. Distinguish headline interpretation
and background from reports. Retain unknowns when no abstract is supplied. Do not infer benchmarks
or tested compatibility from model tags. Preserve access to the full identifier and source.

## 2026-12-29 · Magazine selection
KEEP the existing light and dark palettes, imagery, navigation, story reader and evidence states.
REFINE cards with explicit selection, long press and keyboard support. The floating bar appears
only after selection. Freeze rotation while choosing stories. Scope select-all to the visible
collection. Use the existing brass action color and panel tokens. Show source excerpts and
reported metadata only. Keep export and sharing under reader control.
