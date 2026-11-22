import { describe, expect, it } from "vitest";
import {
  buildTimeColumns,
  formatTimeDisplay,
  formatTimeValue,
  parseTimeValue,
} from "./time-utils";

describe("time-utils", () => {
  it("parses and rejects values", () => {
    expect(parseTimeValue("09:05")).toEqual({ h: 9, m: 5, s: 0 });
    expect(parseTimeValue("23:59:58")).toEqual({ h: 23, m: 59, s: 58 });
    expect(parseTimeValue("24:00")).toBeNull();
    expect(parseTimeValue("nope")).toBeNull();
    expect(parseTimeValue(null)).toBeNull();
  });

  it("formats machine and display values", () => {
    const t = { h: 14, m: 5, s: 9 };
    expect(formatTimeValue(t, false)).toBe("14:05");
    expect(formatTimeValue(t, true)).toBe("14:05:09");
    expect(formatTimeDisplay(t, { use12Hours: true, showSeconds: false })).toBe("2:05 PM");
    expect(formatTimeDisplay({ h: 0, m: 0, s: 0 }, { use12Hours: true, showSeconds: false })).toBe("12:00 AM");
  });

  it("12-hour columns keep meridiem when picking the hour", () => {
    const [hour, , meridiem] = buildTimeColumns({
      use12Hours: true,
      showSeconds: false,
      minuteStep: 1,
      secondStep: 1,
    }).filter(Boolean);
    expect(hour.items.map((i) => i.value).slice(0, 3)).toEqual([12, 1, 2]);
    expect(hour.toPatch({ h: 15, m: 0, s: 0 }, 12)).toEqual({ h: 12 }); // 12 PM
    expect(hour.toPatch({ h: 3, m: 0, s: 0 }, 12)).toEqual({ h: 0 }); // 12 AM
    expect(meridiem.toPatch({ h: 3, m: 0, s: 0 }, 1)).toEqual({ h: 15 });
  });

  it("honours minute step", () => {
    const cols = buildTimeColumns({ use12Hours: false, showSeconds: false, minuteStep: 15, secondStep: 1 });
    expect(cols[1].items.map((i) => i.value)).toEqual([0, 15, 30, 45]);
  });
});
