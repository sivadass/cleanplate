# Badge variants and theming — design spec

**Status:** Approved (2026-12-13)
**Scope:** Add appearances, shapes, tones, a dot or icon indicator, a disabled state, and `--cp-badge-*` theme tokens to `Badge`. Primitive only.
**Source:** Badge variant sheet (dark background mock), existing `Badge` analysis.

---

## 1. Summary

`Badge` today has one look: white text on a solid fill, 4px radius, five variants. This change splits the look into independent props, so any tone works with any appearance and shape, and each tone can be rethemed from one CSS variable.

**Implementation approach:** `variant` stays the tone. New `appearance` and `shape` props pick how the tone is painted. SCSS derives every color from the tone's base token, with optional per-role overrides.

---

## 2. Goals and non-goals

### In scope

- `appearance`: `outline`, `subtle`, `strong`, `solid`, `gradient`, `bordered`.
- `shape`: `rounded`, `pill`.
- Two new tones: `promo` (pink) and `discovery` (purple).
- `warning` changes from orange to amber.
- `hasDot` and `prefixIcon` indicators.
- `isDisabled`.
- `--cp-badge-*` tokens.
- HTML prototype, html-to-jsx manifest and fixtures, docs, Storybook, unit and visual tests.

### Out of scope

| Item | Notes |
|------|--------|
| Dark theme preset | The library has no dark theme. Defaults are tuned for light backgrounds; tokens let an app supply dark values |
| Size scale | The mock shows one size |
| Click, dismiss, selection | Selection belongs to `Pills` |
| Arbitrary `color` prop | Theme through tokens |
| `orange` tone | Shown in the mock; dropped, `warning` (amber) covers it |

---

## 3. Public API

```ts
type BadgeVariant =
  | "default" | "info" | "success" | "warning" | "error"
  | "promo" | "discovery";

type BadgeAppearance =
  | "outline" | "subtle" | "strong" | "solid" | "gradient" | "bordered";

type BadgeShape = "rounded" | "pill";

interface BadgeProps {
  label?: string;
  variant?: BadgeVariant;          // default "default"
  appearance?: BadgeAppearance;    // default "solid"
  shape?: BadgeShape;              // default "rounded"
  hasDot?: boolean;                // default false
  prefixIcon?: MaterialIconName;   // same name as Button
  isDisabled?: boolean;            // default false
  className?: string;
}
```

```jsx
<Badge label="Label" variant="success" appearance="outline" shape="pill" />
<Badge label="Label" variant="discovery" appearance="gradient" shape="pill" />
<Badge label="Passed" variant="success" appearance="bordered" prefixIcon="check_circle" />
<Badge label="Pending" variant="warning" appearance="subtle" hasDot />
<Badge label="Archived" isDisabled />
```

Rules:

- If both `prefixIcon` and `hasDot` are set, the icon is shown.
- The indicator is decorative (`aria-hidden`). The label must carry the meaning, so status is never shown by color alone.
- `isDisabled` is visual and overrides the tone colors. Badge is not interactive.

---

## 4. Visual spec

### Appearances

| Appearance | Background | Text | Border | Indicator |
|---|---|---|---|---|
| `outline` | transparent | tone foreground | tone border | tone |
| `subtle` | light tint | tone foreground | none | tone |
| `strong` | deep shade | on-strong (white) | none | inherits text |
| `solid` | tone solid fill | on-solid | none | inherits text |
| `gradient` | top to bottom, two tone stops | on-solid | none | inherits text |
| `bordered` | transparent | neutral | neutral | tone |

### Metrics

Estimated from the mock, read as a 2x export. Confirm against the source design.

| | `rounded` | `pill` |
|---|---|---|
| Height | 24px | 24px |
| Radius | 4px | 999px |
| Side padding | 8px | 10px |

Label is 13px. Icon is 16px, dot is 6px, gap to label is 6px. `max-width` stays 300px, and a long label truncates with an ellipsis.

---

## 5. Theming

### Tokens

`<tone>` is any `BadgeVariant`.

| Token | Purpose | Derived from base when unset |
|---|---|---|
| `--cp-badge-<tone>-color` | Base. The one value most themes set | — |
| `--cp-badge-<tone>-fg` | Text on `outline` and `subtle` | darkened base |
| `--cp-badge-<tone>-border` | `outline` border | base mixed with transparent |
| `--cp-badge-<tone>-subtle-bg` | `subtle` fill | light tint |
| `--cp-badge-<tone>-strong-bg` | `strong` fill | deep shade |
| `--cp-badge-<tone>-solid-bg` | `solid` fill | base, darkened until white text passes |
| `--cp-badge-<tone>-on-solid` | Text on `solid` and `gradient` | white, except `warning` (dark) |
| `--cp-badge-<tone>-gradient-from` / `-to` | Gradient stops | lighter and darker base |

Shared: `--cp-badge-height`, `--cp-badge-radius`, `--cp-badge-pill-radius`, `--cp-badge-font-size`.

Base defaults:

| Tone | Base |
|---|---|
| `default` | `var(--gray-500)` |
| `info` | `var(--info)` |
| `success` | `var(--success)` |
| `warning` | amber, `#ffc53d` (proposed) |
| `error` | `var(--error)` |
| `promo` | `#e93d82`, pink (proposed) |
| `discovery` | `#8e4ec6`, purple (proposed) |

### Override behavior

Do **not** declare derived tokens on `:root`. A `:root` value that references the base is resolved there, so overriding the base on a wrapper would not update it. Put the derivation in the component rule as a `var()` fallback:

```scss
.cp-badge--success {
  --_base: var(--cp-badge-success-color, var(--success));
  --_fg: var(--cp-badge-success-fg, color-mix(in srgb, var(--_base) 70%, black));
}
```

Appearance classes read only the private `--_*` variables, so there is one rule per tone plus one per appearance, not one per combination.

This lets one line retheme a tone, globally or for a subtree:

```css
.billing-page {
  --cp-badge-success-color: #0d9488;
}
```

Public tokens are listed in `docs/Badge.md`. `tokens.css` and `reset.scss` need no derived entries.

---

## 6. Markup, prototype

Root changes from `<p>` to `<span>`, so a badge is valid inside text.

Classes, always present: `cp-badge`, `cp-badge--<variant>`, `cp-badge--<appearance>`, `cp-badge--<shape>`. Conditional: `cp-badge--disabled`. Children: `cp-badge__dot` or `cp-badge__icon`, then `cp-badge__label` (needed for the ellipsis). The converter drops these children and takes `label` from `data-cp-label`, or from the label text when the attribute is absent.

Non-default props emit `data-cp-appearance`, `data-cp-shape`, `data-cp-has-dot`, `data-cp-prefix-icon`, `data-cp-is-disabled`. The converter maps them to props.

```html
<span
  data-cp="Badge"
  data-cp-label="Passed"
  data-cp-variant="success"
  data-cp-appearance="bordered"
  data-cp-prefix-icon="check_circle"
  class="cp-badge cp-badge--success cp-badge--bordered cp-badge--rounded"
>
  <span class="cp-icon cp-badge__icon" aria-hidden="true">check_circle</span>
  <span class="cp-badge__label">Passed</span>
</span>
```

```jsx
<Badge label="Passed" variant="success" appearance="bordered" prefixIcon="check_circle" />
```

---

## 7. Docs and tests

**Docs:** `docs/Badge.md` (props, token table, a theming example, a dark override example, HTML recipes), Storybook stories and MDX, `llms.txt`, `docs/html/kit.html`, `docs/MIGRATION-v1.md`.

**Unit tests:** classes for every variant, appearance and shape; root is a `span`; indicator precedence; indicator is `aria-hidden`; disabled class; prototype attributes omit defaults.

**Converter:** fixtures for indicator HTML to props; an illegal appearance fails.

**Visual:** a Storybook matrix of tone by appearance by shape, plus disabled, and one story that overrides tokens on a wrapper.

**Contrast:** text must reach 4.5:1 for every tone and appearance with default tokens, including both gradient stops. Adjust the derivation where it does not.

---

## 8. Compatibility

`Statistic` composes `Badge` and keeps working, since the existing variant names remain.

| Before | After |
|--------|--------|
| Root `<p>` | `<span>`; selectors such as `p.cp-badge` stop matching |
| `warning` is orange | `warning` is amber with dark text |
| No fixed height | 24px |
| White text on every variant | Dark text on `warning`; solid shades may darken to meet contrast |

---

## 9. Decisions

1. **Contrast over exact match.** Text reaches 4.5:1 with default tokens, so some fills are darker than the mock.
2. **Filled icons.** Not forced. Icons are filled only if the app loads the Material Symbols `FILL` axis; `docs/Badge.md` says how.
3. **Dark theme.** No preset ships. `docs/Badge.md` shows a dark override example.
