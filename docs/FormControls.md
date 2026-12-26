# FormControls

FormControls is a set of form primitives exported as a namespace: `FormControls.Input`, `FormControls.Select`, `FormControls.TextArea`, `FormControls.Date`, `FormControls.Time`, `FormControls.ColorPicker`, `FormControls.Checkbox`, `FormControls.Radio`, `FormControls.SegmentedControl`, `FormControls.File`, `FormControls.Toggle`, `FormControls.Stepper`. Use them to build forms with consistent styling, labels, validation messages, and optional fluid layout. Common props across boxed controls: label, isDisabled, isRequired, isFluid, **size**, margin, className, error.

## Controls overview

| Control | Purpose | Key props |
| --- | --- | --- |
| Input | Single-line text | placeholder, value, onChange(e), type, `phoneDigits` (numeric autofill), **size** |
| TextArea | Multi-line text | placeholder, value, onChange(e), **size** (type + min-height) |
| Select | Floating UI combobox: desktop portalled list; **≤768px** bottom sheet; sync or async options, search, groups, multi chips + cap | `mode` / `isMulti`, `options`, `onSearch`, `searchable`, `groups`, `maxSelect`, `triggerMaxItems`, `panelMinWidth`, `name`, `placeholder`, `error`, **size** |
| Date | Calendar date picker (`date-fns` + Floating UI); **Cancel** / **OK** staging; desktop **popover** (~**400px** max width, viewport-capped); **≤768px** **bottom sheet** + backdrop; **month** / **year** subviews with back + titled headers; trigger **`calendar_month`** icon | `value`/`defaultValue` (`Date \| null`), `onChange`, `minDate`/`maxDate`/`disabledDates`/`disabledDaysOfWeek`, `locale`, `weekStartsOn`, `dateFormat`, `clearable`, `readOnly`, `name` (hidden **yyyy-MM-dd**), `popoverPlacement`, `onOpen`/`onClose`, **size** |
| Time | Time picker (Floating UI): scroll columns for hour / minute / optional second / AM-PM, updates the field on every pick (**Done** just closes); desktop **popover**, **≤768px** **bottom sheet**; trigger **`schedule`** icon | `value`/`defaultValue` (`"HH:mm"` / `"HH:mm:ss"` or `null`), `onChange`, `use12Hours`, `showSeconds`, `minuteStep`, `secondStep`, `clearable`, `readOnly`, `name` (hidden 24h value), `popoverPlacement`, `onOpen`/`onClose`, **size** |
| ColorPicker | Hex color picker (`#RRGGBB`) with Floating UI dialog pattern: desktop popover, **≤768px** bottom sheet, saturation/value canvas, hue slider, and RGB channel inputs | `value`/`defaultValue`, `onChange`, `clearable`, `readOnly`, `name` (hidden hex input), `placeholder`, `popoverPlacement`, `onOpen`/`onClose`, **size** |
| Checkbox | Checkbox group (array-based, multi-select) | name, label, options, value (CheckboxValue[]), defaultValue, onChange(values, e), orientation, variant, cardControlAlign |
| Radio | Radio group (array-based) | name, label, options, value, defaultValue, onChange(value, e), orientation, variant, cardControlAlign |
| SegmentedControl | Compact single-select segmented field (equal-width options) | name, label, options, value/defaultValue, onChange(value, e), **size** (`small` / `medium` / `large`), isRequired, isDisabled |
| File | File picker with `button` / `card` variants, drag-and-drop, and a removable file list | name, label, variant, multiple, accept, value (File[]), onChange(files, e), buttonLabel, dropZoneText, **size** (button variant height) |
| Toggle | On/off switch | checked, defaultChecked, onChange(checked: boolean) |
| Stepper | Numeric value with integrated − / + (integer text field + `min` / `max` / `step`) | placeholder, value, onChange(e), min, max, step, layout, **size** |

## Sizes

Boxed controls share `size?: FormControlSize` (`"small" | "medium" | "large"`, default `"medium"`). Heights match Button so a default Input and a default Button sit flush.

| size | Height | Type | Side padding | Radius |
| --- | --- | --- | --- | --- |
| `small` | 32px | 14px | 12px | `--cp-form-control-radius-small` (8px) |
| `medium` (default) | 44px | 16px | 16px | `--cp-form-control-radius-medium` (12px) |
| `large` | 52px | 16px | 20px | `--cp-form-control-radius-large` (16px) |

`TextArea` keeps `height: auto` and scales `min-height` (72 / 88 / 104). Glyphs (search, stepper ±, select chevron, File button) scale 20 / 20 / 24. Field labels (`.cp-form-label`) use `--cp-form-label-font`: 12px on small, 16px on medium and large.

**Not sized in this pass:** Checkbox / Radio indicators, Toggle track, File **card** dropzone, Select/Date/Time/ColorPicker **panels**.

Public classes: `cp-form-field--small|medium|large` on the field wrapper (always present). Size class sets local CSS variables; `.cp-form-control` and triggers consume them.

```jsx
<FormControls.Input label="Email" />
<FormControls.Input label="Filters" size="small" />
<FormControls.Input label="Headline" size="large" />
<Button>Save</Button>
<Button size="large">Save</Button>
```

## E2E / test selectors (overview)

Pass **`dataTestId="my-field"`** on any control below. Patterns are consistent across the library so package consumers can write the same Playwright habits everywhere.

| Control | Root id on | Primary interaction id | Common suffixes |
| --- | --- | --- | --- |
| **Input** | native `<input>` | same as root (`.fill()`) | `-clear`, `-prefix`, `-suffix`, `-error` |
| **TextArea** | native `<textarea>` | same as root | `-error` |
| **Select** | field wrapper | `-trigger` (open), `-option-{value}` (pick) | `-panel`, `-search`, `-search-clear`, `-listbox`, `-clear`, `-input`, `-error` |
| **Date** | field wrapper | `-trigger`, `-day-YYYY-MM-DD` | `-panel`, `-grid`, `-done`, `-cancel`, `-clear`, `-input`, … |
| **Time** | field wrapper | `-trigger`, `-hour-HH`, `-minute-mm` | `-panel`, `-second-ss`, `-meridiem-AM`/`-PM`, `-done`, `-clear`, `-input` |
| **ColorPicker** | field wrapper | `-trigger` | `-panel`, `-swatch`, `-sv-area`, `-hue-slider`, `-hex-input`, `-rgb-r`, `-rgb-g`, `-rgb-b`, `-clear`, `-input` |
| **Checkbox** | `<fieldset>` | `-label-{value}` or `-input-{value}` | `-options`, `-option-{value}` |
| **Radio** | `<fieldset>` | `-label-{value}` or `-input-{value}` | same as Checkbox |
| **SegmentedControl** | `<fieldset>` | `-label-{value}` or `-input-{value}` | same as Radio + `-error` |
| **File** | hidden `<input type="file">` | same as root (`setInputFiles`) | `-trigger`, `-list`, `-item-{i}`, `-remove-{i}` |
| **Toggle** | native switch `<input>` | `-label` (click) or root (`.check()`) | `-error` |
| **Stepper** | numeric `<input>` | same as root | `-increment`, `-decrement`, `-error` |

`{value}` keys sanitize option values: non-alphanumeric characters become `-` (e.g. `premium_plus` → `premium-plus`).

Detail sections below expand each control. Component source files also document suffixes in **`dataTestId` JSDoc**.

## Types

### Option (and SelectOption)

`Option` is the canonical option shape. **`SelectOption` is a deprecated alias** — use `Option` in new code.

```typescript
interface Option {
  value: string | number;
  label: string;
  /** Contiguous rows with the same non-empty string get a sticky group heading when `groups` is true. */
  group?: string;
  /** Material Symbols icon name (row-leading). */
  icon?: string;
  /** Image URL for a circular avatar (row-leading). */
  avatar?: string;
  /** Muted secondary line (e.g. subtitle). */
  meta?: string;
  disabled?: boolean;
}
```

### SelectProps

```typescript
type SelectValue = Option | Option[] | null;

interface SelectProps {
  name?: string;
  id?: string;
  label?: string;
  /** Controlled selection: one option, array (multi), or `null` when cleared (single). Multi clear uses `[]`. */
  value?: SelectValue;
  onChange?: (option: Option | Option[] | null) => void;
  /**
   * Static list, or `null` with `onSearch` for async/search-backed data.
   * `[]` or missing = empty sync list.
   */
  options?: Option[] | null;
  /** Required when `options` is `null`. Debounced by `searchDebounce`; empty query runs immediately. */
  onSearch?: (query: string) => Promise<Option[]>;
  /** Debounce for `onSearch` only (ms). @default 300 */
  searchDebounce?: number;
  /** When false, hides the panel search field. @default true */
  searchable?: boolean;
  /** Panel search field placeholder. @default "Search" */
  searchPlaceholder?: string;
  /** Persistent footer “add” action; callback receives trimmed search text or `""`. */
  onAddOption?: (value: string) => void;
  /** Footer button label. @default "Add option" */
  addOptionLabel?: string;
  /** @default true */
  closeOnAddOption?: boolean;
  placeholder?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  isFluid?: boolean;
  /** Trigger height: 32 / 44 / 52. @default "medium" */
  size?: FormControlSize;
  error?: string;
  className?: string;
  triggerClassName?: string;
  triggerActiveClassName?: string;
  contentsClassName?: string;
  /** Desktop only: min width of the options panel (px or CSS length). @default trigger width only */
  panelMinWidth?: number | string;
  dataTestId?: string;
  /** Selection mode. @default 'single'. Prefer over legacy `isMulti`. */
  mode?: "single" | "multi";
  /** @deprecated Use `mode="multi"`. */
  isMulti?: boolean;
  /** Multi: max chips before a "+N" overflow badge. @default 2 */
  triggerMaxItems?: number;
  /** Multi: show clear control on trigger when allowed. @default true */
  clearable?: boolean;
  /** Group headings for contiguous same-`group` options. @default false */
  groups?: boolean;
  /** Multi only: max selectable options; “Select all” respects cap. No effect in single mode. */
  maxSelect?: number;
}
```

### InputProps
```typescript
interface InputProps {
  name?: string;
  id?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  value?: string;
  defaultValue?: string;
  label?: string;
  placeholder?: string;
  type?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  isFluid?: boolean;
  /** Control height: 32 / 44 / 52. @default "medium" */
  size?: FormControlSize;
  className?: string;
  error?: string;
  /** On the native `<input>`; suffixed `-clear`, `-toggle`, `-prefix`, `-suffix`, `-error` — see **Input — E2E / test selectors**. */
  dataTestId?: string;
  /** Native `autocomplete` attribute. */
  autoComplete?: string;
  /** Hard cap on the number of characters the user can type. */
  maxLength?: number;
  /** Numeric lower bound (clamped on blur for `type="number"`). */
  min?: number | string;
  /** Numeric upper bound (clamped on blur for `type="number"`). */
  max?: number | string;
  /** Inline leading affix (currency, country code, …). Soft-capped at 4 chars. */
  prefix?: string;
  /** Inline trailing affix (unit, TLD, …). Soft-capped at 4 chars. */
  suffix?: string;
  /** Spoken label for screen readers when `prefix` is a symbol/abbreviation. */
  prefixA11yLabel?: string;
  /** Spoken label for screen readers when `suffix` is a symbol/abbreviation. */
  suffixA11yLabel?: string;
  /**
   * For `type="number"` only: after non-digits are removed, keep the last N digits
   * when the value is longer — e.g. browser autofill `+91 98765 43210` → `9876543210`.
   * Pair with `autoComplete="tel"` and `maxLength` for phone fields.
   */
  phoneDigits?: number;
  /**
   * For `type="password"`: eye button that shows / hides the value.
   * `prefix` / `suffix` are ignored while it is shown. @default true
   */
  showPasswordToggle?: boolean;
}
```

### Other control types
- **TextAreaProps**: label, value/defaultValue, onChange, isDisabled, isRequired, isFluid, className, error, **`dataTestId`** (on `<textarea>`; `-error` — see overview).
- **SelectProps**: … **`dataTestId`** (wrapper root; `-trigger`, `-panel`, `-option-{value}`, … — see **Select — E2E / test selectors**).
- **FileProps**: `name`, `label`, `variant` (`"button" | "card"`, default `"button"`), `multiple`, `accept`, `value: File[]` (controlled), `defaultValue: File[]` (uncontrolled initial visual list), `onChange(files: File[], e?)`, `buttonLabel` (default `"Browse file"`), `dropZoneText` (default `"Drag files to upload"`, card variant only), plus the common `isDisabled`, `isRequired`, `isFluid`, `className`, `error`, **`dataTestId`** (on file input; `-trigger`, `-list`, `-item-{i}`, `-remove-{i}` — see **File — E2E / test selectors**). The card variant supports drag-and-drop. **FileVariant** = `"button" | "card"`.
- **RadioProps**: `options` (non-empty `RadioOption[]`), `name`, `label` (group `<legend>`), optional `id`, `value`, `defaultValue`, `onChange(value, e)`, `orientation` (`"vertical" | "horizontal"`), `variant` (`"default" | "card"`), `cardControlAlign` (`"start" | "end"`, default `"end"` — card variant only; top-inline-start vs top-inline-end corner), `isDisabled`, `isRequired`, `isFluid`, `className`, `error`, **`dataTestId`** (root on `<fieldset>`; suffixed ids on options container, rows, inputs, and labels — see **Checkbox and Radio — E2E / test selectors**).
- **RadioOption**: `{ label, value, isDisabled?, description?, icon?, dataTestId?, id? }`. `description` is rendered under the option label as muted secondary text and linked via `aria-describedby`. `icon` accepts any `ReactNode` (e.g. `<Icon />`, `<img />`, custom SVG) and renders to the left of the label/description. **`dataTestId`** on an option overrides the group-derived `-input-{value}` id for that option's native `<input>`.
- **CheckboxProps**: `options` (non-empty `CheckboxOption[]`), `name`, `label` (group `<legend>`), optional `id`, `value` (`CheckboxValue[]`), `defaultValue` (`CheckboxValue[]`), `onChange(values, e)`, `orientation` (`"vertical" | "horizontal"`), `variant` (`"default" | "card"`), `cardControlAlign` (`"start" | "end"`, default `"end"` — card variant only; top-inline-start vs top-inline-end corner), `isDisabled`, `isRequired`, `isFluid`, `className`, `error`, **`dataTestId`** (root on `<fieldset>`; suffixed ids on options container, rows, inputs, and labels — see **Checkbox and Radio — E2E / test selectors**).
- **CheckboxOption**: `{ label, value, isDisabled?, description?, icon?, dataTestId?, id? }`. `description` is rendered under the option label as muted secondary text and linked via `aria-describedby`. `icon` accepts any `ReactNode` (e.g. `<Icon />`, `<img />`, custom SVG) and renders to the left of the label/description. **`dataTestId`** on an option overrides the group-derived `-input-{value}` id for that option's native `<input>`. `CheckboxValue = string | number`.
- **SegmentedControlProps**: `options` (non-empty `SegmentedControlOption[]`), `name`, `label` (group `<legend>`), optional `id`, `value`, `defaultValue`, `onChange(value, e)`, `size` (`"small" | "medium" | "large"`), `isDisabled`, `isRequired`, `isFluid`, `margin`, `className`, `error`, **`dataTestId`** (root on `<fieldset>`; suffixed ids on options container, rows, inputs, labels, and `-error` message).
- **SegmentedControlOption**: `{ label?, value, icon?, ariaLabel?, isDisabled?, dataTestId?, id? }`. Supports text, icon+label, or icon-only. For icon-only segments, set `ariaLabel`. `dataTestId` overrides only that option's input id.
- **DateProps**: `value` / `defaultValue` (`Date | null`), `onChange(date: Date | null)`, `placeholder`, **`dateFormat`** (display string via `date-fns` + `locale`, default `MMM dd, yyyy`), **`name`** (renders a hidden `<input>` that submits **`yyyy-MM-dd`** for the committed calendar date), **`minDate`** / **`maxDate`** (inclusive navigation + selection bounds), **`disabledDates`** / **`disabledDaysOfWeek`** (greyed cells), **`locale`** (`date-fns` `Locale` — grid, subview copy, and field text), **`weekStartsOn`** (`0`–`6`, default `0` = Sunday), **`clearable`** (default `true`; shows clear control when a value exists), **`readOnly`** (no picker; value fixed), **`popoverPlacement`** (Floating UI placement for desktop; default `bottom-start`), **`onOpen`** / **`onClose`**, plus shared `label`, `isDisabled`, `isRequired`, `isFluid`, `className`, `error`, **`dataTestId`** (see **Date — E2E / test selectors**).
- **TimeProps**: `value` / `defaultValue` (24-hour **`"HH:mm"`** or **`"HH:mm:ss"`** string, or `null`), `onChange(time: string | null)` fires on every pick / clear and always emits 24-hour text (even with `use12Hours`), `placeholder`, **`use12Hours`** (adds AM/PM column; display `h:mm a`), **`showSeconds`** (adds seconds column and `:ss`), **`minuteStep`** / **`secondStep`** (default `1`), `clearable` (default `true`), `readOnly`, `name` (hidden input with the committed value), `popoverPlacement`, `onOpen` / `onClose`, plus shared `label`, `isDisabled`, `isRequired`, `isFluid`, `className`, `error`, `margin`, `size`, **`dataTestId`**.
- **ColorPickerProps**: `value` / `defaultValue` (`#RGB` / `#RRGGBB`, normalized to `#RRGGBB`), `onChange(color: string | null)`, `placeholder`, `clearable` (default `true`), `readOnly`, `popoverPlacement` (Floating UI desktop placement), `onOpen` / `onClose`, plus shared `label`, `isDisabled`, `isRequired`, `isFluid`, `className`, `error`, `margin`, and **`dataTestId`** (wrapper root with `-trigger`, `-panel`, `-sv-area`, `-hue-slider`, `-hex-input`, `-rgb-r`, `-rgb-g`, `-rgb-b`, `-input` suffixes).
- **ToggleProps**: checked, defaultChecked, onChange(checked: boolean), label, isDisabled, isRequired, isFluid, className, error, **`dataTestId`** (on switch input; `-label`, `-error`).
- **FormControlsStepperProps**: label, placeholder, value/defaultValue, onChange(e), min, max, step, layout (`"default" | "split-controls" | "trailing-stacked-chevrons"`), isDisabled, isRequired, isFluid, className, error, **`dataTestId`** (on input; `-increment`, `-decrement`, `-error`).

## Usage Examples

### Input and Select

```jsx
import { FormControls } from "cleanplate";

<FormControls.Input label="Email" placeholder="user@example.com" isRequired />
<FormControls.Select
  label="Fruit"
  placeholder="Select"
  options={[{ label: "Apple", value: "apple" }, { label: "Mango", value: "mango" }]}
  onChange={(option) => console.log(option)}
/>
```

### HTML prototype (Input)

Tier 1 HTML recipe for `FormControls.Input` only. Other controls gain recipes in later tasks.

```bash
npm run html-to-jsx -- recipe.html
```

#### Recipe

```html
<div
  data-cp="FormControls.Input"
  data-cp-label="Email Address"
  data-cp-name="email"
  data-cp-type="email"
  data-cp-placeholder="user@acme.com"
  data-cp-auto-complete="email"
  data-cp-data-test-id="email-input"
  class="cp-form-field cp-form-field--medium"
></div>
```

Non-default size emits `data-cp-size` (default `medium` is omitted):

```html
<div
  data-cp="FormControls.Input"
  data-cp-label="Filters"
  data-cp-size="small"
  class="cp-form-field cp-form-field--small"
></div>
```

```jsx
<FormControls.Input label="Filters" size="small" />
```

#### React equivalent

```jsx
<FormControls.Input
  label="Email Address"
  name="email"
  type="email"
  placeholder="user@acme.com"
  autoComplete="email"
  dataTestId="email-input"
/>
```

### Select — multi, groups, async

**Multi** with `mode="multi"` (or legacy `isMulti`). **`triggerMaxItems`** limits visible chips; extra selections show a **`+N`** badge with an accessible label. **`maxSelect`** caps how many options can be chosen (optional).

```jsx
const [tags, setTags] = useState([{ label: "A", value: "a" }]);
<FormControls.Select
  label="Tags"
  mode="multi"
  placeholder="Choose"
  triggerMaxItems={2}
  maxSelect={5}
  value={tags}
  onChange={(next) => setTags(Array.isArray(next) ? next : [])}
  options={[
    { label: "Apple", value: "apple", group: "Fruit" },
    { label: "Carrot", value: "carrot", group: "Veg" },
  ]}
  groups
/>
```

**Async / search-backed list:** pass **`options={null}`** and implement **`onSearch(query)`** returning a `Promise<Option[]>`. The panel search field debounces calls (**`searchDebounce`**, default 300ms); an empty query runs immediately. For a fixed in-memory list, pass **`options={items}`** — the same search field **filters** options client-side.

```jsx
<FormControls.Select
  label="City"
  options={null}
  onSearch={async (q) => fetchCities(q)} // return Option[]
  searchPlaceholder="Type to search"
/>
```

**Mobile:** At **viewport width ≤768px**, the panel opens as a **bottom sheet** (fixed to the lower viewport) with dialog semantics when a **label** is present, instead of a floating anchored list.

### Input — E2E / test selectors

Unlike grouped controls (Checkbox, Radio), **`dataTestId` is placed on the native `<input>`** so Playwright can target it directly for `.fill()` / `.type()` without an extra `-input` suffix.

Pass **`dataTestId="email"`**:

| Target | `data-testid` |
| --- | --- |
| Native `<input>` | `email` |
| Search clear button | `email-clear` (only when `type="search"` and the field has a value) |
| Password show / hide button | `email-toggle` (only when `type="password"` and `showPasswordToggle` is not `false`) |
| Prefix affix | `email-prefix` (when `prefix` is set) |
| Suffix affix | `email-suffix` (when `suffix` is set) |
| Error message | `email-error` (when `error` is set) |

Affixes are ignored for `type="search"` (search uses icon + clear instead) and for `type="password"` while the show / hide toggle is rendered.

#### Playwright examples

```ts
// Default / text / number / password
await page.getByTestId("email").fill("user@example.com");

// Password + show / hide
await page.getByTestId("password-input").fill("s3cret");
await page.getByTestId("password-input-toggle").click();
await expect(page.getByTestId("password-input")).toHaveAttribute("type", "text");

// Search + clear
await page.getByTestId("search-input").fill("query");
await page.getByTestId("search-input-clear").click();

// Amount with affixes
await page.getByTestId("amount-input").fill("42");
await expect(page.getByTestId("amount-input-error")).toHaveText("Required");
```

### TextArea, Toggle, and Stepper — E2E / test selectors

**TextArea:** `dataTestId` on the `<textarea>`; `-error` when `error` is set.

```ts
await page.getByTestId("message-textarea").fill("Hello");
```

**Toggle:** `dataTestId` on the switch input; prefer `-label` for clicks.

```ts
await page.getByTestId("notifications-toggle-label").click();
await expect(page.getByTestId("notifications-toggle")).toBeChecked();
```

**Stepper:** `dataTestId` on the numeric input; `-increment` / `-decrement` on step buttons.

```ts
await page.getByTestId("qty-stepper-increment").click();
await expect(page.getByTestId("qty-stepper")).toHaveValue("2");
```

### Select — E2E / test selectors

Pass **`dataTestId="fruit-select"`** on the field. The **root** id is on the field wrapper; open and pick via suffixed ids:

| Suffix | Element |
| --- | --- |
| *(root)* | Field wrapper |
| `-trigger` | Combobox (open panel) |
| `-clear` | Clear selection (when `clearable`) |
| `-panel` | Floating panel / mobile sheet |
| `-search` | Panel search input (`searchable`) |
| `-search-clear` | Clear panel search |
| `-listbox` | Options list |
| `-option-{value}` | Option row |
| `-add-option` | Footer add action (`onAddOption`) |
| `-input` | Hidden `name` field (form submit) |
| `-error` | Validation message |

```ts
await page.getByTestId("fruit-select-trigger").click();
await page.getByTestId("fruit-select-option-mango").click();
await expect(page.getByTestId("fruit-select-input")).toHaveValue("mango");
```

### Input with prefix / suffix

```jsx
<FormControls.Input label="Amount"   type="number" prefix="$"   suffix="USD" placeholder="0.00" />
<FormControls.Input label="Weight"   type="number" suffix="kg"  placeholder="0" />
<FormControls.Input label="Discount" type="number" suffix="%"   placeholder="0" />
<FormControls.Input label="Website"  type="url"    suffix=".com" placeholder="acme" />
```

### Input — password with show / hide toggle

`type="password"` renders an eye button on the trailing edge by default. Clicking it swaps the field between masked and plain text without losing the value, caret or focus. The button is `type="button"` (never submits the form), announces "Show password" / "Hide password" with `aria-pressed`, and is disabled (and the value re-masked) when the field is disabled — it stays masked after the field is re-enabled. The field is also re-masked when its form submits, so the value is always sent from a `type="password"` input (browsers don't save it to plain-text autofill, and password managers still recognise it).

```jsx
<FormControls.Input
  label="Password"
  name="password"
  type="password"
  autoComplete="current-password"
  dataTestId="password-input"
/>

{/* Opt out — plain masked field */}
<FormControls.Input label="PIN" type="password" showPasswordToggle={false} />
```

HTML prototype — the toggle is on by default, so only the opt-out emits an attribute:

```html
<div
  data-cp="FormControls.Input"
  data-cp-label="PIN"
  data-cp-type="password"
  data-cp-show-password-toggle="false"
  class="cp-form-field cp-form-field--medium"
></div>
```

### Input — phone number (browser autofill)

Use `type="number"` (digit-only numeric input), `autoComplete="tel"` so the browser offers saved numbers, `prefix` for the visible country code, `phoneDigits={10}` to strip non-digits and keep the **last 10 digits** when autofill includes a country code (e.g. `+91 98765 43210` → `9876543210`), and `maxLength={10}` to cap manual entry.

```jsx
<FormControls.Input
  label="Mobile number"
  name="mobile"
  type="number"
  autoComplete="tel"
  prefix="+91"
  phoneDigits={10}
  maxLength={10}
  placeholder="10-digit mobile"
  isRequired
/>
```

### TextArea and Date

```jsx
import { de } from "date-fns/locale/de";

<FormControls.TextArea label="Message" placeholder="Hello" />
<FormControls.Date label="DOB" defaultValue={new Date(1992, 4, 31)} onChange={(d) => {}} />
<FormControls.Date
  label="Ship date"
  minDate={new Date(2026, 0, 1)}
  maxDate={new Date(2026, 11, 31)}
  disabledDaysOfWeek={[0, 6]}
  weekStartsOn={1}
/>
<FormControls.Date
  label="Start (DE)"
  locale={de}
  dateFormat="dd.MM.yyyy"
  defaultValue={new Date(2026, 3, 20)}
/>
<FormControls.ColorPicker
  label="Brand color"
  value={brandColor}
  onChange={setBrandColor}
/>
```

### Time

```jsx
<FormControls.Time label="Start" defaultValue="09:30" onChange={(t) => {}} />
<FormControls.Time label="Pickup" use12Hours minuteStep={15} />
<FormControls.Time label="Timer" showSeconds name="timer" />
```

### Time — E2E / test selectors

Pass **`dataTestId="start"`** on the field:

| Suffix | Element |
| --- | --- |
| *(root)* | Field wrapper |
| `-trigger` | Open picker |
| `-clear` | Clear committed value (`clearable`) |
| `-panel` | Time dialog |
| `-hour-HH` | Hour row (`-hour-2` … `-hour-12` with `use12Hours`) |
| `-minute-mm` | Minute row |
| `-second-ss` | Second row (`showSeconds`) |
| `-meridiem-AM` / `-meridiem-PM` | AM/PM row (`use12Hours`) |
| `-done` | Closes the panel |
| `-input` | Hidden `name` field (`HH:mm` or `HH:mm:ss`) |

### Date — E2E / test selectors

Pass **`dataTestId="dob"`** on the field:

| Suffix | Element |
| --- | --- |
| *(root)* | Field wrapper |
| `-trigger` | Open picker |
| `-clear` | Clear committed value (`clearable`) |
| `-panel` | Calendar dialog |
| `-grid` | Day grid |
| `-day-YYYY-MM-DD` | Day button |
| `-cancel` / `-done` | Footer actions |
| `-input` | Hidden `name` field (`yyyy-MM-dd`) |

```ts
await page.getByTestId("dob-trigger").click();
await page.getByTestId("dob-day-2026-05-18").click();
await page.getByTestId("dob-done").click();
```

### ColorPicker — E2E / test selectors

Pass **`dataTestId="brand-color"`** on the field:

| Suffix | Element |
| --- | --- |
| *(root)* | Field wrapper |
| `-trigger` | Open picker |
| `-clear` | Clear committed color (`clearable`) |
| `-panel` | Floating dialog / mobile sheet |
| `-swatch` | Trigger swatch preview |
| `-sv-area` | Saturation/value canvas |
| `-hue-slider` | Hue range slider |
| `-hex-input` | HEX text input |
| `-rgb-r` / `-rgb-g` / `-rgb-b` | RGB numeric inputs |
| `-input` | Hidden `name` field (`#RRGGBB`) |

```ts
await page.getByTestId("brand-color-trigger").click();
await page.getByTestId("brand-color-hex-input").fill("#E89623");
await expect(page.getByTestId("brand-color-input")).toHaveValue("#E89623");
```

### Checkbox group

Pass an `options` array. The component renders the entire group inside a `<fieldset>` + `<legend>` and emits `onChange(values, event)` with the next array of selected values. The required `*` is rendered on the group label, not on individual options.

```jsx
const [interests, setInterests] = useState(["product"]);
<FormControls.Checkbox
  label="Email me about"
  name="interests"
  dataTestId="interests"
  value={interests}
  onChange={(v) => setInterests(v)}
  options={[
    { label: "Newsletters",     value: "newsletter", description: "Weekly digest" },
    { label: "Product updates", value: "product",    description: "Release notes for features you use" },
    { label: "Promotions",      value: "promo",      isDisabled: true },
  ]}
/>
```

For a single checkbox (consent / opt-in), pass an array with one entry — `value` is still an array; an empty array means unchecked:

```jsx
const [accepted, setAccepted] = useState([]);
<FormControls.Checkbox
  label="Terms and conditions"
  name="accept"
  isRequired
  value={accepted}
  onChange={(v) => setAccepted(v)}
  options={[{ label: "I accept the terms and conditions", value: "yes" }]}
/>
```

### Checkbox (card variant with icons)

```jsx
import { FormControls, Icon } from "cleanplate";

<FormControls.Checkbox
  label="Add-ons"
  name="addons"
  variant="card"
  orientation="horizontal"
  isFluid
  value={addons}
  onChange={(v) => setAddons(v)}
  options={[
    { label: "Analytics",     value: "analytics",  description: "Real-time dashboards", icon: <Icon name="bar_chart" /> },
    { label: "Automation",    value: "automation", description: "Trigger on events",    icon: <Icon name="bolt" /> },
    { label: "Collaboration", value: "collab",     description: "Roles and comments",   icon: <Icon name="groups" /> },
  ]}
/>
```

### Radio group

Pass an `options` array. The component renders the entire group inside a `<fieldset>` + `<legend>` and emits `onChange(value, event)`. The required `*` is rendered on the group label, not on individual options.

```jsx
const [plan, setPlan] = useState("std");
<FormControls.Radio
  label="Shipping"
  name="ship"
  dataTestId="shipping"
  value={plan}
  onChange={(v) => setPlan(String(v))}
  isRequired
  options={[
    { label: "Standard", value: "std" },
    { label: "Express", value: "exp", description: "1–2 business days" },
    { label: "Overnight", value: "ovn", isDisabled: true },
  ]}
/>
```

For a single radio, just pass an array with one entry:

```jsx
<FormControls.Radio
  label="Subscription"
  name="subscribe"
  value={subscribed ? "yes" : ""}
  onChange={(v) => setSubscribed(v === "yes")}
  options={[{ label: "Subscribe to weekly digest", value: "yes" }]}
/>
```

### Radio (card variant with icons)

```jsx
import { FormControls, Icon } from "cleanplate";

<FormControls.Radio
  label="Delivery method"
  name="delivery"
  variant="card"
  orientation="horizontal"
  isFluid
  value={method}
  onChange={(v) => setMethod(String(v))}
  options={[
    { label: "Standard",   value: "std",  description: "4–10 business days · $5.00",  icon: <Icon name="local_shipping" /> },
    { label: "Express",    value: "exp",  description: "2–5 business days · $16.00",  icon: <Icon name="bolt" /> },
    { label: "Super Fast", value: "fast", description: "1 business day · $25.00",     icon: <Icon name="rocket_launch" /> },
  ]}
/>
```

### SegmentedControl

Use SegmentedControl for compact, single-select choices in forms (for example: Day/Week/Month or density mode). Keep options to about 2-5 items and avoid using it for top-level app navigation; for navigation tabs, use `MenuList`.

```jsx
const [view, setView] = useState("week");
<FormControls.SegmentedControl
  label="Calendar view"
  name="calendar-view"
  value={view}
  onChange={(v) => setView(String(v))}
  options={[
    { label: "Day", value: "day" },
    { label: "Week", value: "week" },
    { label: "Month", value: "month" },
  ]}
/>
```

Icon-only options require `ariaLabel`:

```jsx
<FormControls.SegmentedControl
  label="Alignment"
  name="alignment"
  options={[
    { value: "left", icon: <Icon name="format_align_left" />, ariaLabel: "Align left" },
    { value: "center", icon: <Icon name="format_align_center" />, ariaLabel: "Align center" },
    { value: "right", icon: <Icon name="format_align_right" />, ariaLabel: "Align right" },
  ]}
/>
```

### Checkbox, Radio, and SegmentedControl — E2E / test selectors

**Checkbox**, **Radio**, and **SegmentedControl** share the same suffix scheme. Pass **`dataTestId="interests"`** on the group to get stable Playwright / Testing Library hooks:

| Suffix | Element |
| --- | --- |
| *(root)* | `<fieldset>` wrapper |
| `-options` | Options container (`role="group"` / `role="radiogroup"`) |
| `-option-{value}` | Option row |
| `-input-{value}` | Native `<input>` (visually hidden) |
| `-label-{value}` | Clickable label (preferred for Playwright clicks) |
| `-error` | Error message (SegmentedControl when `error` is set) |

`{value}` is derived from each option's `value` prop: non-alphanumeric characters become `-` (e.g. `premium_plus` → `premium-plus`, `std` → `std`).

**Per-option override:** set **`dataTestId`** on a **`CheckboxOption`** / **`RadioOption`** / **`SegmentedControlOption`** to replace only that option's `-input-{value}` id. Row and label suffixes still use the group base + value key.

#### Playwright — Checkbox (multi-select)

```ts
await page.getByTestId("interests-label-newsletter").click();
await expect(page.getByTestId("interests-input-newsletter")).toBeChecked();
await page.getByTestId("interests-label-product").click();
await expect(page.getByTestId("interests-input-product")).toBeChecked();
```

#### Playwright — Radio (single-select)

```ts
await page.getByTestId("shipping-label-express").click();
await expect(page.getByTestId("shipping-input-express")).toBeChecked();
await expect(page.getByTestId("shipping-input-std")).not.toBeChecked();
```

#### Playwright — SegmentedControl (single-select)

```ts
await page.getByTestId("calendar-view-label-month").click();
await expect(page.getByTestId("calendar-view-input-month")).toBeChecked();
```

#### Direct input check (also works)

```ts
await page.getByTestId("shipping-input-std").check();
```

### File — E2E / test selectors

Pass **`dataTestId="upload"`**. The **root** id is on the hidden file input (use `setInputFiles`); related UI uses suffixes:

| Suffix | Element |
| --- | --- |
| *(root)* | Hidden `<input type="file">` |
| `-trigger` | Browse / drop-zone label |
| `-list` | Selected files list |
| `-item-{i}` | File row |
| `-remove-{i}` | Remove button |

```ts
await page.getByTestId("upload").setInputFiles("fixtures/doc.pdf");
await expect(page.getByTestId("upload-item-0")).toContainText("doc.pdf");
await page.getByTestId("upload-remove-0").click();
```

### File (button variant)

Compact trigger that looks like a primary button. Selected files render below the trigger as small cards with a type-specific thumbnail icon, name, size, and a remove button.

```jsx
const [files, setFiles] = useState([]);
<FormControls.File
  label="Upload file"
  name="upload"
  value={files}
  onChange={(next) => setFiles(next)}
/>
```

### File (card / drop-zone variant)

Drop-zone with dashed border, helper text, and a `Browse file` CTA. Click anywhere in the zone to open the picker, or drag files in. Combine with `multiple` and `accept` to constrain selection.

```jsx
const [files, setFiles] = useState([]);
<FormControls.File
  label="File Upload"
  name="upload"
  variant="card"
  multiple
  accept="image/*,application/pdf"
  value={files}
  onChange={(next) => setFiles(next)}
/>
```

### Used by other components

Pagination uses `FormControls.Select` (`size="small"`) for rows-per-page. Pagination has no `size` prop. Pills uses `FormControls.Input` in edit mode.

## Behavior Notes

- **Input (`type="number"`):** Renders as `<input type="text" inputmode="numeric" pattern="[0-9]*">` so the field shows the numeric keypad on mobile, validates digit-only input via HTML5 pattern, and avoids the well-known UX issues of native `type="number"` (scroll-wheel mutates value, spinner buttons, accepts `e`/`+`/`-`). Non-digits are stripped on `change` (covers browser autofill and paste). Consumers still pass `type="number"` at the API boundary; for decimals or signed numbers, use `type="text"` and add a custom `inputMode`/validation.
- **Input (`phoneDigits`):** Optional on `type="number"`. After non-digits are removed, values longer than `phoneDigits` are trimmed to the **last N digits** — use for phone fields when autofill inserts a country code (`+91 9876543210` → `9876543210` with `phoneDigits={10}`). Normalizes on `change` and `blur`. Pair with `autoComplete="tel"` and `maxLength`; show the country code via `prefix` (not in the value).
- **Input (`type="search"`):** Keeps `type="search"` semantics (mobile search keyboard, autosuggest history) but hides the browser's native cancel button and renders a leading `search` icon plus a custom `close` clear button from the icon library. The clear button shows only when the input has content, focuses the input on click, and emits a synthetic `onChange` with an empty value so both controlled (`value`/`onChange`) and uncontrolled (`defaultValue`) usage stay in sync.
- **Input (`prefix` / `suffix`):** Inline leading/trailing text affix for currency (`$`), country code (`+91`), unit (`kg`, `%`), TLD (`.com`), etc. Soft-capped at 4 characters so the layout stays predictable; longer strings are truncated. When set, the field's outer wrapper takes over the visible border / padding / focus ring so the affixes read as part of the same input. Affixes are linked to the input via `aria-describedby`, so screen readers announce e.g. "Amount, dollars, $500" when the visible affix is `$`. For symbols/abbreviations that don't read well, pass `prefixA11yLabel` / `suffixA11yLabel` (e.g. `prefix="$"`, `prefixA11yLabel="dollars"`). Ignored when `type="search"` (search already uses both edges) — for any other `type`, including `number`, affixes work as expected.
- **Input (validation / constraints):** `maxLength` is passed straight to the native attribute (works for any `type`). `min` / `max` are passed to the native attribute (HTML5 form-validation hints) and, for `type="number"` only, also clamped on `blur` — the user can finish typing freely and the value snaps to the bound when they leave the field.
- **Input (`autoComplete` / `onBlur`):** `autoComplete` maps to the native attribute (`"email"`, `"current-password"`, `"off"`, …). `onBlur` runs after any internal numeric clamp so consumers see the final value.
- **Input (`dataTestId`):** Applied on the native `<input>` for direct E2E fill/type. Optional suffixed ids: `-clear` (search), `-prefix`, `-suffix` (affix layout), `-error` (validation message). See **Input — E2E / test selectors**.
- **TextArea / Toggle / Stepper (`dataTestId`):** On the native control; see **TextArea, Toggle, and Stepper — E2E / test selectors**.
- **Select (`dataTestId`):** Wrapper root plus `-trigger`, `-panel`, `-option-{value}`, etc. See **Select — E2E / test selectors**.
- **Date (`dataTestId`):** Wrapper root plus calendar suffixes. See **Date — E2E / test selectors**.
- **Time (`dataTestId`):** Wrapper root plus `-trigger`, `-panel`, `-hour-HH`, `-minute-mm`, etc. See **Time — E2E / test selectors**.
- **ColorPicker (`dataTestId`):** Wrapper root plus color-surface/channel suffixes (`-sv-area`, `-hue-slider`, `-hex-input`, `-rgb-*`, etc.). See **ColorPicker — E2E / test selectors**.
- **File (`dataTestId`):** On file input plus `-trigger`, `-list`, `-item-{i}`, `-remove-{i}`. See **File — E2E / test selectors**.
- **Select:** Built on **Floating UI** — desktop uses a **portalled** panel with flip/shift to stay in the viewport; panel **width** matches the trigger, with optional **`panelMinWidth`** when options need more horizontal space; **`searchable={false}`** hides the panel search field (full static list, or async `onSearch("")` on open); **≤768px** uses a **bottom sheet** (`role="dialog"`, `aria-modal`, `aria-labelledby` to the field label when the label exists). **Option** shape supports `group`, `icon`, `avatar`, `meta`, `disabled`. **`mode`** (`'single' | 'multi'`) replaces **`isMulti`** (still supported, deprecated). Single mode: **`onChange(Option | null)`** — `null` when cleared. Multi mode: **`onChange(Option[])`** — use **`[]`** for clear. **`name` + hidden `<input>`:** native form submit posts the selected **`value`**(s); **multi** joins with **commas** — avoid comma characters inside `value` if you rely on `FormData`, or parse manually. **`options={null}` + `onSearch`:** async loading; show loading/empty/error states in the panel. **`groups`:** sticky headings for shared `Option.group`. **`maxSelect`:** multi only; **`triggerMaxItems`:** chip overflow **`+N`**. **`aria-controls`** on the combobox trigger and panel search point at the listbox **only while open**. **`aria-invalid`** reflects **`error`** on trigger, search field, and listbox. Validation message uses **`role="alert"`** (via shared field error pattern).
- **Date:** **`Date | null`** with **`onChange`**. Opens a **`role="dialog"`** calendar: **staging** applies on day tap; **Cancel** reverts to the last committed value; **OK** commits (and clears staging). **Desktop:** portalled Floating UI panel with flip/shift, fixed **max width ~400px** (capped by viewport). **≤768px:** bottom sheet fixed to the lower viewport + dimmed backdrop, `aria-modal`, body scroll lock while open (same breakpoint idea as Select). **Header:** month cluster + year cluster (44px arrow hits); tapping month/year opens **scrollable subviews** with **back (`arrow_back`)** and headings **“Select a month of {yyyy}”** / **“Select a year for {MMMM}”** (locale-aware via `locale`). **Trigger:** **`calendar_month`** trailing icon (not Select chevrons); optional **clear** when `clearable`. **`readOnly`** and **`isDisabled`** block interaction. Constraints: **`minDate`/`maxDate`** (inclusive), **`disabledDates`**, **`disabledDaysOfWeek`**. **`dateFormat`** + **`locale`** control the field string; grid labels follow **`locale`** and **`weekStartsOn`**. **`name`:** hidden input posts **`yyyy-MM-dd`** for the **committed** value only. **`onOpen`/`onClose`** fire when the panel opens/closes. **`popoverPlacement`** adjusts desktop anchor (default `bottom-start`). **`error`** / **`isRequired`** use the shared field error pattern (`aria-invalid`, message under the field).
- **Time:** **`"HH:mm"` / `"HH:mm:ss"` string (24-hour) or `null`** with **`onChange`**. Opens a **`role="dialog"`** panel of scroll columns (hour, minute, optional second, optional AM/PM). Each pick **commits immediately** (trigger, hidden `name` input, and `onChange` update together); picking just an hour fills missing parts with zero. **Done**, outside press, or Escape closes. Selected rows use the primary brand background. Same Floating UI surface as Select/Date: desktop popover, **≤768px** bottom sheet.
- **ColorPicker:** Emits normalized **`#RRGGBB`** values (`null` when cleared). Uses the same Floating UI surface pattern as Select/Date: desktop anchored popover with flip/shift, and **≤768px** bottom sheet + backdrop + body scroll lock. Trigger shows a swatch and the committed hex value. Inside the panel, saturation/value canvas + hue slider + HEX/RGB channels stay synchronized. `readOnly` / `isDisabled` block opening and edits. `name` renders a hidden input so native form submit includes the current hex value.
- **Radio:** Group-first API — pass `options: RadioOption[]`. Renders `<fieldset>` + `<legend>` with a single `value` and `onChange(value, e)`. `isRequired` puts `*` on the legend and adds `required`/`aria-required` to the first enabled option (HTML5 only requires one input in the group to carry it). Custom ring/dot follows the native `:checked` state so uncontrolled groups stay visually correct. Pass `variant="card"` for tile-style options; `cardControlAlign` (`start` | `end`, default `end`) places the ring in the top-inline-start or top-inline-end corner (left / right in LTR). Optional `icon` beside label/description; primary-brand border + tint when selected. **`dataTestId`** on the group maps to the fieldset and emits suffixed ids (`-options`, `-option-{value}`, `-input-{value}`, `-label-{value}`); per-option `dataTestId` overrides the input suffix only.
- **Checkbox:** Group-first API — pass `options: CheckboxOption[]`. Renders `<fieldset>` + `<legend>` with a `value: CheckboxValue[]` and `onChange(values, e)`. `isRequired` puts `*` on the legend and sets `aria-required` on the group; native HTML5 doesn't enforce "at least one" for checkbox groups, so add custom validation at the form layer. Custom box/tick follows the native `:checked` state. Pass `variant="card"` for tile-style options; `cardControlAlign` (`start` | `end`, default `end`) places the box in the top-inline-start or top-inline-end corner (left / right in LTR). For a single checkbox, pass a one-element `options` array — `value=[]` is unchecked, `value=[opt.value]` is checked. **`dataTestId`** uses the same suffix scheme as Radio.
- **SegmentedControl:** Compact single-select field built on native radios (`<fieldset>` + `<legend>` + `role="radiogroup"`). Use for mutually exclusive form options, typically 2-5 entries. Segments are always equal width. Supports `value`/`defaultValue`, `size` (`small` / `medium` / `large` — 32 / 44 / 52), option-level disable, and icon-only options with `ariaLabel`. The control does not support click-to-deselect and is not intended for top-level app navigation; use `MenuList` for tab/navigation layouts.
- **File:** Native `<input type="file">` is visually hidden but stays in the a11y tree. Manages a `File[]` selection internally; `onChange(files, e)` fires for picker selections, drops, and removals (the underlying event is `undefined` for non-picker triggers). With `multiple`, subsequent picks/drops append; without, the new selection replaces the old. The card variant supports drag-and-drop and tints primary-brand on hover. Removing a file resets the native input so re-selecting the same file still emits a change. `defaultValue` seeds the visual list only — browsers don't allow programmatic pre-population of file inputs.
- **isFluid:** Full-width field wrapper.

## Theming

CleanPlate exposes a thin layer of CSS custom properties on `:root` so consumer apps can retheme the form-control surface without forking styles or wrestling specificity. Override these in your own stylesheet **after** the `cleanplate/dist/index.css` import.

| Token | Default | What it controls |
| --- | --- | --- |
| `--cp-form-control-radius-small` | `var(--radius-medium)` (8px) | Corner radius for `size="small"` boxed fields and Button. |
| `--cp-form-control-radius-medium` | `var(--radius-large)` (12px) | Default corner radius (`size="medium"`) for boxed fields, Button, Container, Table, File card, Radio/Checkbox cards, and picker panels. |
| `--cp-form-control-radius-large` | `var(--radius-x-large)` (16px) | Corner radius for `size="large"` boxed fields and Button. |
| `--cp-form-control-height-small` | `32px` | Height for `size="small"` boxed fields and Button. |
| `--cp-form-control-height-medium` | `44px` | Default height (`size="medium"`) for boxed fields and Button. |
| `--cp-form-control-height-large` | `52px` | Height for `size="large"` boxed fields and Button. |

### Recipes

```css
/* Square-ish form fields and buttons across the whole app, while leaving     */
/* badges, cards, and other --radius-* surfaces alone.                        */
:root {
  --cp-form-control-radius-small: 4px;
  --cp-form-control-radius-medium: 4px;
  --cp-form-control-radius-large: 4px;
}
```

```css
/* Scope the override to one section — CSS custom properties cascade, so any   */
/* wrapper works as the boundary.                                              */
.checkout-form {
  --cp-form-control-radius-small: 0;
  --cp-form-control-radius-medium: 0;
  --cp-form-control-radius-large: 0;
}
```

```jsx
// Per-instance override — same token, scoped to one element via the style prop.
<FormControls.Input
  name="zip"
  label="ZIP"
  style={{ "--cp-form-control-radius-medium": "20px" }}
/>
```

### When to override what

- **`--cp-form-control-radius-small|medium|large`** when you want to retheme just the form-field / Button family (Input, Select trigger, Date, Stepper, TextArea, File triggers and card CTA, file list rows, Radio/Checkbox card tiles, Button). Recommended path.
- **`--radius-medium` / `--radius-large` / `--radius-x-large`** (the underlying design tokens) when you want every surface on that radius step in CleanPlate to move together. Coarser, but useful for whole-product rebrands.

The component-level token is the public, supported override. Underlying design tokens (`--radius-small`, `--radius-medium`, `--radius-large`, …) are exposed but treated as the lower tier — overriding them is allowed, but expect broader visual impact.



### HTML prototype (Select)

Place open panels at the **artboard root** when portalling in React. Use `data-cp-slot="trigger"` and `data-cp-slot="content"`. Strip runtime coords from HTML — canonical `cp-select-dropdown-panel-entered` placement only.

```bash
npm run html-to-jsx -- select.closed.html
npm run html-to-jsx -- select.open.html
```

#### Recipe (closed)

```html
<div data-cp="FormControls.Select" data-cp-label="Country" data-cp-placeholder="Choose a country" class="cp-select-field">
  <button data-cp-slot="trigger" type="button" class="cp-select-field-header">
    <span class="cp-select-placeholder">Choose a country</span>
  </button>
</div>
```

#### React equivalent (closed)

```jsx
<FormControls.Select label="Country" placeholder="Choose a country" trigger={<button type="button" className="cp-select-field-header">
    <span className="cp-select-placeholder">Choose a country</span>
  </button>} />
```

#### Recipe (open)

```html
<div data-cp="FormControls.Select" data-cp-label="Country" class="cp-select-field">
  <button data-cp-slot="trigger" type="button" class="cp-select-field-header cp-select-field-header-open">
    <span class="cp-select-value">United States</span>
  </button>
  <div data-cp-slot="content" class="cp-select-dropdown-panel cp-select-dropdown-panel-entered cp-select-field-options" style="top: 44px; left: 0; width: 280px">
    <div class="cp-select-field-options-list">
      <button type="button" class="cp-select-field-option">United States</button>
      <button type="button" class="cp-select-field-option">Canada</button>
      <button type="button" class="cp-select-field-option">Mexico</button>
    </div>
  </div>
</div>
```

#### React equivalent (open)

```jsx
<FormControls.Select label="Country" trigger={<button type="button" className="cp-select-field-header cp-select-field-header-open">
    <span className="cp-select-value">United States</span>
  </button>} content={<div className="cp-select-dropdown-panel cp-select-dropdown-panel-entered cp-select-field-options">
    <div className="cp-select-field-options-list">
      <button type="button" className="cp-select-field-option">United States</button>
      <button type="button" className="cp-select-field-option">Canada</button>
      <button type="button" className="cp-select-field-option">Mexico</button>
    </div>
  </div>} />
```



### HTML prototype (Date)

Freeze **one month grid** in the open fixture (`data-cp-date` on day cells as text). Converter maps `data-cp-value` as an ISO date string; calendar math stays React-only.

```bash
npm run html-to-jsx -- date.closed.html
npm run html-to-jsx -- date.open.html
```

#### Recipe (closed)

```html
<div data-cp="FormControls.Date" data-cp-label="Start date" data-cp-placeholder="Select date" class="cp-date-field-wrapper cp-select-field">
  <button data-cp-slot="trigger" type="button" class="cp-select-field-header">
    <span class="cp-select-placeholder">Select date</span>
  </button>
</div>
```

#### React equivalent (closed)

```jsx
<FormControls.Date label="Start date" trigger={<button type="button" className="cp-select-field-header">
    <span className="cp-select-placeholder">Select date</span>
  </button>} />
```

#### Recipe (open)

```html
<div data-cp="FormControls.Date" data-cp-label="Start date" data-cp-value="2026-08-14" class="cp-date-field-wrapper cp-select-field">
  <button data-cp-slot="trigger" type="button" class="cp-select-field-header cp-select-field-header-open">
    <span class="cp-select-value">Aug 14, 2026</span>
  </button>
  <div data-cp-slot="content" class="cp-date-picker-floating-shell cp-select-dropdown-panel cp-select-dropdown-panel-entered" style="top: 44px; left: 0; width: 320px">
    <div class="cp-date-picker-panel-inner">
      <div class="cp-date-picker-header">
        <span class="cp-date-picker-label-hit">August 2026</span>
      </div>
      <div class="cp-date-picker-grid">
        <div class="cp-date-picker-weekdays">
          <span class="cp-date-picker-weekday">Su</span>
          <span class="cp-date-picker-weekday">Mo</span>
          <span class="cp-date-picker-weekday">Tu</span>
          <span class="cp-date-picker-weekday">We</span>
          <span class="cp-date-picker-weekday">Th</span>
          <span class="cp-date-picker-weekday">Fr</span>
          <span class="cp-date-picker-weekday">Sa</span>
        </div>
        <div class="cp-date-picker-row">
          <button type="button" class="cp-date-picker-day cp-date-picker-day-outside-month" data-cp-date="2026-07-26">26</button>
          <button type="button" class="cp-date-picker-day cp-date-picker-day-outside-month" data-cp-date="2026-07-27">27</button>
          <button type="button" class="cp-date-picker-day cp-date-picker-day-outside-month" data-cp-date="2026-07-28">28</button>
          <button type="button" class="cp-date-picker-day cp-date-picker-day-outside-month" data-cp-date="2026-07-29">29</button>
          <button type="button" class="cp-date-picker-day cp-date-picker-day-outside-month" data-cp-date="2026-07-30">30</button>
          <button type="button" class="cp-date-picker-day cp-date-picker-day-outside-month" data-cp-date="2026-07-31">31</button>
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-01">1</button>
        </div>
        <div class="cp-date-picker-row">
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-02">2</button>
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-03">3</button>
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-04">4</button>
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-05">5</button>
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-06">6</button>
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-07">7</button>
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-08">8</button>
        </div>
        <div class="cp-date-picker-row">
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-09">9</button>
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-10">10</button>
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-11">11</button>
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-12">12</button>
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-13">13</button>
          <button type="button" class="cp-date-picker-day cp-date-picker-day-selected" data-cp-date="2026-08-14">14</button>
          <button type="button" class="cp-date-picker-day" data-cp-date="2026-08-15">15</button>
        </div>
      </div>
      <div class="cp-date-picker-footer">
        <button type="button" class="cp-date-picker-footer-button cp-date-picker-footer-button-cancel">Cancel</button>
        <button type="button" class="cp-date-picker-footer-button">OK</button>
      </div>
    </div>
  </div>
</div>
```

#### React equivalent (open)

```jsx
<FormControls.Date label="Start date" value="2026-08-14" trigger={<button type="button" className="cp-select-field-header cp-select-field-header-open">
    <span className="cp-select-value">Aug 14, 2026</span>
  </button>} content={<div className="cp-date-picker-floating-shell cp-select-dropdown-panel cp-select-dropdown-panel-entered">
    <div className="cp-date-picker-panel-inner">
      <div className="cp-date-picker-header">
        <span className="cp-date-picker-label-hit">August 2026</span>
      </div>
      <div className="cp-date-picker-grid">
        <div className="cp-date-picker-weekdays">
          <span className="cp-date-picker-weekday">Su</span>
          <span className="cp-date-picker-weekday">Mo</span>
          <span className="cp-date-picker-weekday">Tu</span>
          <span className="cp-date-picker-weekday">We</span>
          <span className="cp-date-picker-weekday">Th</span>
          <span className="cp-date-picker-weekday">Fr</span>
          <span className="cp-date-picker-weekday">Sa</span>
        </div>
        <div className="cp-date-picker-row">
          <button type="button" className="cp-date-picker-day cp-date-picker-day-outside-month" data-cp-date="2026-07-26">26</button>
          <button type="button" className="cp-date-picker-day cp-date-picker-day-outside-month" data-cp-date="2026-07-27">27</button>
          <button type="button" className="cp-date-picker-day cp-date-picker-day-outside-month" data-cp-date="2026-07-28">28</button>
          <button type="button" className="cp-date-picker-day cp-date-picker-day-outside-month" data-cp-date="2026-07-29">29</button>
          <button type="button" className="cp-date-picker-day cp-date-picker-day-outside-month" data-cp-date="2026-07-30">30</button>
          <button type="button" className="cp-date-picker-day cp-date-picker-day-outside-month" data-cp-date="2026-07-31">31</button>
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-01">1</button>
        </div>
        <div className="cp-date-picker-row">
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-02">2</button>
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-03">3</button>
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-04">4</button>
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-05">5</button>
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-06">6</button>
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-07">7</button>
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-08">8</button>
        </div>
        <div className="cp-date-picker-row">
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-09">9</button>
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-10">10</button>
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-11">11</button>
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-12">12</button>
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-13">13</button>
          <button type="button" className="cp-date-picker-day cp-date-picker-day-selected" data-cp-date="2026-08-14">14</button>
          <button type="button" className="cp-date-picker-day" data-cp-date="2026-08-15">15</button>
        </div>
      </div>
      <div className="cp-date-picker-footer">
        <button type="button" className="cp-date-picker-footer-button cp-date-picker-footer-button-cancel">Cancel</button>
        <button type="button" className="cp-date-picker-footer-button">OK</button>
      </div>
    </div>
  </div>} />
```



### HTML prototype (Time)

Freeze **two or three short columns** in the open fixture (`cp-time-picker-column` per unit, one `cp-time-picker-item-active` row per column). Converter maps `data-cp-value` as a 24-hour `"HH:mm"` string; scrolling and pick logic stay React-only. Props `use12Hours`, `showSeconds`, `minuteStep`, `secondStep` are accepted as `data-cp-*` attributes.

```bash
npm run html-to-jsx -- time.closed.html
npm run html-to-jsx -- time.open.html
```

#### Recipe (closed)

```html
<div data-cp="FormControls.Time" data-cp-label="Start time" data-cp-placeholder="Select time" class="cp-select-field">
  <button data-cp-slot="trigger" type="button" class="cp-select-field-header">
    <span class="cp-select-placeholder">Select time</span>
  </button>
</div>
```

#### React equivalent (closed)

```jsx
<FormControls.Time label="Start time" trigger={<button type="button" className="cp-select-field-header">
    <span className="cp-select-placeholder">Select time</span>
  </button>} />
```

#### Recipe (open)

```html
<div data-cp="FormControls.Time" data-cp-label="Start time" data-cp-value="14:30" class="cp-select-field">
  <button data-cp-slot="trigger" type="button" class="cp-select-field-header cp-select-field-header-open">
    <span class="cp-select-value">14:30</span>
  </button>
  <div data-cp-slot="content" class="cp-time-picker-floating-shell cp-select-dropdown-panel cp-select-dropdown-panel-entered" style="top: 44px; left: 0">
    <div class="cp-time-picker-panel-inner">
      <div class="cp-time-picker-columns">
        <ul class="cp-time-picker-column" role="listbox" aria-label="Hours">
          <li><button type="button" class="cp-time-picker-item">12</button></li>
          <li><button type="button" class="cp-time-picker-item">13</button></li>
          <li><button type="button" class="cp-time-picker-item cp-time-picker-item-active">14</button></li>
          <li><button type="button" class="cp-time-picker-item">15</button></li>
          <li><button type="button" class="cp-time-picker-item">16</button></li>
        </ul>
        <ul class="cp-time-picker-column" role="listbox" aria-label="Minutes">
          <li><button type="button" class="cp-time-picker-item">00</button></li>
          <li><button type="button" class="cp-time-picker-item">15</button></li>
          <li><button type="button" class="cp-time-picker-item cp-time-picker-item-active">30</button></li>
          <li><button type="button" class="cp-time-picker-item">45</button></li>
        </ul>
      </div>
      <div class="cp-date-picker-footer">
        <span></span>
        <button type="button" class="cp-date-picker-footer-button">Done</button>
      </div>
    </div>
  </div>
</div>
```

#### React equivalent (open)

```jsx
<FormControls.Time label="Start time" value="14:30" trigger={<button type="button" className="cp-select-field-header cp-select-field-header-open">
    <span className="cp-select-value">14:30</span>
  </button>} content={<div className="cp-time-picker-floating-shell cp-select-dropdown-panel cp-select-dropdown-panel-entered">
    <div className="cp-time-picker-panel-inner">
      <div className="cp-time-picker-columns">
        <ul className="cp-time-picker-column" role="listbox" aria-label="Hours">
          <li><button type="button" className="cp-time-picker-item">12</button></li>
          <li><button type="button" className="cp-time-picker-item">13</button></li>
          <li><button type="button" className="cp-time-picker-item cp-time-picker-item-active">14</button></li>
          <li><button type="button" className="cp-time-picker-item">15</button></li>
          <li><button type="button" className="cp-time-picker-item">16</button></li>
        </ul>
        <ul className="cp-time-picker-column" role="listbox" aria-label="Minutes">
          <li><button type="button" className="cp-time-picker-item">00</button></li>
          <li><button type="button" className="cp-time-picker-item">15</button></li>
          <li><button type="button" className="cp-time-picker-item cp-time-picker-item-active">30</button></li>
          <li><button type="button" className="cp-time-picker-item">45</button></li>
        </ul>
      </div>
      <div className="cp-date-picker-footer">
        <span></span>
        <button type="button" className="cp-date-picker-footer-button">Done</button>
      </div>
    </div>
  </div>} />
```

### HTML prototype (ColorPicker)

Freeze hue and thumb position in HTML/CSS for the open frame. Converter maps `data-cp-value` hex only — pointer capture and channel math stay React-only.

```bash
npm run html-to-jsx -- colorpicker.closed.html
npm run html-to-jsx -- colorpicker.open.html
```

#### Recipe (closed)

```html
<div data-cp="FormControls.ColorPicker" data-cp-label="Brand color" data-cp-placeholder="Select color" class="cp-select-field cp-color-picker-trigger">
  <button data-cp-slot="trigger" type="button" class="cp-select-field-header">
    <span class="cp-select-placeholder">Select color</span>
  </button>
</div>
```

#### React equivalent (closed)

```jsx
<FormControls.ColorPicker label="Brand color" trigger={<button type="button" className="cp-select-field-header">
    <span className="cp-select-placeholder">Select color</span>
  </button>} />
```

#### Recipe (open)

```html
<div data-cp="FormControls.ColorPicker" data-cp-label="Brand color" data-cp-value="#1264A3" class="cp-select-field cp-color-picker-trigger">
  <button data-cp-slot="trigger" type="button" class="cp-select-field-header cp-select-field-header-open">
    <span class="cp-color-picker-trigger-swatch" style="background-color: #1264A3"></span>
    <span class="cp-color-picker-trigger-text">#1264A3</span>
  </button>
  <div data-cp-slot="content" class="cp-color-picker-floating-shell cp-select-dropdown-panel cp-select-dropdown-panel-entered">
    <div class="cp-color-picker-panel-inner">
      <div class="cp-color-picker-saturation-area">
        <div class="cp-color-picker-saturation-thumb"></div>
      </div>
      <div class="cp-color-picker-hue-wrap">
        <input type="range" class="cp-color-picker-hue-slider" value="210" />
      </div>
      <div class="cp-color-picker-channel-grid">
        <input type="text" class="cp-form-field-input" value="#1264A3" readonly />
      </div>
    </div>
  </div>
</div>
```

#### React equivalent (open)

```jsx
<FormControls.ColorPicker label="Brand color" value="#1264A3" trigger={<button type="button" className="cp-select-field-header cp-select-field-header-open">
    <span className="cp-color-picker-trigger-swatch" style={{ backgroundColor: "#1264A3" }}></span>
    <span className="cp-color-picker-trigger-text">#1264A3</span>
  </button>} content={<div className="cp-color-picker-floating-shell cp-select-dropdown-panel cp-select-dropdown-panel-entered">
    <div className="cp-color-picker-panel-inner">
      <div className="cp-color-picker-saturation-area">
        <div className="cp-color-picker-saturation-thumb"></div>
      </div>
      <div className="cp-color-picker-hue-wrap">
        <input type="range" className="cp-color-picker-hue-slider" value="210" />
      </div>
      <div className="cp-color-picker-channel-grid">
        <input type="text" className="cp-form-field-input" value="#1264A3" readOnly="" />
      </div>
    </div>
  </div>} />
```

## Related Components / Links

- Pills (uses FormControls.Input in edit mode)
- Pagination (uses FormControls.Select `size="small"` for rows-per-page; Pagination has no `size` prop)
- Container (layout around form fields)
- Button (submit/cancel in forms)
