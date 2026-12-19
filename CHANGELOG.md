# Changelog

*Component behaviour and its releases. **One change, one changelog — the one that owns the decision**; the system across all seven is written down once, in the [opencosmos root `CHANGELOG.md`](https://github.com/opencosmos-ai/opencosmos/blob/main/CHANGELOG.md#how-this-changelog-relates-to-the-others). A bug found in a consuming app but fixed here is logged **here** in full, and there in a sentence.*


## 2026-12-18

**Calendar: styled again under react-day-picker 9. DatePicker: typed dates, opt in** (`@opencosmos/ui` minor, `@opencosmos/mcp` patch)

- `Calendar` named its parts with react-day-picker 8's class names: `caption`, `nav_button`, `table`, `head_row`, `cell`, `day_selected`. The package has required version 9 since it declared `^9.13.0`, and version 9 reads none of them. Its TypeScript type still accepts them, so nothing failed: the calendar drew unstyled. The weekday headers ran together in one column ("Su" alone, then "MoTuWeThFrSa"), no day looked selected, a range showed nothing, a disabled day looked like any other, and the month arrows sat beside the grid, so they moved up or down whenever a month had a different number of weeks.
- It now uses version 9's slots. The grid is a table again, so each weekday sits over its dates. The arrows are pinned to the top of the calendar. A selected day is filled, a range has filled ends and a band between them, today is outlined and bold, and disabled and outside days are dimmed. The range band uses `secondary`, not `accent`: in Studio, `accent` is a strong blue that looks like a selection.
- Every export and prop is unchanged. A `classNames` key still replaces that slot's default, and a `components` entry now replaces only that part, where before it replaced the chevrons too. An app that styled version 9's slots itself while this was broken keeps its own look.
- `DatePicker` opened on today's month, whatever date it held. It now opens on the chosen date's month, with six rows in every month, so the popover keeps its size, even when it opens above its button.
- **Typed dates.** `allowTyping` adds a text field beside the calendar button. It reads "3/15/2030", "Mar 15, 2030", "Sept 7th, 2030", "15 March 2030" and "2030-03-15". All-number dates are month first, and years are written in full. Typing and picking land on the same local-midnight date in every time zone. An impossible date like Feb 30 is refused with a message ("February 2030 has 28 days, so there is no Feb 30."), never rolled forward to March. While the text isn't a date, `onDateChange` gets `undefined`, not the previous date, and the field's validity keeps a form from submitting. The message appears when the field is left or the form is submitted, never mid-typing, and is tied to the field with `aria-describedby`.
- Also new: `disabledDates`, `id`, `name` (a hidden input with YYYY-MM-DD), `required`, `calendarLabel`, `onValidationChange`, and ARIA label props. Without `allowTyping`, the picker is the same button it was.
- Found in a consuming app on react-day-picker 9.14.0, which had built its own date field around both gaps. This repo now develops against 9.14.0, and the peer range is still `^9.13.0`.

## 2026-12-04

- Studio’s Toaster demo now displays and dismisses a live warning toast. The Sonner docs route opens the same demo, and the examples show how to pair OpenCosmos UI’s `Toaster` with the `sonner` trigger.

## 2026-12-02

**DataTable: headers that sort, rows that open, and a pager, with the parts published** (`@opencosmos/ui` minor, `@opencosmos/mcp` patch, [#92](https://github.com/opencosmos-ai/opencosmos-ui/issues/92))

- `DataTable` was described as sorting, and its headers were plain text: each app wrote its own buttons, and nothing set `aria-sort`. A column with a text `header` and an accessor now sorts on a click. A custom header still draws itself, and `enableSorting: false` turns a column's sorting off.
- A pager replaces Previous and Next: "11–20 of 120," page numbers with gaps, and arrows that keep the focus at either end. A phone shows only the current page between the arrows. A new sort goes back to the first page, and refreshed data leaves you on yours.
- `renderDetails` lets a row open. Its details are as wide as the box around the table, and on a narrow screen its button stays at the edge, so both can be reached in a table that scrolls sideways.
- Also new: `label`, `pageSize`, `initialSorting`, `getRowId`, `getDetailsName`, `empty`, `bordered`, the column options `align`, `hint`, and `className`, and the type `DataTableColumn`.
- **The parts work in a plain `Table`,** with no table library behind them: `TableSortHead`, `TableDetailsToggle`, and `TableDetailsRow`, beside `Table`, and `Pager`, beside `Pagination`, whose own parts are links.
- Its page in the Studio shows a live table. It had been an error page: the preview drew `DataTable` with no columns, which it can't do without.

**Badge: tags for kinds of things, and two more steps of severity** (`@opencosmos/ui` and `@opencosmos/tokens` minor, `@opencosmos/mcp` patch, [#89](https://github.com/opencosmos-ai/opencosmos-ui/issues/89))

- `Badge` had one shape, and every color it had carried a judgment. Beside each other, a column for how serious something is and a column for what it is looked like the same information.
- `shape="tag"` is square and in the code font. `color` takes one of seven new tag colors, `--color-tag-rose` through `--color-tag-mist`, which never mean good or bad. `mono` sets the code font on a pill.
- `caution` and `serious` are new variants, the middle of a four-level scale: info, caution, serious, error. `warning` stays out of it, because each theme has its own, and Volt's is close to `caution` and Speedboat's to `serious`.
- The new colors are the same in every theme. A test holds each one to 4.5:1, as small text on a tint of itself, on the surfaces of all four themes in both modes.

**Select and Input: three fixes for anyone using a keyboard or a screen reader, and lists that open** (`@opencosmos/ui` minor)

- `Select` opened one row tall, whatever it held. Radix sizes the list by letting it fill a flex column. The box `SelectContent` draws around the list wasn't one, so the list stayed at its starting height, the trigger's. It now grows to its options, up to 24rem or the room on the screen, and scrolls past that.
- `Input` and `SelectTrigger` set `outline` and `box-shadow` inline, which beats every class, so their focus ring never showed. They now leave both to their classes, and show the same 2px ring as `Textarea` and `Button`.
- `SelectTrigger`'s `label` was drawn above the menu without belonging to it, so the menu had no name. It's now tied to the trigger.

**Menus inside dialogs: Escape closes one layer at a time** (`@opencosmos/ui` minor)

- The package didn't declare `react-dom` as a peer, though every Radix package under it needs it. npm answered by giving each Radix package its own private copy of the rest, including nine of the code that tracks what's open. A `Select` in a `Sheet` didn't know about the sheet, so Escape closed both, threw away what was typed, and left the page refusing every click.
- With the peer declared, npm installs one copy of each, and about a hundred fewer packages. pnpm already shared them. A test checks that every peer a Radix dependency needs is declared.

**Themes: the code font works** (`@opencosmos/ui` minor)

- `ThemeProvider` set `--font-mono` to `var(--font-mono)` on the root element. A variable that refers to itself is invalid, so it erased the font an app had set there, and code fell back to the body font. The provider now leaves it alone, and `font-mono` has a fallback for apps that don't set one.

**Studio: the Syntax page shows its colors, and the docs run locally again** (`apps/web` only)

- The page built a class name around a placeholder that was never filled in, so its samples had no color. The development server also refuses to parse the CSS that came from it, so `pnpm dev` showed an error on every page.

**Slider: its thumb has a name** (`@opencosmos/ui` and `@opencosmos/mcp` patch)

- `Slider` passed `aria-label` to the element around the thumb. The thumb has `role="slider"` and takes the focus, so screen readers announced a value with no name, and a consuming app couldn't add one through props.
- `aria-label`, `aria-labelledby`, `aria-describedby`, and `aria-valuetext` now go to the thumb. The documented examples name their sliders.

**Header: the phone menu can be closed again. TextField: ids that hold still** (`@opencosmos/ui` patch)

- Below 1024px, `Header`'s menu covers the window at `z-100`, above the header that holds its only close button, so the only way out was to follow a link. The header now rises above the menu while it's open. The `z-index` is inline, because consumers set their own through `className`, as with `sticky top-0 z-40`.
- `TextField` made a random id on every render when it was given none, so server-rendered pages logged a hydration error, and the id behind the label and the helper text changed under assistive technology. It now uses `useId`. `SearchBar` is built on it and gets the same fix.
- Both were found in a consuming app. Regression tests cover both.

## 2026-11-18

**Studio: Next.js 16.4.6, for two `use cache` advisories** (`apps/web` only, no release)

- Next.js 16.4.3 carried two moderate advisories, [GHSA-vc7v-qv4w-wrv8](https://github.com/advisories/GHSA-vc7v-qv4w-wrv8) and [GHSA-mfr8-8qww-v76h](https://github.com/advisories/GHSA-mfr8-8qww-v76h), both fixed in 16.4.5. The Studio uses neither `use cache` nor `unstable_cache()`, so it wasn't exposed.
- `next` and `eslint-config-next` 16.4.3 → 16.4.6. Nothing else in the lockfile moved, and the packages are untouched. The same pass upgraded opencosmos.ai: [opencosmos#245](https://github.com/opencosmos-ai/opencosmos/pull/245).

## 2026-10-27

**Studio: Next.js 16.4.3, for the framework's security fixes and a broken build** (`apps/web` only, no release)

- studio.opencosmos.ai ran Next.js 15.5.12, which carried critical and high advisories: remote code execution in the image optimizer, proxy bypasses, request forgery. 16.4.3 clears them.
- It also fixes a build that had been red in CI since early October. Next 15's Google font loader reads each font file's extension with a regex that returns `null` when Google serves a URL it doesn't expect, and `lib/fonts.ts` crashed the build. 15.5.28, the newest 15.x release, still has that line; Next 16 rewrote the loader. #71 failed the same way on Oct 3.
- Next 16 removed `next lint`, so `apps/web` now lints with `eslint .` against its existing flat config. Next 16 also rewrote `tsconfig.json` (`jsx: react-jsx`, and its dev types path), which it does on every build.
- Builds now use Turbopack, Next 16's default. The packages are untouched. The same audit upgraded opencosmos.ai to 16.4.3: [opencosmos#232](https://github.com/opencosmos-ai/opencosmos/pull/232).

## 2026-09-27

**Play Principles: the ecosystem's games share their foundations** (docs only, no release)

- [docs/games/PLAY-PRINCIPLES.md](docs/games/PLAY-PRINCIPLES.md) sets down twelve principles for designing games that are Lovable by Design, each with a test a maker can run: allies not assets, the ethic felt rather than explained, no engineered compulsion, sustain without extraction, privacy by architecture (collect nothing from children), and the rest.
- The games themselves are private and commercial. What they have learned about *how* to design is not, so it lives here in the commons, per [ADR 0015](docs/decisions/0015-the-commons-for-play-lives-beside-the-design-system.md). DESIGN-PHILOSOPHY now lists the games as expressions of the one mind.


## 2026-08-16

**Button: ghost no longer turns invisible on hover** (`@opencosmos/ui` patch)

- The `ghost` variant was `hover:text-accent-foreground` with no hover surface under it. `accent-foreground` is the colour meant to sit *on* an accent background, so wherever it approaches the page background — Volt Dark has both at `#000000` — a ghost button rendered its label in the background colour and vanished under the cursor. Found on a live page where "Sign in" disappeared on hover.
- `ghost` now hovers to a primary outline and primary text, mirroring `outline` one step quieter: `outline` is bordered at rest and fills primary on hover; `ghost` is bare at rest and outlines primary on hover.
- The transparent border is carried at rest so gaining one on hover never shifts the box; with border-box sizing the fixed variant heights are unchanged.
- Regression test added asserting ghost carries its own visible hover affordance and never re-acquires the unpainted-surface pattern. 158/158 tests pass.

## 2026-06-23

**AppSidebar: overlay on mobile instead of squeezing content** (`@opencosmos/ui` 1.9.1 → 1.10.0)

- Below `768px` the sidebar now floats above content over a tap/Escape-dismiss scrim rather than offsetting it with `margin-left`. Previously, opening the 280px sidebar on a narrow viewport pushed content by the full sidebar width, squeezing it into an unusable sliver.
- `AppSidebarInset` no longer pushes past the collapsed rail on mobile; the open sidebar caps to an overlay width (`min(85vw, 320px)`) and raises above the scrim.
- Added exports: `useIsMobile()`, `APP_SIDEBAR_MOBILE_BREAKPOINT`, `APP_SIDEBAR_WIDTH_MOBILE` — so consumers can mirror the responsive switch for their own fixed chrome.
- Desktop push/resize behavior unchanged. 157/157 tests pass.
- Drive-by: fixed a pre-existing `prefer-const` lint error in `GlowNodeProgram.ts` that was failing the CI lint gate.

## 2026-02-28

**Added GlassSurface to Layout**
- Registered GlassSurface component across all 6 discovery surfaces (library export, docs routing, Studio playground, AI/metadata, SEO, package metadata)
- Five thickness tiers (ultrathin → ultrathick), 10-step tint scale, automatic dark mode inversion
- Fixed CSS import path in globals.css (`../` → `./`)
- Component count: 99 → 100

## 2026-02-23

### Design Token Strategy Improvement

Comprehensive overhaul of the design token pipeline — themed interaction tokens, effect/motion CSS variable injection, Tailwind v4 migration, ThemeProvider type safety, and production bug fixes.

#### Bug Fixes
- **ThemeProvider:** Wrapped debug `console.log` in `process.env.NODE_ENV !== 'production'` guard — no longer ships to production builds
- **ThemeProvider:** Removed `return null` SSR guard — children now render immediately with `globals.css` defaults, eliminating blank flash on first load

#### Themed Interaction Tokens
- **All 4 themes** now have concrete `interactions` objects with per-theme values:
  - **Studio:** Subtle overlay (`#000/#fff`), opacity 0.06, scale 0.98
  - **Terra:** Warm earthy overlay (`#2d2823/#f5f1eb`), opacity 0.07, scale 0.97
  - **Volt:** Electric brand-tinted overlay (`#0066ff/#0099ff`), opacity 0.1, scale 0.96
  - **Speedboat:** Professional overlay (`#000/#fff`), opacity 0.06, scale 0.98
- **Terra:** Refactored from circular CSS variable references to concrete hex values

#### Effect & Motion Token Injection
- **ThemeProvider:** Now injects `--effect-shadow-xl`, `--effect-shadow-2xl` (previously missing)
- **ThemeProvider:** Injects raw blur values (`--blur-sm/md/lg/xl`) for Tailwind `blur-*`/`backdrop-blur-*` utilities
- **ThemeProvider:** Injects `--ease-in`, `--ease-out` alongside existing `--ease-default`/`--ease-spring`
- **ThemeProvider:** Computes and injects `--duration-default`, `--duration-fast` (50%), `--duration-slow` (150%) from theme's `getDuration(motionIntensity)`
- **ThemeProvider:** Subscribes to `motionIntensity` from Customizer store — duration CSS variables update reactively

#### Type Safety
- **ThemeProvider:** Removed all `as any` casts — replaced with typed interfaces (`ThemeTokenColors`, `ThemeTokenEffects`, `InteractionTokens`, `ThemeMotion`, `ThemeModeTokens`)

#### Tailwind v4 Migration
- **Created `packages/ui/src/theme.css`** — v4-native `@theme` block registering all colors, shadows, blurs, fonts, and border radii as Tailwind utilities
- **Animation utilities** now use motion-preference-aware durations: `var(--duration-default)` instead of hardcoded `0.2s`
- **Deleted `packages/ui/tailwind/index.js`** — v3 config replaced by `theme.css`
- **Updated `apps/web/app/globals.css`** — replaced `@config` with `@import` of `theme.css` + `globals.css`, removed 120+ lines of duplicated CSS variables
- **Updated `packages/ui/src/globals.css`** — v4 format (plain CSS instead of `@apply`), added blur/motion/shadow/interaction defaults, primary scale 50-900
- **Package exports:** Added `"./theme.css": "./src/theme.css"` export to `@thesage/ui`

#### Migration Guide
Replace in your app's `globals.css`:
```css
/* Before */
@config "../../../packages/ui/tailwind/index.js";

/* After */
@import "../../../packages/ui/src/theme.css";
@import "../../../packages/ui/src/globals.css";
```

---

## 2026-02-22

### npm Trusted Publishing & Node 24

Replaced token-based npm publishing with OIDC Trusted Publishing. Upgraded CI/CD from Node 20 to Node 24.

- **ci.yml:** Node 20 → 24
- **release.yml:** Node 20 → 24, added `registry-url: https://registry.npmjs.org` for OIDC auth
- **Created `.nvmrc`** pinning Node 24 for local dev consistency
- **Rewrote `docs/CICD-PIPELINE.md`** — removed `NPM_TOKEN` references, added Trusted Publishing setup guide
- **Updated prerequisites** in README.md and CONTRIBUTING.md (Node 20+ → 24+)
- **No `NPM_TOKEN` secret needed** — authentication via GitHub OIDC (`id-token: write` was already configured)
- **One-time manual step required:** Configure Trusted Publishers on npmjs.com for each package (see docs/CICD-PIPELINE.md)

---

## 2026-02-21

### Package Architecture: 8 → 3 Packages

Strategic pruning of npm package inventory. Deleted 5 packages with zero usage across the entire codebase:

- **Deleted:** `@thesage/utils` (placeholder), `@thesage/core` (duplicated by @thesage/ui), `@thesage/hooks` (zero imports), `@thesage/charts` (zero imports)
- **Absorbed:** `@thesage/config` Tailwind preset moved into `packages/ui/tailwind/index.js`
- **Charts section** on thesage.dev now uses local component wrapper + direct recharts imports
- **Remaining:** `@thesage/ui`, `@thesage/tokens`, `@thesage/mcp`

---

## 2026-02-17

### Speedboat Theme (Phase 1)

- **New Theme: Speedboat** — 4th theme added to the design system, mapping SDE's CSS variable architecture to Moloco's Speedboat V2 design tokens.
  - Light mode uses exact Figma-extracted values: accent `#346BEA`, Moloco grey scale, semantic colors (success, warning, error, info).
  - Dark mode derived with appropriate contrast adjustments for all token categories.
  - Typography: Montserrat (headings, 700 weight) + Roboto (body, 400 weight) — matching Moloco brand guidelines.
  - Full token coverage: 37 color properties, 4 blur levels, 5 shadow levels, motion easing, and typography scale.
- **Speedboat is Moloco-internal only.** The theme tokens ship in `@thesage/tokens` as inert data, but Speedboat never appears in any UI unless a consumer explicitly opts in:
  - `CustomizerPanel` defaults to public themes only (Studio, Terra, Volt). Pass `themes={['speedboat']}` to show it.
  - `ThemeProvider` accepts `defaultTheme="speedboat"` to set it on first load.
  - Sage Studio docs site does not expose Speedboat in any theme selector or typography preview.
  - Speedboat removed from the curated `fontThemes` library.
- **New exports:** `PUBLIC_THEME_NAMES` constant and `PublicThemeName` type for consumers that need to iterate only public themes.
- **ThemeProvider enhancements:**
  - Added `defaultTheme` and `defaultMode` props — sets initial theme on first load without overriding persisted user preferences.
  - Added 9 missing CSS variable mappings (`--color-card`, `--color-popover`, `--color-muted`, `--color-destructive`, `--color-input`, and their foreground variants) — benefits all themes.
- **CustomizerPanel enhancements:**
  - Added `themes` prop to control which themes are visible. Defaults to `PUBLIC_THEME_NAMES`.
  - Single-element array (e.g. `['speedboat']`) hides the theme selector entirely, locking to that theme.

### Earlier on 2026-02-17

- **Tailwind v4 Upgrade**: fully migrated to Tailwind CSS v4.0.0 with @tailwindcss/postcss.
- **Visual Verification**: Verified runtime theme switching (Studio, Terra, Volt) and light/dark modes.
- **Clean Up**: Removed deprecated tailwind.config.ts/js files in favor of CSS-native @theme configuration.
- **Utility Updates**: Renamed utilities (shadow-sm -> shadow-xs, rounded-sm -> rounded-xs) to match v4 defaults.
- **Documentation**: Fixed 404 error on "Design Tokens > Foundations" page in Sage Studio.


- Updated all GitHub URLs from `shalomormsby/ecosystem` to `shalomormsby/sage-design-engine` across 32 files
  - Package READMEs (`ui`, `mcp`, `tokens`, `config`, `hooks`, `charts`)
  - Package `.claude/CLAUDE.md` AI context
  - MCP server source (`packages/mcp/src/index.ts` — GitHub link in `get_component` output)
  - Studio app components, layouts, error pages, and navigation
  - Public assets: `llms.txt`, `llms-full.txt`, `ai-plugin.json`, `mcp-server.json`
  - Internal docs: `CLI_COMMANDS.md`, `SAGE_DESIGN_SYSTEM_STRATEGY.md`, `TYPOGRAPHY_SYSTEM_DOCUMENTATION.md`
- Redacted hardcoded local paths (`/Users/shalomormsby/...`) from `plan-to-improve-sde-to-a-plus.md` and `SAGE_DESIGN_SYSTEM_STRATEGY.md`
- Removed portfolio app reference from `plan-to-improve-sde-to-a-plus.md`
- Added `CONTRIBUTING.md` — development guidelines, code standards, and contribution workflow
- Added `.github/PULL_REQUEST_TEMPLATE.md` — checklist for accessibility, theming, and build verification

## 2026-02-16

- Initial repository creation — extracted Sage Design Engine from ecosystem monorepo
- 92 components across 11 functional categories
- 8 published packages: `@thesage/ui`, `@thesage/tokens`, `@thesage/hooks`, `@thesage/charts`, `@thesage/core`, `@thesage/mcp`, `@thesage/utils`, `@thesage/config`
- 3 themes (Studio, Terra, Volt) with light/dark modes
- User-controlled motion system (0-10 scale)
- 156 tests across 30 test files
- CI/CD pipeline with lint, typecheck, test, and size checks
- Sage Studio interactive documentation (thesage.dev)
