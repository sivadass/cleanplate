import React, { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TimePicker from "./Time";

describe("Time (time picker)", () => {
  it("opens, updates the trigger on each pick, Done closes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimePicker label="Start" onChange={onChange} dataTestId="tp" />);
    await user.click(screen.getByTestId("tp-trigger"));
    await waitFor(() => expect(screen.getByTestId("tp-panel")).toBeInTheDocument());
    await user.click(screen.getByTestId("tp-hour-14"));
    expect(onChange).toHaveBeenLastCalledWith("14:00");
    expect(screen.getByTestId("tp-trigger")).toHaveTextContent("14:00");
    await user.click(screen.getByTestId("tp-minute-30"));
    expect(onChange).toHaveBeenLastCalledWith("14:30");
    expect(screen.getByTestId("tp-trigger")).toHaveTextContent("14:30");
    await user.click(screen.getByTestId("tp-done"));
    await waitFor(() => expect(screen.queryByTestId("tp-panel")).not.toBeInTheDocument());
  });

  it("12-hour mode shows AM/PM and still emits 24h value", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimePicker use12Hours onChange={onChange} dataTestId="tp" />);
    await user.click(screen.getByTestId("tp-trigger"));
    await user.click(screen.getByTestId("tp-hour-2"));
    await user.click(screen.getByTestId("tp-meridiem-PM"));
    expect(onChange).toHaveBeenLastCalledWith("14:00");
    expect(screen.getByTestId("tp-trigger")).toHaveTextContent("2:00 PM");
  });

  it("controlled value follows picks; clear emits null", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Controlled() {
      const [v, setV] = useState<string | null>("09:15");
      return (
        <TimePicker
          value={v}
          onChange={(n) => {
            onChange(n);
            setV(n);
          }}
          name="t"
          dataTestId="tp"
        />
      );
    }
    render(<Controlled />);
    expect(screen.getByTestId("tp-input")).toHaveValue("09:15");
    await user.click(screen.getByTestId("tp-trigger"));
    await user.click(screen.getByTestId("tp-hour-10"));
    expect(screen.getByTestId("tp-input")).toHaveValue("10:15");
    await user.click(screen.getByTestId("tp-clear"));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(screen.getByTestId("tp-input")).toHaveValue("");
  });
});
