# Alert Component

Purpose: Displays a short message with an optional variant icon and dismiss button. Use it for inline feedback (success, error, warning, info) or neutral notices. When dismissed, the alert unmounts (returns null). **Margin** uses the **framework-wide spacing suffix rule** (same for all components); see `llms.txt`.

## Props / Inputs

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| message | string | no | — | Main message text shown in the alert. |
| size | "small" \| "medium" | no | "medium" | Size of the alert and its icon/close button. |
| variant | "success" \| "error" \| "warning" \| "info" \| "default" | no | "info" | Visual variant; each has a matching icon (e.g. success → check_circle, error → error). |
| canDismiss | boolean | no | false | When true, shows a close button that calls onDismiss and unmounts the alert. |
| onDismiss | function | no | — | Called when the user dismisses the alert (clicks the close button). |
| primaryAction | AlertAction | no | — | Main call to action (outlined button). Rightmost on wide screens, first otherwise. |
| secondaryAction | AlertAction | no | — | Secondary call to action (text button). |
| margin | string \| string[] | no | ["0"] | Spacing **suffix** for outer margin. The component adds the `m-` prefix (e.g. `"0"` → m-0, `"b-2"` → m-b-2). Use a single string or array: `"0"`, `["b-2"]`. |

## Types

### AlertSize
```typescript
type AlertSize = "small" | "medium";
```

### AlertVariant
```typescript
type AlertVariant = "success" | "error" | "warning" | "info" | "default";
```

### SpacingOption
```typescript
type SpacingOption = (typeof SPACING_OPTIONS)[number];
```

### AlertMargin
```typescript
type AlertMargin = string | SpacingOption[];
```

### AlertAction
```typescript
interface AlertAction {
  label: string;
  onClick: () => void;
}
```

### AlertProps
```typescript
interface AlertProps {
  message?: string;
  size?: AlertSize;
  variant?: AlertVariant;
  canDismiss?: boolean;
  onDismiss?: () => void;
  primaryAction?: AlertAction;
  secondaryAction?: AlertAction;
  margin?: AlertMargin;
}
```

## Usage Examples

### Basic

```jsx
import { Alert } from "cleanplate";

export const Example = () => (
  <Alert message="Your changes were saved." variant="success" />
);
```

### Variants

```jsx
import { Alert } from "cleanplate";

export const Example = () => (
  <>
    <Alert message="Default message" variant="default" margin="b-2" />
    <Alert message="Info message" variant="info" margin="b-2" />
    <Alert message="Warning message" variant="warning" margin="b-2" />
    <Alert message="Error message" variant="error" margin="b-2" />
    <Alert message="Success message" variant="success" />
  </>
);
```

### Sizes

```jsx
import { Alert } from "cleanplate";

export const Example = () => (
  <>
    <Alert message="Small alert" variant="info" size="small" margin="b-2" />
    <Alert message="Medium alert" variant="info" size="medium" />
  </>
);
```

### Dismissible

```jsx
import { Alert } from "cleanplate";

export const Example = () => (
  <Alert
    message="This can be dismissed."
    variant="info"
    canDismiss
    onDismiss={() => console.log("Dismissed")}
  />
);
```

### With actions

```jsx
import { Alert } from "cleanplate";

export const Example = () => (
  <Alert
    variant="warning"
    message="Your trial ends in 3 days."
    primaryAction={{ label: "Upgrade", onClick: () => console.log("Upgrade") }}
    secondaryAction={{ label: "Remind me later", onClick: () => console.log("Later") }}
  />
);
```

### With Container

```jsx
import { Alert, Container } from "cleanplate";

export const Example = () => (
  <Container padding="4">
    <Alert message="Alert inside a container" variant="warning" margin="b-2" />
  </Container>
);
```

## Behavior Notes

- **Actions:** `primaryAction` (outlined) and `secondaryAction` (text) use the variant color. They share the message row on screens 768px and wider (wrapping below it if the alert is narrow) with the primary action rightmost and 32px buttons for both sizes, sit below the message on smaller screens, and stack at full width at 480px and narrower. Clicking one does not dismiss the alert.
- **Icon:** Each variant maps to an icon via `getVariantIcon` (e.g. error → "error", success → "check_circle", info → "info", warning → "warning", default → "info").
- **Dismiss:** When `canDismiss` is true, a close button is shown. Clicking it sets internal visibility to false, calls `onDismiss`, and the component returns `null` (removed from the tree).
- **Spacing:** `margin` accepts the **spacing suffix**; the component adds the `m-` prefix via `getSpacingClass`. Use suffix form (e.g. `"0"`, `"b-2"`) when passing values.
- **Root element:** A `div`; Alert does not extend HTML attributes, so only the documented props are supported.

## HTML prototype

```bash
npm run html-to-jsx -- recipe.html
```

### Recipe

```html
<div
  data-cp="Alert"
  data-cp-message="The quick brown fox jumps over the lazy dog"
  class="cp-alert cp-alert--info cp-alert--medium"
></div>
```

### React equivalent

```jsx
<Alert message="The quick brown fox jumps over the lazy dog" />
```

`primaryAction` and `secondaryAction` are not converted from HTML: add them in React. Without `data-cp-message`, the message is read from `.cp-alert-message` or the element's plain text. Other markup inside the Alert element is preview only and is dropped.

## Related Components / Links

- Typography (used internally for the message text)
- Container (layout and spacing around alerts)
- Button (used internally for the actions and the dismiss button)
- Icon (used for the variant icon and the close icon)
