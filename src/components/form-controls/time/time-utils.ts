export interface TimeParts {
  /** 0–23 */
  h: number;
  m: number;
  s: number;
}

const pad = (n: number): string => String(n).padStart(2, "0");

/** Parse `"HH:mm"` / `"HH:mm:ss"` (24-hour). Returns `null` for empty or invalid input. */
export function parseTimeValue(value: string | null | undefined): TimeParts | null {
  if (!value) return null;
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  const s = match[3] === undefined ? 0 : Number(match[3]);
  if (h > 23 || m > 59 || s > 59) return null;
  return { h, m, s };
}

/** Machine value: `"HH:mm"` or `"HH:mm:ss"`. */
export function formatTimeValue(t: TimeParts, showSeconds: boolean): string {
  const base = `${pad(t.h)}:${pad(t.m)}`;
  return showSeconds ? `${base}:${pad(t.s)}` : base;
}

/** Trigger text: `"14:05"` or `"2:05 PM"` (with optional seconds). */
export function formatTimeDisplay(
  t: TimeParts,
  opts: { use12Hours: boolean; showSeconds: boolean },
): string {
  const tail = opts.showSeconds ? `:${pad(t.s)}` : "";
  if (!opts.use12Hours) return `${pad(t.h)}:${pad(t.m)}${tail}`;
  const h12 = t.h % 12 === 0 ? 12 : t.h % 12;
  return `${h12}:${pad(t.m)}${tail} ${t.h >= 12 ? "PM" : "AM"}`;
}

export interface TimeColumnItem {
  value: number;
  label: string;
  testSuffix: string;
}

export interface TimeColumn {
  kind: "hour" | "minute" | "second" | "meridiem";
  label: string;
  items: TimeColumnItem[];
  isActive: (draft: TimeParts, value: number) => boolean;
  toPatch: (draft: TimeParts | null, value: number) => Partial<TimeParts>;
}

const range = (count: number, step: number): number[] => {
  const safeStep = Math.max(1, Math.floor(step) || 1);
  const out: number[] = [];
  for (let n = 0; n < count; n += safeStep) out.push(n);
  return out;
};

export function buildTimeColumns(opts: {
  use12Hours: boolean;
  showSeconds: boolean;
  minuteStep: number;
  secondStep: number;
}): TimeColumn[] {
  const columns: TimeColumn[] = [];

  if (opts.use12Hours) {
    // Item value is the 12-hour number (1–12); meridiem is kept from the draft.
    columns.push({
      kind: "hour",
      label: "Hours",
      items: [12, ...range(11, 1).map((n) => n + 1)].map((h12) => ({
        value: h12,
        label: String(h12),
        testSuffix: String(h12),
      })),
      isActive: (d, v) => (d.h % 12 || 12) === v,
      toPatch: (d, v) => ({ h: (v % 12) + ((d?.h ?? 0) >= 12 ? 12 : 0) }),
    });
  } else {
    columns.push({
      kind: "hour",
      label: "Hours",
      items: range(24, 1).map((h) => ({
        value: h,
        label: pad(h),
        testSuffix: pad(h),
      })),
      isActive: (d, v) => d.h === v,
      toPatch: (_d, v) => ({ h: v }),
    });
  }

  columns.push({
    kind: "minute",
    label: "Minutes",
    items: range(60, opts.minuteStep).map((m) => ({
      value: m,
      label: pad(m),
      testSuffix: pad(m),
    })),
    isActive: (d, v) => d.m === v,
    toPatch: (_d, v) => ({ m: v }),
  });

  if (opts.showSeconds) {
    columns.push({
      kind: "second",
      label: "Seconds",
      items: range(60, opts.secondStep).map((s) => ({
        value: s,
        label: pad(s),
        testSuffix: pad(s),
      })),
      isActive: (d, v) => d.s === v,
      toPatch: (_d, v) => ({ s: v }),
    });
  }

  if (opts.use12Hours) {
    columns.push({
      kind: "meridiem",
      label: "AM or PM",
      items: [
        { value: 0, label: "AM", testSuffix: "AM" },
        { value: 1, label: "PM", testSuffix: "PM" },
      ],
      isActive: (d, v) => (d.h >= 12 ? 1 : 0) === v,
      toPatch: (d, v) => ({ h: ((d?.h ?? 0) % 12) + (v === 1 ? 12 : 0) }),
    });
  }

  return columns;
}
