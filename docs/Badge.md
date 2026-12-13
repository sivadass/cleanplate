# Badge Component

Purpose: A short label for status, tags, or counts. Pick a tone (`variant`), how it is painted (`appearance`) and its corner `shape`; add a dot or icon if wanted. Badge is not interactive.

## Props / Inputs

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| label | string | no | — | Text shown inside the badge. |
| variant | BadgeVariant | no | "default" | Color tone. |
| appearance | BadgeAppearance | no | "solid" | How the tone is painted. |
| shape | "rounded" \| "pill" | no | "rounded" | Corner shape. |
| hasDot | boolean | no | false | Shows a small dot before the label. |
| prefixIcon | MaterialIconName | no | — | Icon before the label. Wins over `hasDot`. |
| isDisabled | boolean | no | false | Greys the badge out. Visual only, and overrides the tone colors. |
| className | string | no | "" | Additional class names for the root element. |

## Types

### BadgeVariant
```typescript
type BadgeVariant =
  | "default" | "info" | "success" | "warning" | "error" | "promo" | "discovery";
```

Gray, blue, green, amber, red, pink and purple.

### BadgeAppearance
```typescript
type BadgeAppearance =
  | "outline" | "subtle" | "strong" | "solid" | "gradient" | "bordered";
```

| Appearance | Look |
| --- | --- |
| outline | Transparent, tone text and tone border |
| subtle | Light tint, tone text |
| strong | Deep shade, white text |
| solid | Solid tone fill |
| gradient | Top-to-bottom gradient of the tone |
| bordered | Neutral text and border; only the dot or icon takes the tone |

### BadgeShape
```typescript
type BadgeShape = "rounded" | "pill";
```

### BadgeProps
```typescript
interface BadgeProps {
  label?: string;
  variant?: BadgeVariant;
  appearance?: BadgeAppearance;
  shape?: BadgeShape;
  hasDot?: boolean;
  prefixIcon?: MaterialIconName;
  isDisabled?: boolean;
  className?: string;
}
```

## Usage Examples

```jsx
import { Badge } from "cleanplate";

<Badge label="New" />
<Badge label="Active" variant="success" appearance="outline" shape="pill" />
<Badge label="Beta" variant="discovery" appearance="gradient" shape="pill" />
<Badge label="Passed" variant="success" appearance="bordered" prefixIcon="check_circle" />
<Badge label="Pending" variant="warning" appearance="subtle" hasDot />
<Badge label="Archived" isDisabled />
```

### With Table (customRender)

```jsx
import { Table, Badge } from "cleanplate";

const columns = [
  { id: "name", title: "Name" },
  {
    id: "status",
    title: "Status",
    customRender: (rowData, column) => (
      <Badge label={String(rowData.status)} variant="success" />
    ),
  },
];
<Table columns={columns} data={data} />;
```

## Theming

Set `--cp-badge-<tone>-color` to retheme a tone; every other color is derived from it. `<tone>` is any `BadgeVariant`.

| Token | Purpose | Derived from base when unset |
| --- | --- | --- |
| `--cp-badge-<tone>-color` | Base color | — |
| `--cp-badge-<tone>-fg` | Text on `outline` and `subtle` | darkened base |
| `--cp-badge-<tone>-border` | `outline` border | base mixed with transparent |
| `--cp-badge-<tone>-subtle-bg` | `subtle` fill | light tint |
| `--cp-badge-<tone>-strong-bg` | `strong` fill | deep shade |
| `--cp-badge-<tone>-solid-bg` | `solid` fill | base, darkened so white text reads |
| `--cp-badge-<tone>-on-solid` | Text on `solid` and `gradient` | white (dark for `warning`) |
| `--cp-badge-<tone>-gradient-from` | Top gradient stop | the `solid` fill (lighter base for `warning`) |
| `--cp-badge-<tone>-gradient-to` | Bottom gradient stop | darker base |

Shared: `--cp-badge-height` (24px), `--cp-badge-radius` (4px), `--cp-badge-pill-radius` (999px), `--cp-badge-font-size` (13px).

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

A custom base color is not contrast-checked. Check the text, and set the role tokens if it is hard to read.

## Behavior Notes

- **Element:** Renders as a `<span>`, so it is valid inside text. Height is 24px and width is capped at 300px; a long label truncates with an ellipsis.
- **Indicator:** The dot and icon are decorative (`aria-hidden`). The label must carry the meaning, so status is never shown by color alone.
- **Filled icons:** Load the Material Symbols font with the `FILL` axis, for example `Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0..1,0`. Without it, icons render outlined.

## HTML prototype

```bash
npm run html-to-jsx -- recipe.html
```

Classes always present: `cp-badge`, `cp-badge--<variant>`, `cp-badge--<appearance>`, `cp-badge--<shape>`. Add `cp-badge--disabled` with `data-cp-is-disabled="true"`. Children: `cp-badge__dot` (with `data-cp-has-dot="true"`) or `cp-badge__icon` (with `data-cp-prefix-icon`), then `cp-badge__label`.

### Recipe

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

### React equivalent

```jsx
<Badge label="Passed" variant="success" appearance="bordered" prefixIcon="check_circle" />
```

## Related Components / Links

- Table (often use Badge in column `customRender` for status or tag columns)
- Container (for layout when showing multiple badges)
