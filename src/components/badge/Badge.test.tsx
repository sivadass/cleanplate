import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Badge from "./Badge";
import { expectPublicClass } from "../../test/class-contract";

describe("Badge public classes", () => {
  it("root uses cp-badge and warning variant", () => {
    const { container } = render(<Badge label="New" variant="warning" />);
    const el = container.firstElementChild!;
    expectPublicClass(el, "cp-badge");
    expectPublicClass(el, "cp-badge--warning");
  });

  it("does not emit data-cp by default", () => {
    const { container } = render(<Badge label="New" />);
    expect(container.firstElementChild!.getAttribute("data-cp")).toBeNull();
  });

  it.each(["default", "info", "success", "warning", "error", "promo", "discovery"] as const)(
    "sets the %s tone class",
    (variant) => {
      const { container } = render(<Badge label="x" variant={variant} />);
      expectPublicClass(container.firstElementChild!, `cp-badge--${variant}`);
    },
  );

  it.each(["outline", "subtle", "strong", "solid", "gradient", "bordered"] as const)(
    "sets the %s appearance class",
    (appearance) => {
      const { container } = render(<Badge label="x" appearance={appearance} />);
      expectPublicClass(container.firstElementChild!, `cp-badge--${appearance}`);
    },
  );

  it("renders a span, solid and rounded by default, with pill opt-in", () => {
    const { container, rerender } = render(<Badge label="x" />);
    const root = () => container.firstElementChild!;
    expect(root().tagName).toBe("SPAN");
    expectPublicClass(root(), "cp-badge--solid");
    expectPublicClass(root(), "cp-badge--rounded");
    rerender(<Badge label="x" shape="pill" />);
    expectPublicClass(root(), "cp-badge--pill");
  });

  it("shows a hidden dot", () => {
    const { container } = render(<Badge label="x" hasDot />);
    expect(container.querySelector(".cp-badge__dot")).toHaveAttribute("aria-hidden", "true");
  });

  it("prefers the icon over the dot", () => {
    const { container } = render(<Badge label="x" hasDot prefixIcon="check_circle" />);
    expect(container.querySelector(".cp-badge__icon")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".cp-badge__dot")).toBeNull();
  });

  it("sets the disabled class", () => {
    const { container } = render(<Badge label="x" isDisabled />);
    expectPublicClass(container.firstElementChild!, "cp-badge--disabled");
  });
});
