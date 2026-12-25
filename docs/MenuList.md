# MenuList Component

**Also known as:** **Tabs**, **tab bar**, **tab list** — CleanPlate does **not** ship a separate `Tabs` component. Use **MenuList** for in-page tab UIs (settings sections, filters, dashboard views). Pair a horizontal MenuList with your own panel content keyed off `activeItem`.

Purpose: Renders a list of navigational items with optional icons, active state highlighting, and customizable layout. Use for nav menus, sidebars, link lists, **and tab bars**. Supports horizontal and vertical directions, sizes (small, medium, large), variants (light, dark), and margin spacing. Items fade in from the left on mount (CSS only; disable with `animated={false}`). Items can be split into labeled, optionally collapsible `groups`.

## Props / Inputs

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| items | MenuListItem[] | no | — | List of menu items; each has label, value, optional icon. Ignored when `groups` is set. |
| groups | MenuListGroup[] | no | — | Labeled groups of items, optionally collapsible. Takes precedence over `items`. |
| activeItem | string | no | — | Value of the currently active item (matches item.value). |
| size | "small" \| "medium" \| "large" | no | — | Size of menu items. |
| variant | "light" \| "dark" | no | — | Visual variant. |
| direction | "horizontal" \| "vertical" | no | "horizontal" | Layout direction of the list. |
| animated | boolean | no | true | Item entrance animation and collapse transitions. Always off under `prefers-reduced-motion`. |
| margin | string \| SpacingOption[] | no | — | Spacing suffix(s) for outer margin; component adds m- prefix. |
| className | string | no | "" | Additional class names for the root element. |
| onMenuClick | (item: MenuListItem) => void | no | — | Called when a menu item is clicked; receives the clicked item. |
| collapsedGroups | Record<string, boolean> | no | — | Controlled collapse state keyed by group id; missing ids fall back to `defaultCollapsed`. |
| onGroupToggle | (groupId: string, collapsed: boolean) => void | no | — | Called when a collapsible group is toggled. |

## Types

### MenuListItem
```typescript
interface MenuListItem {
  label: string;
  value: string;
  icon?: MaterialIconName;  // optional Material icon name
}
```

### MenuListGroup
```typescript
interface MenuListGroup {
  id?: string;               // stable id; falls back to index (set it if groups reorder)
  label?: string;            // heading above the group's items
  items: MenuListItem[];
  collapsible?: boolean;     // label becomes an expand/collapse toggle (needs label)
  defaultCollapsed?: boolean; // initial state; the group holding activeItem starts open
}
```

### MenuListSize
```typescript
type MenuListSize = "small" | "medium" | "large";
```

### MenuListVariant
```typescript
type MenuListVariant = "light" | "dark";
```

### MenuListDirection
```typescript
type MenuListDirection = "horizontal" | "vertical";
```

### MenuListProps
```typescript
interface MenuListProps {
  items?: MenuListItem[];
  groups?: MenuListGroup[];
  activeItem?: string;
  size?: MenuListSize;
  variant?: MenuListVariant;
  direction?: MenuListDirection;
  animated?: boolean;
  margin?: MenuListMargin;
  className?: string;
  onMenuClick?: (item: MenuListItem) => void;
  collapsedGroups?: Record<string, boolean>;
  onGroupToggle?: (groupId: string, collapsed: boolean) => void;
}
```

## Usage Examples

### Basic

```jsx
import { useState } from "react";
import { MenuList } from "cleanplate";

const ITEMS = [
  { label: "Dashboard", value: "/", icon: "speed" },
  { label: "Projects", value: "/projects", icon: "receipt_long" },
];

const Nav = () => {
  const [activeItem, setActiveItem] = useState("/");
  return (
    <MenuList
      items={ITEMS}
      activeItem={activeItem}
      onMenuClick={(item) => setActiveItem(item.value)}
    />
  );
};
```

### Directions and variants

```jsx
<MenuList items={items} direction="horizontal" activeItem={activeItem} onMenuClick={handleClick} />
<MenuList items={items} direction="vertical" activeItem={activeItem} onMenuClick={handleClick} />
<MenuList items={items} variant="light" activeItem={activeItem} onMenuClick={handleClick} />
<MenuList items={items} variant="dark" activeItem={activeItem} onMenuClick={handleClick} />
```

### Sizes

```jsx
<MenuList items={items} size="small" activeItem={activeItem} onMenuClick={handleClick} />
<MenuList items={items} size="medium" activeItem={activeItem} onMenuClick={handleClick} />
<MenuList items={items} size="large" activeItem={activeItem} onMenuClick={handleClick} />
```

### Groups (labels and collapsible sections)

```jsx
const GROUPS = [
  {
    label: "Workspace",
    items: [
      { label: "Dashboard", value: "/", icon: "speed" },
      { label: "Projects", value: "/projects", icon: "receipt_long" },
    ],
  },
  {
    id: "billing",
    label: "Billing",
    collapsible: true,
    defaultCollapsed: true,
    items: [{ label: "Invoices", value: "/invoices", icon: "payments" }],
  },
];

<MenuList
  groups={GROUPS}
  direction="vertical"
  activeItem={activeItem}
  onMenuClick={(item) => setActiveItem(item.value)}
/>
```

AppShell accepts the same `groups` / `animated` / `collapsedGroups` / `onGroupToggle` on its `sidebar` config. Without `collapsedGroups`, AppShell keeps one shared state so the desktop sidebar and the mobile drawer stay in sync.

Controlled (e.g. persisted to localStorage):

```jsx
const [collapsed, setCollapsed] = useState(() => JSON.parse(localStorage.menu ?? "{}"));
<MenuList
  groups={GROUPS}
  direction="vertical"
  collapsedGroups={collapsed}
  onGroupToggle={(id, c) => setCollapsed((prev) => ({ ...prev, [id]: c }))}
/>
```

### Without animation

```jsx
<MenuList items={items} animated={false} activeItem={activeItem} onMenuClick={handleClick} />
```

### Tabs (in-page panels)

Use `direction="horizontal"`, controlled `activeItem`, and `onMenuClick` as the tab control. Render the active panel below (or beside) based on the same `activeItem` state. Do **not** import or invent a `Tabs` export — it does not exist in CleanPlate.

```jsx
import { useState } from "react";
import { MenuList, Container, Typography } from "cleanplate";

const TAB_ITEMS = [
  { label: "General", value: "general", icon: "settings" },
  { label: "Security", value: "security", icon: "lock" },
  { label: "Notifications", value: "notifications", icon: "notifications" },
];

const PANELS = {
  general: <Typography variant="p">General settings content.</Typography>,
  security: <Typography variant="p">Security settings content.</Typography>,
  notifications: <Typography variant="p">Notification preferences.</Typography>,
};

const SettingsTabs = () => {
  const [activeItem, setActiveItem] = useState("general");
  return (
    <>
      <MenuList
        items={TAB_ITEMS}
        direction="horizontal"
        variant="light"
        activeItem={activeItem}
        onMenuClick={(item) => setActiveItem(item.value)}
        margin="b-2"
      />
      <Container padding="4">{PANELS[activeItem]}</Container>
    </>
  );
};
```

For URL-driven tabs, keep `activeItem` in sync with the route (e.g. search param or path segment) in the parent; MenuList stays presentational.

## Behavior Notes

- **No separate Tabs component:** Search terms like “tabs”, “tab bar”, or “TabList” map to **MenuList** + conditional panel content in the app.
- **Items:** Each item must have `label` and `value`. `icon` is optional (Material icon name).
- **onMenuClick:** Called with the clicked item. Use it to update `activeItem` or navigate.
- **DOM:** A `div` wrapping a `ul` of `li` elements; each `li` contains an anchor.
- **Animation:** Items fade in from the left with a 100ms stagger (continuing across visible groups, capped at 800ms). `animated={false}` adds `cp-menu-list--static` and removes the entrance and collapse transitions. `prefers-reduced-motion` disables them regardless.
- **Groups:** Each group renders as `role="group"` labelled by its heading, with 12px between groups. A collapsible group's heading is a `<button aria-expanded aria-controls>`; collapsed items are hidden with `visibility: hidden`, so they leave the tab order. Collapse state is uncontrolled by default; pass `collapsedGroups` + `onGroupToggle` to control or persist it. When `activeItem` moves into a collapsed group (or a group holding it is added later), that group expands so the active item stays visible.
- **Margin:** Uses the suffix API (e.g. `"0"` → m-0, `"b-2"` → m-b-2).
- **Responsive (root):** At viewport width **≤1024px**, the root `.wrapper` gets extra padding, full viewport min-height, and constrained max-width so the list reads well in the header mobile sheet and similar narrow layouts (including AppShell’s mobile drawer).



## HTML prototype

```bash
npm run html-to-jsx -- recipe.html
```

### Recipe

```html
<nav data-cp="MenuList" data-cp-active-item="home" data-cp-direction="horizontal" class="cp-menu-list"></nav>
```

### React equivalent

```jsx
<MenuList activeItem="home" />
```

## Related Components / Links

- Dropdown (often uses MenuList inside for menu items)
- Header (commonly uses MenuList for navigation)
- Container (layout around the menu)
- Typography, Icon, Animated (used internally)
