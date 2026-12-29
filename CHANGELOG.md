# Changelog

## [Unreleased]

### Added

- **`SplitButton`:** new component, a primary button joined to a menu of related actions (`items`, `onMenuSelect`). See `docs/SplitButton.md`.
- **`Alert`:** `primaryAction` and `secondaryAction` props (`{ label, onClick }`), inline with the message on wide screens and stacked at full width on small ones. See `docs/Alert.md`.
- **`FormControls.Input`:** `type="password"` now shows an eye button that reveals / hides the value (`showPasswordToggle`, default `true`; set `false` for a plain masked field). The button is `data-testid="{dataTestId}-toggle"` and uses the new public classes `cp-input-password-wrapper`, `cp-input-password-control` and `cp-input-password-toggle`. While the toggle is shown, `prefix` / `suffix` are ignored. The field re-masks when disabled and when its form submits.

### Changed

- **`Alert`:** message text and icon are a darker shade of each variant color, for contrast. This changes how existing alerts look.

### Fixed

- **`Alert`:** no longer shows a pointer cursor over the whole alert, and the close button is labelled "Dismiss". The variant icon is hidden from screen readers.
- **HTML converter:** markup inside `data-cp="Alert"` is no longer emitted as children; the message is read from it when `data-cp-message` is absent.
- **`FormControls.Input`:** `aria-describedby` no longer points at `prefix` / `suffix` ids that aren't rendered (`type="search"`, or a password field with the toggle).

---

## [1.0.0] - 2026-12-26

**First stable release.** Install with `npm install cleanplate`. Upgrading from a beta? Read [`docs/MIGRATION-v1.md`](docs/MIGRATION-v1.md).

### Changed

- **`Badge`:** root is a `<span>` (was `<p>`), height is 24px, `warning` is amber with dark text, and some solid fills are darker to meet contrast. See `docs/MIGRATION-v1.md`.

### Added

- **`Badge`:** `appearance` and `shape` props, `promo` and `discovery` tones, `hasDot`, `prefixIcon`, `isDisabled`, and `--cp-badge-*` theme tokens. See `docs/Badge.md`.
- **`FeedbackState`:** new `success` variant, and an animated SVG backdrop behind `icon` that changes per variant (`empty`, `error`, `success`). The animation plays once on mount and is disabled under `prefers-reduced-motion`. Icon sizes are now 54 / 60 / 72px (small / medium / large) with a softened tone. See `docs/FeedbackState.md`.
- **`FormControls.Time`:** time picker with scroll columns (hour, minute, optional seconds, AM/PM). `value` / `defaultValue` are 24-hour `"HH:mm"` / `"HH:mm:ss"` strings or `null`; `onChange` fires on every pick. Props: `use12Hours`, `showSeconds`, `minuteStep`, `secondStep`, `clearable`, `readOnly`, `name`. Exports `TimeProps`. See `docs/FormControls.md`.
- **`Header`:** `onLogoClick` prop. When set, the `logoUrl` image renders as a button, so apps (including `AppShell` through `header` props) can navigate home from the logo. See `docs/Header.md`.
- **`Header`:** `sticky` prop (`position: sticky`, `top: 0`, opaque background; override with `--cp-header-sticky-bg`). The mobile menu overlay and drawer use the drawer z-index tokens so they paint above a sticky header.
- **`AppShell`:** `stickyHeader` (defaults to `header.sticky`) and `stickySidebar` (defaults to `stickyHeader`). The sticky sidebar sits below the measured header height and scrolls on its own. The sidebar also accepts `groups`, `animated`, `collapsedGroups`, and `onGroupToggle`, and shares collapse state between sidebar and mobile drawer. See `docs/AppShell.md`.
- **`MenuList`:** `groups` prop for labeled sections. Groups can be collapsible, with `defaultCollapsed`, controlled `collapsedGroups`, and `onGroupToggle`; the group holding `activeItem` stays expanded. `animated` turns off the entrance and collapse animation; the stagger skips collapsed groups and is capped at 800ms. Exports `MenuListGroup`. See `docs/MenuList.md`.

### Fixed

- **HTML prototype round-trip:** `data-cp` output now emits `"false"` for booleans whose default is `true`, so explicit overrides survive HTML → JSX conversion.

---

## [1.0.0-beta.0] - 2026-08-16

**Beta release** — public CSS, HTML → React bridge, and agent docs. API and class names may still change before `1.0.0` stable. Pin this semver exactly if you adopt it (`cleanplate@1.0.0-beta.0`).

### Breaking

- **Public CSS (1.0):** CSS Modules no longer append hash suffixes. All component classes are stable `cp-*` names in `dist/index.css`. See [`docs/MIGRATION-v1.md`](docs/MIGRATION-v1.md).
- **Spacing props:** `margin`, `padding`, and `gap` use **suffix-only** values (`"0"`, `"b-2"`, `"4"`). Prefixed values like `"m-0"` or `"p-4"` are invalid.
- **`Statistic`:** `valueTone` replaced by `tone` (`neutral` | `success` | `warning` | `danger` | `muted`).
- **`FormControls.Date`:** calendar date picker replaces three-dropdown field. `value` / `defaultValue` are `Date | null`; `onChange` is `(date: Date | null) => void`.

### Added

- **`dist/tokens.css`** — design tokens for Paper / HTML prototype sync (`--space-*`, colors, radii).
- **HTML → JSX CLI** — `npm run html-to-jsx -- recipe.html` (also `cleanplate-html-to-jsx` bin). Mechanical conversion from `data-cp` HTML recipes; hard-fails on unknown props/enums.
- **HTML prototype recipes** in `docs/*.md` — Tier 1–4 components with `## HTML prototype` sections and fixtures under `src/html-to-jsx/fixtures/`.
- **Agent skills** — `skills/cleanplate-html-prototype/` and `skills/cleanplate-html-to-react/`.
- **`docs/html/kit.html`** — v1 primitive sticker sheet for design agents.
- **Opt-in `data-cp` attributes** — `CleanPlatePrototypeAttributes` provider (default off; Storybook preview enables for docs).
- **`Drawer`**, **`FeedbackState`**, **`Statistic`**, **`FormControls.SegmentedControl`** (see prior unreleased notes below).

### Migration

- Read [`docs/MIGRATION-v1.md`](docs/MIGRATION-v1.md) for hashed-class removal, spacing suffixes, and prototype workflow.
- HTML prototypes: load `cleanplate/dist/index.css` + `dist/tokens.css`; convert with CLI — do not hand-write JSX from HTML.

---

## [1.0.0-beta.6] - 2026-09-29

Pin this semver exactly if you adopt it (`cleanplate@1.0.0-beta.6`).

### Breaking

- **Button sizes:** `small` is 32px (was 24px). `medium` (default) is 44px (was 50px) and no longer has `min-width: 96px`. `variant="icon"` is a square at the size height, not a circle. New `large` is 52px. See `docs/Button.md`.
- **Form control sizes:** Boxed fields (`Input`, `TextArea`, `Select`, `Date`, `ColorPicker`, `Stepper`, `SegmentedControl`, `File` button) share `size` (`small` 32 / `medium` 44 default / `large` 52). Default field height remaps 50px → 44px so it aligns with `Button` medium. `SegmentedControl` `small` remaps 40px → 32px; `medium` 50px → 44px; new `large` is 52px. Checkbox, Radio, Toggle, and File card are unchanged. See `docs/FormControls.md`.
- **Shared size tokens:** Button and boxed fields use `--cp-form-control-height-small|medium|large` and `--cp-form-control-radius-small|medium|large`. `--cp-button-height-*`, `--cp-form-control-radius` (single token), and font / pad-x / icon / textarea-min tokens are removed from `:root`.
- **Typography type scale:** Headings remap 60/50/40/30/24/18 → **48/32/24/20/16/14**. `small` is **12px** (was 14px). Heading line-height is no longer `1`. Public tokens `--cp-font-family`, `--cp-font-size-*`, `--cp-font-leading-*`, `--cp-font-tracking-*`, `--cp-font-weight-*`. `--font-family` is renamed to `--cp-font-family`. Class names unchanged. See `docs/Typography.md`.
- **PageHeader layout:** The row no longer wraps. Title and subtitle are one line and ellipsize. Root `margin` defaults to `b-4` (16px below the header). Below 600px the actions column reserves room for the icon buttons. See `docs/PageHeader.md`.

### Added

- **FilterBar:** Controlled search, select, multi-select, and date-range fields for filtering a table. Bar fields update immediately. Drawer fields apply on Apply. See `docs/FilterBar.md`.
- **Button `prefixIcon` / `suffixIcon`:** Material Symbol names; Button owns glyph size (16 / 20 / 24) and asymmetric padding.
- **FormControls `size`:** `small` | `medium` | `large` on boxed fields. Public tokens `--cp-form-control-height-small|medium|large` and `--cp-form-control-radius-small|medium|large` (shared with Button). Wrapper class `cp-form-field--small|medium|large`.
- **Pagination small chrome:** Page buttons and the rows-per-page Select use Button / Select `small` (32px). The select trigger is no longer 36px.
- **PageHeader `primaryCta` config:** `PageHeaderCtaConfig` (`label`, `onClick`, `icon`, `variant`, `size`, `desktop`, `mobile`). Wider than 600px the button is labeled and `icon` is a prefix. Up to 600px a resolved icon becomes an icon button. Both buttons are rendered; CSS shows one, so server HTML matches the client. A React element `primaryCta` still renders unchanged. Types: `PageHeaderCtaConfig`, `PageHeaderCtaView`, `PageHeaderMargin`.
- **Storybook templates:** Login, Register, CRUD, Dashboard, and Settings under `templates/`. Reference compositions, not package exports. See `docs/Templates.md`. The stories use `react-hook-form` as a dev dependency; it is not a CleanPlate dependency.

### Changed

- **Published package contents:** The tarball ships `dist` (JS, CSS, `tokens.css`, component `.d.ts`), `docs/*.md`, `llms.txt`, `AGENTS.md`, and `CHANGELOG.md`. It does not ship build `scripts/`, `src/`, skills, `docs/html/`, `docs/superpowers/`, the internal pre-task checklist, declaration maps, or test, story, and converter types. HTML → JSX conversion stays `npm run html-to-jsx` in this repository.
- **Typography `align`:** `center` and `right` set `display: block` so alignment applies to inline elements (`span`, `small`).
- **Table pagination spacing:** The built-in pagination bar uses `margin-top: var(--space-4)` (16px; was 24px) and no horizontal padding.
