import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Input, { type InputProps } from "./Input";
import { CleanPlatePrototypeAttributes } from "../../prototype/CleanPlatePrototypeAttributes";

const pw = (props: Partial<InputProps> = {}) => (
  <Input label="Password" type="password" dataTestId="pw" {...props} />
);
const passwordInput = () => screen.getByLabelText("Password") as HTMLInputElement;
const toggle = () => screen.getByTestId("pw-toggle") as HTMLButtonElement;
const queryToggle = () => screen.queryByTestId("pw-toggle");

describe("Input password toggle", () => {
  it("renders a show-password button by default and masks the value", () => {
    render(pw());
    expect(passwordInput().type).toBe("password");
    expect(toggle().getAttribute("aria-label")).toBe("Show password");
    expect(toggle().getAttribute("aria-pressed")).toBe("false");
    expect(toggle().getAttribute("aria-controls")).toBe(passwordInput().id);
    expect(toggle().getAttribute("type")).toBe("button");
  });

  it("reveals and re-masks the value on click, keeping the value", () => {
    render(pw({ defaultValue: "s3cret" }));
    fireEvent.click(toggle());
    expect(passwordInput().type).toBe("text");
    expect(passwordInput().value).toBe("s3cret");
    expect(toggle().getAttribute("aria-label")).toBe("Hide password");
    expect(toggle().getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(toggle());
    expect(passwordInput().type).toBe("password");
  });

  it("does not submit the surrounding form", () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(<form onSubmit={onSubmit}>{pw()}</form>);
    fireEvent.click(toggle());
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("re-masks when disabled and stays masked when re-enabled", () => {
    const { rerender } = render(pw());
    fireEvent.click(toggle());
    expect(passwordInput().type).toBe("text");
    rerender(pw({ isDisabled: true }));
    expect(passwordInput().type).toBe("password");
    expect(toggle().disabled).toBe(true);
    rerender(pw());
    expect(passwordInput().type).toBe("password");
    expect(toggle().getAttribute("aria-pressed")).toBe("false");
  });

  it("re-masks before the form's submit handler runs", () => {
    let typeAtSubmit = "";
    const onSubmit = vi.fn((e: React.FormEvent) => {
      e.preventDefault();
      typeAtSubmit = passwordInput().type;
    });
    render(<form onSubmit={onSubmit}>{pw()}</form>);
    fireEvent.click(toggle());
    expect(passwordInput().type).toBe("text");
    fireEvent.submit(passwordInput().form as HTMLFormElement);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(typeAtSubmit).toBe("password");
    expect(passwordInput().type).toBe("password");
  });

  it("can be turned off with showPasswordToggle={false}", () => {
    render(pw({ showPasswordToggle: false }));
    expect(queryToggle()).toBeNull();
    expect(passwordInput().type).toBe("password");
  });

  it("ignores prefix/suffix while the toggle is shown, without dangling aria refs", () => {
    render(pw({ prefix: "$", suffix: "kg", error: "Too short" }));
    expect(screen.queryByTestId("pw-prefix")).toBeNull();
    expect(screen.queryByTestId("pw-suffix")).toBeNull();
    expect(toggle()).toBeTruthy();
    const ids = (passwordInput().getAttribute("aria-describedby") ?? "")
      .split(" ")
      .filter(Boolean);
    expect(ids).toEqual([`${passwordInput().id}-error`]);
    ids.forEach((id) => expect(document.getElementById(id)).not.toBeNull());
  });

  it("does not render a toggle for non-password types", () => {
    render(pw({ type: "text" }));
    expect(queryToggle()).toBeNull();
  });

  it("emits data-cp-show-password-toggle only when turned off", () => {
    const withProto = (props: Partial<InputProps> = {}) => (
      <CleanPlatePrototypeAttributes>
        <Input label="Password" type="password" {...props} />
      </CleanPlatePrototypeAttributes>
    );
    const { container, rerender } = render(withProto());
    const root = () => container.querySelector("[data-cp]") as HTMLElement;
    expect(root().getAttribute("data-cp-show-password-toggle")).toBeNull();
    rerender(withProto({ showPasswordToggle: false }));
    expect(root().getAttribute("data-cp-show-password-toggle")).toBe("false");
  });
});
