# @opencosmos/mcp

## 0.8.15 - 2026-12-19

### Patch Changes

- ca873c1: Calendar is styled through react-day-picker 9's class-name slots, so its weekdays line up with their dates, selected, range, today and disabled days show, and the month arrows stay put as months change length. DatePicker opens on the chosen date's month, and takes typed dates with the opt-in `allowTyping`. `parseDateInput` is exported.

## 0.8.14 - 2026-12-03

### Patch Changes

- e6d290d: The component registry documents `DataTable`'s new props, the table parts, and `Pager`.

## 0.8.13 - 2026-12-03

### Patch Changes

- c256ff6: The component registry documents `Badge`'s `shape`, `color`, `mono`, and new variants, and `SelectTrigger`'s `label`.

## 0.8.12 - 2026-12-02

### Patch Changes

- 9cdd947: The component registry's `Slider` example now names its slider, and lists `aria-label` and `aria-valuetext`.

## 0.8.11 - 2026-10-28

### Patch Changes

- ed37731: The component registry now documents `Badge`'s `appearance` prop (`'solid' | 'soft'`), so agents that look up Badge learn the soft data-chip style.

## 0.8.10 - 2026-10-28

### Patch Changes

- The component registry now describes `TerminalWindow` (props, use cases and an example), so agents that search the registry can find it.

## 0.8.9 - 2026-09-19

### Patch Changes

- e26fde7: Say 104 components, which is how many there are
  
  Both READMEs, the ejection CLI's description and the MCP tool docs advertised
  **100**. The library exports **104**, and has since `AppSidebar` and
  `OpenCosmosIcon` were added to the registry — a count that is now enforced by a
  test rather than maintained by hand, so this is the last time it can drift
  unnoticed.

## 0.8.8 - 2026-09-18

### Patch Changes

- 6e9ea3d: Describe `AppSidebar` and `OpenCosmosIcon` in the registry
  
  Both were exported from `@opencosmos/ui` and installable, and neither appeared
  in the MCP registry — so an agent asking this library what it offers was never
  told they existed, and would reasonably write a bespoke sidebar instead.
  
  `AppSidebar` gains its full prop surface and its four sub-exports
  (`AppSidebarProvider`, `AppSidebarInset`, `useAppSidebar`, `useIsMobile`),
  including the responsive behaviour that matters at the call site: it pushes
  content on desktop and overlays it over a dismissable scrim below 768px.

## 0.8.7 - 2026-09-18

### Patch Changes

- d1908a2: Point `repository.url` and `bugs` at `opencosmos-ai/opencosmos-ui`

  The repository moved from `shalomormsby/` to the `opencosmos-ai` organization.
  npm renders both fields on the package page, so until they are republished every
  listing sends readers through a redirect to reach the source or file an issue.

## 0.8.6 - 2026-04-26

### Patch Changes

- 0dea2c2: `InfinityAnim`: add `palette` prop and smart `runWhile` pause/resume.

  **New: `palette` prop** — six preset color combinations for the `dashes` technique:

  - `'pink-blue'` (default; current behaviour)
  - `'pink-pink'` / `'blue-blue'` / `'white-white'` — uniform single-color marks
  - `'pink-white'` / `'blue-white'` — bright/soft mixed pairs

  White uses `#FFFFFF`; pink and blue keep the existing brand hex values
  (`#ec4899`, `#3b82f6`). Palette has no effect on the `stripes` technique,
  which continues to use the gradient `colorTail` / `colorBody` / `colorHead`
  props.

  **New: `runWhile` prop** — smart pause/resume for the `dashes` technique.
  When set to `false`, the orbit eases to a stop with a ~600ms time constant;
  when set to `true`, it eases back up to full speed. When undefined (default),
  the orbit runs continuously — backward-compatible with existing usage.

  The dashes technique is now driven by a JS rAF loop with eased velocity
  (instead of a CSS `@keyframes` `infinite` animation). This is what enables
  mid-animation pause/resume without teleporting back to the start, and what
  gives the velocity its natural ease-in/ease-out curve. The `paused` prop
  (static still) and reduced-motion behaviour are unchanged.

  **`ThinkingIndicator`** picks both up: new `markPalette` prop (default
  `'pink-blue'`) is forwarded to the embedded mark, and the mark now orbits
  only while a phrase is writing on, easing to a stop while the phrase is
  settled, then resuming when the next phrase blooms in. Mirrors the previous
  sparkle's "spin once per phrase change" feel but as continuous orbital
  motion.

  **MCP registry** — both components updated.

## 0.8.5 - 2026-04-26

### Patch Changes

- Add `InfinityAnim` brand-mark component and refresh `ThinkingIndicator`.

  **New: `InfinityAnim`** — the OpenCosmos brand mark. A glowing two-stream animation sweeping a lemniscate (∞) path. Five pre-tuned sizes from a 16 px inline glyph (`xs`) to a 256 px hero moment (`xl`); two render techniques (`stripes` for rich detail at large sizes, `dashes` for elegance at every size). Customisable via `colorTail` / `colorBody` / `colorHead` / `colorTrack` and a `duration` prop that supports any orbit speed. Lives in the `backgrounds` category.

  **Updated: `ThinkingIndicator`**

  - Replaced the rotating sparkle with an embedded xs `InfinityAnim` (dashes technique). Renamed the `sparkle` prop to `mark`.
  - New `introPhrases` prop and `LANDING_INTRO` export — phrases that play once in order before the rotating pool starts cycling. `pool="landing"` auto-uses `LANDING_INTRO`.
  - `LANDING_PHRASES` and `CHAT_PHRASES` refreshed with the production phrase set for OpenCosmos.
  - The trailing ellipsis is now auto-suppressed when a phrase already ends with terminal punctuation (`.`, `…`, `?`, `!`), so you can mix punctuation styles freely.
  - Width is locked to the longest phrase in the active pool — no more horizontal jitter as phrases change.

  **MCP registry** — added `infinity` entry; updated `thinking-indicator` props (`mark`, `introPhrases`).

## 0.8.4 - 2026-04-19

### Patch Changes

- 6f5cc0a: Add Line variant to Tabs with an animated, spring-driven underline that glides between the active tab. The variant is opt-in via `<TabsList variant="line">` and flows to the width of its container (drop it into a sidebar, card, or main column without resizing).

  Internal: tidy `packages/ui/tsconfig.json` to `noEmit: true` and drop dead `outDir`/`declaration`/`sourceMap` options — `tsup` handles all emission, so tsc is typecheck-only.

## 0.8.3 - 2026-02-22

### Patch Changes

- f92e7a7: chore: consolidate monorepo architecture and enable npm trusted publishing

## 0.8.2 - 2026-02-16

### Patch Changes

- 6b73813: Updated package descriptions and metadata to reflect the library now contains 99 components.

## 0.8.1 - 2026-02-16

### Patch Changes

- fa247e6: Phase 16 New Components & Major Refactor:
  - @thesage/ui: Added 7 new components: `StatCard`, `EmptyState`, `Timeline`, `Stepper`, `FileUpload`, `TreeView`, `NotificationCenter`.
  - @thesage/ui: Exported CVA variants for `card`, `sheet`, `label`, and `alert` to enable standalone usage.
  - @thesage/ui: Added `react-dropzone` dependency.
  - @thesage/mcp: Updated component registry to include all 96 components.

## 0.7.0 - 2026-02-16

### Minor Changes

- 13fdfec: @thesage/mcp: Props, subComponents, and example fields added to all 92 components in the registry.
  @thesage/ui: Added .claude/CLAUDE.md to published package files for AI tool discovery.

### Patch Changes

- 13fdfec: Update configuring and ensure CI/CD pipeline consistency.

## 0.6.0 - 2026-02-15

### Minor Changes

- 351cd8e: @thesage/mcp: Props, subComponents, and example fields added to all 92 components in the registry.
  @thesage/ui: Added .claude/CLAUDE.md to published package files for AI tool discovery.

## 0.5.0 - 2026-02-15

### Minor Changes

- 87975ab: @thesage/mcp: Props, subComponents, and example fields added to all 92 components in the registry.
  @thesage/ui: Added .claude/CLAUDE.md to published package files for AI tool discovery.

## 0.3.0 - 2026-02-06

### Minor Changes

- 39a3bcd: # Sage Design Engine v1.0.0-rc.1: Enterprise Readiness

  ## 🚀 React 19 Migration

  - **Unified Architecture:** All 11 packages and applications now run on React 19.2.1.
  - **Modern Patterns:** 146 instances of `forwardRef` migrated to React 19's `ref` as a prop.
  - **Dependencies:** All 26 Radix UI primitives updated to latest versions.

  ## ⚡️ Performance & Optimization

  - **WebGL Vendoring:** Replaced 80KB `ogl` dependency with a 1.1KB custom WebGL implementation (93% reduction).
  - **Subpath Exports:** Created granular entry points for `@thesage/ui/forms`, `/dates`, `/tables`, `/dnd`, and `/webgl`.
  - **Bundle Size:** Core bundle optimized to 146KB (brotli) with strict CI enforcement.

  ## 🛡️ Enterprise Grade

  - **Test Suite:** Added Vitest + Testing Library with 63 tests across critical components.
  - **Security:** 0 vulnerabilities in `@thesage/ui`.
  - **Accessibility:** Critical fixes applied to Breadcrumbs, Customizer, and Code blocks.

  ## 💅 Brand & Documentation

  - **Rebrand:** "Sage UI" is now **Sage Design Engine**.
  - **Theme:** Default theme renamed to **Terra**.
  - **Documentation:** Complete audit of `thesage.dev` with new CLI guides, troubleshooting, and integration docs.

### Patch Changes

- 90cfd09: Update branding references:
  - Rename "Sage" theme to "Terra" in component registry
  - Update MCP documentation to use "Sage Design Engine" product name

## 0.2.1 - 2026-01-30

### Patch Changes

- c41914a: Update branding references:
  - Rename "Sage" theme to "Terra" in component registry
  - Update MCP documentation to use "Sage Design Engine" product name

## 0.2.0 - 2026-01-28

### Minor Changes

- 6be5d61: Refactor: renamed package directory from sds-mcp-server to mcp to align with package scope and updated all internal references.
