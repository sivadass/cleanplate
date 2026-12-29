import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import SplitButton from "./SplitButton";
import { expectPublicClass } from "../../test/class-contract";

function setup(props = {}) {
  const onClick = vi.fn();
  const onMenuSelect = vi.fn();
  render(
    <SplitButton
      items={[{ key: "draft", label: "Save as draft" }]}
      onMenuSelect={onMenuSelect}
      onClick={onClick}
      {...props}
    >
      Save
    </SplitButton>,
  );
  return {
    onClick,
    onMenuSelect,
    user: userEvent.setup(),
    action: screen.getByRole("button", { name: "Save" }),
    toggle: screen.getByRole("button", { name: "More options" }),
  };
}

describe("SplitButton", () => {
  it("uses public classes and the solid variant", () => {
    const { action, toggle } = setup();
    expectPublicClass(screen.getByRole("group"), "cp-split-button");
    expectPublicClass(action, "cp-split-button__action");
    expectPublicClass(toggle, "cp-split-button__toggle");
    expect(action.className).not.toMatch(/cp-button--(outline|ghost|icon)/);
  });

  it("runs the main action without opening the menu", async () => {
    const { user, action, onClick } = setup();
    await user.click(action);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("reports the chosen key and returns focus to the toggle", async () => {
    const { user, toggle, onClick, onMenuSelect } = setup();
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByText("Save as draft"));
    expect(onMenuSelect).toHaveBeenCalledExactlyOnceWith("draft");
    expect(onClick).not.toHaveBeenCalled();
    expect(toggle).toHaveFocus();
    await vi.waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("closes on Escape and returns focus to the toggle", async () => {
    const { user, toggle } = setup();
    await user.click(toggle);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(toggle).toHaveFocus();
  });

  it("focuses the first item and moves with the arrow keys", async () => {
    const { user, toggle } = setup({
      items: [
        { key: "a", label: "First" },
        { key: "b", label: "Second" },
      ],
    });
    await user.click(toggle);
    const [first, second] = screen.getAllByRole("menuitem");
    expect(first).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(second).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(first).toHaveFocus();
    await user.keyboard("{End}");
    expect(second).toHaveFocus();
  });

  it("closes the menu on Tab", async () => {
    const { user, toggle } = setup();
    await user.click(toggle);
    await user.tab();
    await vi.waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("leaves focus on the main button on Escape", async () => {
    const { user, action } = setup();
    action.focus();
    await user.keyboard("{Escape}");
    expect(action).toHaveFocus();
  });

  it("reports a double-clicked item once", async () => {
    const { user, toggle, onMenuSelect } = setup();
    await user.click(toggle);
    await user.dblClick(screen.getByRole("menuitem"));
    expect(onMenuSelect).toHaveBeenCalledOnce();
  });

  it("closes an open menu when it starts loading", async () => {
    const onMenuSelect = vi.fn();
    const items = [{ key: "draft", label: "Save as draft" }];
    const view = (isLoading: boolean) => (
      <SplitButton items={items} onMenuSelect={onMenuSelect} isLoading={isLoading}>
        Save
      </SplitButton>
    );
    const { rerender } = render(view(false));
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "More options" }));
    rerender(view(true));
    fireEvent.click(screen.getByRole("menuitem"));
    expect(onMenuSelect).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("puts style on the wrapper, not the main button", () => {
    const { action } = setup({ style: { marginTop: "8px" } });
    expect(screen.getByRole("group").style.marginTop).toBe("8px");
    expect(action.getAttribute("style")).toBeNull();
  });

  it("ignores a native disabled prop, keeping both halves in step", () => {
    const { action, toggle } = setup({ disabled: false, isLoading: true });
    expect(action).toBeDisabled();
    expect(toggle).toBeDisabled();
  });

  it.each(["isDisabled", "isLoading"])("disables both buttons when %s", (prop) => {
    const { action, toggle } = setup({ [prop]: true });
    expect(action).toBeDisabled();
    expect(toggle).toBeDisabled();
  });
});
