# SplitButton

A primary button for the main action, joined to a toggle that opens a menu of related actions. Only the primary (solid) style is available.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | — | Main button label |
| `onClick` | `(e) => void` | — | Main action |
| `items` | `SplitButtonItem[]` | required | Menu actions: `{ key, label, icon? }`; `key` must be unique |
| `onMenuSelect` | `(key: string) => void` | required | Called with the chosen item's `key` |
| `toggleLabel` | `string` | `"More options"` | Accessible name of the menu toggle |
| `menuPlacement` | `DropdownPlacement` | `"bottom-end"` | Preferred menu position, relative to the toggle |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | Heights 32 / 44 / 52, same as `Button` |
| `prefixIcon` | `MaterialIconName` | — | Icon before the main label |
| `isLoading` | `boolean` | `false` | Spinner on the main button; disables both buttons |
| `isDisabled` | `boolean` | `false` | Disables both buttons |
| `isFluid` | `boolean` | `false` | Full width |
| `margin` | `string \| SpacingOption[]` | `"0"` | Outer margin (suffix API, e.g. `"b-2"`) |
| `className` | `string` | `""` | Class on the root element |
| `style` | `CSSProperties` | — | Inline styles on the root element |

Other button attributes (`type`, `aria-*`, `data-*`) and `ref` go to the main button. There is no `disabled` prop; use `isDisabled`.

## Usage

```jsx
import { SplitButton } from "cleanplate";

<SplitButton
  onClick={save}
  items={[
    { key: "draft", label: "Save as draft", icon: "draft" },
    { key: "schedule", label: "Save and schedule", icon: "schedule" },
  ]}
  onMenuSelect={(key) => {
    if (key === "draft") saveDraft();
    if (key === "schedule") schedule();
  }}
>
  Save
</SplitButton>
```

## Behavior

- Opening the menu focuses the first item. Up, Down, Home and End move between items.
- Choosing an item, pressing Escape, pressing Tab or clicking outside closes the menu.
- The menu also closes if `isLoading` or `isDisabled` turns on while it is open.

## Public classes

`cp-split-button`, `cp-split-button--small|medium|large`, `cp-split-button--fluid`, `cp-split-button__action`, `cp-split-button__toggle`, `cp-split-button__chevron`, `cp-split-button__dropdown`, `cp-split-button__menu`, `cp-split-button__menu-item`, `cp-split-button__menu-icon`.

## Related Components

- Button (both halves)
- Dropdown (used internally for the menu)
