# Badge variants and theming Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `Badge` supports seven tones, six appearances, two shapes, a dot or icon indicator and a disabled state, all themeable through `--cp-badge-*` variables.

**Architecture:** Tone classes set private `--_*` variables from public tokens with derived fallbacks. Appearance classes read only those variables. The component adds classes and two optional child spans.

**Tech Stack:** React, TypeScript, SCSS modules, Vitest, Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-13-badge-variants-design.md`

## Global Constraints

- Tones: `default`, `info`, `success`, `warning`, `error`, `promo`, `discovery`. No `orange`.
- Defaults: `variant="default"`, `appearance="solid"`, `shape="rounded"`.
- `warning` is amber `#ffc53d` with dark text. The global `--warning` and `--orange` tokens do not change.
- Do not declare `--cp-badge-*` on `:root`. Use `var()` fallbacks in the component.
- Text contrast is at least 4.5:1 with default tokens (disabled excepted).
- Every class the component sets must have a rule in the SCSS: the Rollup build drops names with no rule.
- Work on a branch, not `main`.

---

### Task 1: Tones, appearances, shapes

**Files:**
- Modify: `src/components/badge/Badge.tsx`, `Badge.module.scss`, `index.ts`, `Badge.test.tsx`
- Create: `src/components/badge/Badge.styles.test.ts`

**Interfaces:**
- Produces: `BadgeVariant`, `BadgeAppearance`, `BadgeShape`; classes `cp-badge--<variant|appearance|shape>`, `cp-badge__label`.

- [ ] **Step 1: Write the failing tests**

Add to `Badge.test.tsx`. The label now sits in an inner span, so query the root with `container.firstElementChild`, and update the two existing tests the same way.

```tsx
it.each(["default", "info", "success", "warning", "error", "promo", "discovery"] as const)(
  "sets the %s tone class",
  (variant) => {
    const { container } = render(<Badge label="x" variant={variant} />);
    expectPublicClass(container.firstElementChild!, `cp-badge--${variant}`);
  },
);

it.each(["outline", "subtle", "strong", "solid", "gradient", "bordered"] as const)(
  "sets the %s appearance class",
  (appearance) => {
    const { container } = render(<Badge label="x" appearance={appearance} />);
    expectPublicClass(container.firstElementChild!, `cp-badge--${appearance}`);
  },
);

it("renders a span, solid and rounded by default, with pill opt-in", () => {
  const { container, rerender } = render(<Badge label="x" />);
  const root = () => container.firstElementChild!;
  expect(root().tagName).toBe("SPAN");
  expectPublicClass(root(), "cp-badge--solid");
  expectPublicClass(root(), "cp-badge--rounded");
  rerender(<Badge label="x" shape="pill" />);
  expectPublicClass(root(), "cp-badge--pill");
});
```

Create `Badge.styles.test.ts`:

```ts
import { compile } from "sass";
import { describe, expect, it } from "vitest";

const css = compile("src/components/badge/Badge.module.scss").css;

describe("Badge styles", () => {
  it.each([
    "default", "info", "success", "warning", "error", "promo", "discovery",
    "outline", "subtle", "strong", "solid", "gradient", "bordered",
    "rounded", "pill",
  ])("has a rule for cp-badge--%s", (name) => {
    expect(css).toContain(`.cp-badge--${name}`);
  });

  it("lets every tone be rethemed from its base token", () => {
    for (const tone of ["default", "info", "success", "warning", "error", "promo", "discovery"]) {
      expect(css).toContain(`var(--cp-badge-${tone}-color,`);
    }
    expect(css).not.toContain(":root");
  });
});
```

- [ ] **Step 2: Run** `npx vitest run src/components/badge` — expected: FAIL.

- [ ] **Step 3: Replace `Badge.module.scss`**

The percentages were checked for contrast in sRGB. `solid` is the share of base mixed with black; `fg` is the same for text on light backgrounds.

```scss
$tones: (
  default: (base: var(--gray-500), solid: 100%, to: 80%, fg: 95%),
  info: (base: var(--info), solid: 80%, to: 60%, fg: 75%),
  success: (base: var(--success), solid: 80%, to: 60%, fg: 70%),
  warning: (base: #ffc53d, solid: 100%, to: 85%, fg: 55%),
  error: (base: var(--error), solid: 90%, to: 70%, fg: 80%),
  promo: (base: #e93d82, solid: 90%, to: 70%, fg: 80%),
  discovery: (base: #8e4ec6, solid: 100%, to: 80%, fg: 95%),
);

.cp-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  box-sizing: border-box;
  height: var(--cp-badge-height, 24px);
  max-width: 300px;
  border: 1px solid transparent;
  font-family: inherit;
  font-size: var(--cp-badge-font-size, 13px);
  line-height: 1;
  white-space: nowrap;
  vertical-align: middle;
}

@each $tone, $t in $tones {
  .cp-badge--#{$tone} {
    --_base: var(--cp-badge-#{$tone}-color, #{map-get($t, base)});
    --_fg: var(--cp-badge-#{$tone}-fg, color-mix(in srgb, var(--_base) #{map-get($t, fg)}, black));
    --_border: var(--cp-badge-#{$tone}-border, color-mix(in srgb, var(--_base) 45%, transparent));
    --_subtle: var(--cp-badge-#{$tone}-subtle-bg, color-mix(in srgb, var(--_base) 12%, white));
    --_strong: var(--cp-badge-#{$tone}-strong-bg, color-mix(in srgb, var(--_base) 55%, black));
    --_solid: var(--cp-badge-#{$tone}-solid-bg, color-mix(in srgb, var(--_base) #{map-get($t, solid)}, black));

    @if $tone == warning {
      --_on-solid: var(--cp-badge-#{$tone}-on-solid, var(--black));
      --_from: var(--cp-badge-#{$tone}-gradient-from, color-mix(in srgb, var(--_base) 70%, white));
    } @else {
      --_on-solid: var(--cp-badge-#{$tone}-on-solid, var(--white));
      --_from: var(--cp-badge-#{$tone}-gradient-from, var(--_solid));
    }

    --_to: var(--cp-badge-#{$tone}-gradient-to, color-mix(in srgb, var(--_base) #{map-get($t, to)}, black));
  }
}

.cp-badge.cp-badge--rounded {
  padding: 0 8px;
  border-radius: var(--cp-badge-radius, var(--radius-small));
}

.cp-badge.cp-badge--pill {
  padding: 0 10px;
  border-radius: var(--cp-badge-pill-radius, 999px);
}

.cp-badge.cp-badge--outline {
  background: transparent;
  color: var(--_fg);
  border-color: var(--_border);
}

.cp-badge.cp-badge--subtle {
  background: var(--_subtle);
  color: var(--_fg);
}

.cp-badge.cp-badge--strong {
  background: var(--_strong);
  color: var(--white);
}

.cp-badge.cp-badge--solid {
  background: var(--_solid);
  color: var(--_on-solid);
}

.cp-badge.cp-badge--gradient {
  background: linear-gradient(to bottom, var(--_from), var(--_to));
  color: var(--_on-solid);
}

.cp-badge.cp-badge--bordered {
  background: transparent;
  color: var(--text-subtle);
  border-color: var(--gray-200);
}

.cp-badge__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.5;
}
```

- [ ] **Step 4: Update `Badge.tsx`**

```tsx
export type BadgeVariant =
  | "default" | "info" | "warning" | "error" | "success" | "promo" | "discovery";
export type BadgeAppearance =
  | "outline" | "subtle" | "strong" | "solid" | "gradient" | "bordered";
export type BadgeShape = "rounded" | "pill";
```

Add `appearance = "solid"` and `shape = "rounded"` to the props (with doc comments), then:

```tsx
const dataCp = emitDataCp(
  prototypeEnabled,
  "Badge",
  { label, variant, appearance, shape },
  { variant: "default", appearance: "solid", shape: "rounded", label: undefined },
);
const badgeClasses = getClassNames(
  styles["cp-badge"],
  styles[`cp-badge--${variant}`],
  styles[`cp-badge--${appearance}`],
  styles[`cp-badge--${shape}`],
  className,
);

return (
  <span {...dataCp} className={badgeClasses}>
    <span className={styles["cp-badge__label"]}>{label}</span>
  </span>
);
```

Export `BadgeAppearance` and `BadgeShape` from `index.ts`, and add them wherever `src/index.d.ts` lists Badge types.

- [ ] **Step 5: Run** `npx vitest run src/components && npm run type-check` — expected: PASS. `Statistic` tests must still pass.
- [ ] **Step 6: Commit** `feat(badge): add tones, appearances and shapes`

---

### Task 2: Indicator and disabled state

**Files:** `Badge.tsx`, `Badge.module.scss`, `Badge.test.tsx`, `Badge.styles.test.ts`

**Interfaces:**
- Consumes: the `--_base` variable from Task 1.
- Produces: `hasDot`, `prefixIcon`, `isDisabled`; classes `cp-badge__dot`, `cp-badge__icon`, `cp-badge--disabled`.

- [ ] **Step 1: Write the failing tests**

```tsx
it("shows a hidden dot", () => {
  const { container } = render(<Badge label="x" hasDot />);
  expect(container.querySelector(".cp-badge__dot")).toHaveAttribute("aria-hidden", "true");
});

it("prefers the icon over the dot", () => {
  const { container } = render(<Badge label="x" hasDot prefixIcon="check_circle" />);
  expect(container.querySelector(".cp-badge__icon")).toHaveAttribute("aria-hidden", "true");
  expect(container.querySelector(".cp-badge__dot")).toBeNull();
});

it("sets the disabled class", () => {
  const { container } = render(<Badge label="x" isDisabled />);
  expectPublicClass(container.firstElementChild!, "cp-badge--disabled");
});
```

In `Badge.styles.test.ts`, add `disabled` to the class list and assert `.cp-badge__dot` and `.cp-badge__icon` exist.

- [ ] **Step 2: Run** `npx vitest run src/components/badge` — expected: FAIL.

- [ ] **Step 3: Append to `Badge.module.scss`** (order matters: disabled comes after the appearances)

```scss
.cp-badge__dot {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: var(--radius-round);
  background: currentColor;
}

// Three classes, to beat .cp-icon.cp-icon--medium (24px).
.cp-badge .cp-badge__icon:global(.cp-icon) {
  flex: none;
  font-size: 16px;
  font-variation-settings: "FILL" 1;
}

.cp-badge--outline,
.cp-badge--subtle,
.cp-badge--bordered {
  .cp-badge__dot,
  .cp-badge__icon:global(.cp-icon) {
    color: var(--_base);
  }
}

.cp-badge.cp-badge--disabled {
  background: var(--gray-100);
  color: var(--gray-400);

  .cp-badge__dot,
  .cp-badge__icon:global(.cp-icon) {
    color: inherit;
  }

  &.cp-badge--outline,
  &.cp-badge--bordered {
    background: transparent;
    border-color: var(--gray-200);
  }
}
```

`:global` is CSS modules syntax; plain `sass` passes it through. Confirm the built `dist/index.css` contains `.cp-badge__icon.cp-icon`. If the Rollup build keeps `:global`, drop the wrapper: scoped names are already `[local]`.

- [ ] **Step 4: Update `Badge.tsx`**

Import `Icon` from `../icon` and `MaterialIconName` from `../icon/material-icon-names`. Add the three props, extend `emitDataCp` with `hasDot` (default `false`), `prefixIcon` (default `undefined`) and `isDisabled` (default `false`), add `isDisabled && styles["cp-badge--disabled"]` to the classes, and render before the label:

```tsx
{prefixIcon ? (
  <Icon name={prefixIcon} className={styles["cp-badge__icon"]} aria-hidden="true" />
) : hasDot ? (
  <span className={styles["cp-badge__dot"]} aria-hidden="true" />
) : null}
```

- [ ] **Step 5: Run** `npx vitest run && npm run type-check` — expected: PASS.
- [ ] **Step 6: Commit** `feat(badge): add indicator and disabled state`

---

### Task 3: HTML prototype and converter

**Files:** `src/html-to-jsx/component-manifest.json`, `convert.ts`, `convert.test.ts`, `fixtures/badge.playground.{html,jsx}`, `docs/html/kit.html`

- [ ] **Step 1: Write the failing tests** in `convert.test.ts`

```ts
it("maps Badge props and drops painted children", () => {
  const { jsx } = convertHtmlToJsx(
    `<span data-cp="Badge" data-cp-label="Passed" data-cp-variant="success" data-cp-appearance="bordered" data-cp-prefix-icon="check_circle"><span class="cp-icon cp-badge__icon">check_circle</span><span class="cp-badge__label">Passed</span></span>`,
    manifest,
  );
  expect(jsx).toBe(
    '<Badge label="Passed" variant="success" appearance="bordered" prefixIcon="check_circle" />',
  );
});

it("reads a Badge label from its text when the attribute is absent", () => {
  const { jsx } = convertHtmlToJsx(
    `<span data-cp="Badge"><span class="cp-badge__dot"></span><span class="cp-badge__label">New</span></span>`,
    manifest,
  );
  expect(jsx).toBe('<Badge label="New" />');
});

it("rejects an illegal Badge appearance", () => {
  expect(() =>
    convertHtmlToJsx(`<span data-cp="Badge" data-cp-appearance="glass"></span>`, manifest),
  ).toThrow(/appearance/);
});
```

- [ ] **Step 2: Run** `npx vitest run src/html-to-jsx` — expected: FAIL.

- [ ] **Step 3: Extend the manifest `Badge` props**

```json
"variant": { "type": "enum", "values": ["default", "info", "warning", "error", "success", "promo", "discovery"], "default": "default" },
"appearance": { "type": "enum", "values": ["outline", "subtle", "strong", "solid", "gradient", "bordered"], "default": "solid" },
"shape": { "type": "enum", "values": ["rounded", "pill"], "default": "rounded" },
"hasDot": { "type": "boolean", "default": false },
"prefixIcon": { "type": "string" },
"isDisabled": { "type": "boolean", "default": false }
```

- [ ] **Step 4: Handle Badge in `convertTaggedComponent`**, after `propStrings` is built:

```ts
if (componentName === "Badge") {
  if (!props.label) {
    const text = $(element as never)
      .clone()
      .find(".cp-badge__icon, .cp-badge__dot")
      .remove()
      .end()
      .text()
      .trim();
    if (text) {
      propStrings.unshift(formatJsxProp("label", text));
    }
  }
  return formatOpeningTag(entry.exportName, propStrings, true);
}
```

- [ ] **Step 5: Update the fixture and kit.** The fixture HTML becomes a `<span>` with `cp-badge cp-badge--info cp-badge--solid cp-badge--rounded` and a `cp-badge__label` child; the expected JSX is unchanged. In `#kit-row-badge`, use the same markup and add one `bordered` badge with an icon.
- [ ] **Step 6: Run** `npx vitest run` — expected: PASS.
- [ ] **Step 7: Commit** `feat(badge): support new props in html-to-jsx`

---

### Task 4: Docs and stories

**Files:** `docs/Badge.md`, `src/stories/badge/badge.stories.tsx`, `badge.docs.mdx`, `llms.txt`, `docs/MIGRATION-v1.md`, `CHANGELOG.md`

- [ ] **Step 1: `docs/Badge.md`** — new props table and types; the token table from spec section 5; the `## HTML prototype` recipe from spec section 6; "label must carry the meaning". Add these two examples:

```css
/* Retheme one tone, anywhere */
.billing-page {
  --cp-badge-success-color: #0d9488;
}

/* Dark surface: light text and dark tint */
.dark .cp-badge {
  --cp-badge-success-fg: #71d083;
  --cp-badge-success-subtle-bg: #132d1a;
}
```

For filled icons, say to load the font with `FILL@0..1`, for example `Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0..1,0`.

- [ ] **Step 2: Stories** — keep `Default`; add `Matrix` (every tone × appearance, in both shapes), `Indicators`, `Disabled` and `Themed` (the override above on a wrapper).
- [ ] **Step 3: MDX and `llms.txt`** — replace the "five variants" and "white text" statements; add a `### Badge Component` entry to `llms.txt`.
- [ ] **Step 4: Migration and changelog** — the four rows from spec section 8, and an `### Added` entry under `[Unreleased]`.
- [ ] **Step 5: Run** `npx vitest run` (docs contract) — expected: PASS.
- [ ] **Step 6: Commit** `docs(badge): document variants and theming`

---

### Task 5: Visual and contrast verification

- [ ] **Step 1: Build** `npm run build-package && npm run build-storybook`
- [ ] **Step 2: Check contrast** in Storybook `Matrix`: every tone and appearance, including both gradient ends, is at least 4.5:1. Adjust the SCSS percentages if not.
- [ ] **Step 3: Check the built output** — every `cp-badge` class is in `dist/index.css`, and the icon renders at 16px.
- [ ] **Step 4: Update baselines on Linux** (the committed snapshots are mostly Linux), for example in `mcr.microsoft.com/playwright:v1.62.1-noble`: `npx playwright test --update-snapshots -g "badge|statistic|table|crud"`. Install dependencies inside the container, without reusing the macOS `node_modules`.
- [ ] **Step 5: Review each changed image.** `Statistic`, `Table` and template stories shift because of the 24px height, `span` root and amber `warning`.
- [ ] **Step 6: Commit** `test(badge): update visual baselines`
