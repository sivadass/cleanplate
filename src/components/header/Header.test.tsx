import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Header from "./Header";
import { expectPublicClass } from "../../test/class-contract";

describe("Header public classes", () => {
  it("root uses cp-header", () => {
    const { container } = render(
      <Header menuItems={[{ label: "Home", value: "home" }]} />,
    );
    const root = container.firstElementChild;
    expect(root).toBeTruthy();
    expectPublicClass(root!, "cp-header");
  });

  it("does not emit data-cp by default", () => {
    const { container } = render(
      <Header menuItems={[{ label: "Home", value: "home" }]} />,
    );
    expect(container.querySelector("[data-cp]")).toBeNull();
  });

  it("calls onLogoClick when the logo is clicked", () => {
    const onLogoClick = vi.fn();
    const { getByRole } = render(
      <Header menuItems={[]} logoUrl="/logo.svg" onLogoClick={onLogoClick} />,
    );
    fireEvent.click(getByRole("button", { name: "Go to home" }));
    expect(onLogoClick).toHaveBeenCalledTimes(1);
  });

  it("renders a non-interactive logo without onLogoClick", () => {
    const { container, queryByRole } = render(
      <Header menuItems={[]} logoUrl="/logo.svg" />,
    );
    expect(container.querySelector("img")).toBeTruthy();
    expect(queryByRole("button", { name: "Go to home" })).toBeNull();
  });

  it("is not sticky by default", () => {
    const { container } = render(<Header menuItems={[]} />);
    expect(container.firstElementChild!.classList.contains("cp-header-sticky")).toBe(false);
  });

  it("adds cp-header-sticky when sticky is true", () => {
    const { container } = render(<Header menuItems={[]} sticky />);
    expectPublicClass(container.firstElementChild!, "cp-header-sticky");
  });
});
