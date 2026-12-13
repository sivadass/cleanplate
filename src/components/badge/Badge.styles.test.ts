import { compile } from "sass";
import { describe, expect, it } from "vitest";

const css = compile("src/components/badge/Badge.module.scss").css;

describe("Badge styles", () => {
  it.each([
    "default", "info", "success", "warning", "error", "promo", "discovery",
    "outline", "subtle", "strong", "solid", "gradient", "bordered",
    "rounded", "pill", "disabled",
  ])("has a rule for cp-badge--%s", (name) => {
    expect(css).toContain(`.cp-badge--${name}`);
  });

  it.each(["dot", "icon"])("has a rule for cp-badge__%s", (name) => {
    expect(css).toContain(`.cp-badge__${name}`);
  });

  it("lets every tone be rethemed from its base token", () => {
    for (const tone of ["default", "info", "success", "warning", "error", "promo", "discovery"]) {
      expect(css).toContain(`var(--cp-badge-${tone}-color,`);
    }
    expect(css).not.toContain(":root");
  });
});
