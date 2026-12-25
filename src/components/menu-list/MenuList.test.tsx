import { readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import MenuList from "./MenuList";
import { expectPublicClass } from "../../test/class-contract";

describe("MenuList public classes", () => {
  it("root uses cp-menu-list", () => {
    const { container } = render(
      <MenuList
        items={[{ label: "Home", value: "home" }]}
        activeItem="home"
      />,
    );
    const root = container.firstElementChild;
    expect(root).toBeTruthy();
    expectPublicClass(root!, "cp-menu-list");
  });

  it("puts icon size, alignment, and label color on public menu-list classes", () => {
    const scss = readFileSync(
      "src/components/menu-list/MenuList.module.scss",
      "utf8",
    );
    expect(scss).toMatch(/\.cp-menu-list\s*\{/);
    expect(scss).toMatch(
      /\.cp-menu-list a,\s*\n\.cp-menu-list-wrapper a/,
    );
    expect(scss).toMatch(/\.cp-menu-list a[\s\S]*?align-items:\s*center/);
    expect(scss).toMatch(
      /\.cp-menu-list \.cp-icon\.cp-menu-list-item-icon[\s\S]*?font-size:\s*24px/,
    );
    expect(scss).toMatch(
      /\.cp-menu-list \.cp-typography\.cp-menu-list-item-label[\s\S]*?color:\s*var\(--primary-brand\)/,
    );
  });

  it("does not emit data-cp by default", () => {
    const { container } = render(
      <MenuList items={[{ label: "Home", value: "home" }]} />,
    );
    expect(container.querySelector("[data-cp]")).toBeNull();
  });

  it("does not hide items behind a visibility observer", () => {
    const { container } = render(
      <MenuList items={[{ label: "Home", value: "home" }]} />,
    );
    expect(container.querySelector("li")?.className).not.toMatch(/cp-animated/);
  });

  it("sets an animation delay per item by default", () => {
    const { container } = render(
      <MenuList
        items={[
          { label: "Home", value: "home" },
          { label: "Posts", value: "posts" },
        ]}
      />,
    );
    const lis = container.querySelectorAll("li");
    expect(lis[1]!.getAttribute("style")).toContain("animation-delay: 100ms");
  });

  it("animated={false} adds the static modifier and drops inline delays", () => {
    const { container } = render(
      <MenuList
        animated={false}
        items={[
          { label: "Home", value: "home" },
          { label: "Posts", value: "posts" },
        ]}
      />,
    );
    expectPublicClass(container.firstElementChild!, "cp-menu-list--static");
    container.querySelectorAll("li").forEach((li) => {
      expect(li.getAttribute("style")).toBeNull();
    });
  });
});

describe("MenuList groups", () => {
  const GROUPS = [
    {
      label: "Workspace",
      items: [
        { label: "Dashboard", value: "/" },
        { label: "Projects", value: "/projects" },
      ],
    },
    {
      id: "billing",
      label: "Billing",
      collapsible: true,
      defaultCollapsed: true,
      items: [{ label: "Invoices", value: "/invoices" }],
    },
  ];

  it("renders a label per group and groups take precedence over items", () => {
    render(
      <MenuList
        groups={GROUPS}
        items={[{ label: "Ignored", value: "ignored" }]}
        direction="vertical"
      />,
    );
    expect(screen.getByText("Workspace")).toBeTruthy();
    expect(screen.getAllByRole("group")).toHaveLength(2);
    expect(screen.queryByText("Ignored")).toBeNull();
  });

  it("labels each group for assistive tech", () => {
    render(<MenuList groups={GROUPS} direction="vertical" />);
    expect(screen.getByRole("group", { name: "Workspace" })).toBeTruthy();
  });

  it("non-collapsible groups have no toggle button", () => {
    render(<MenuList groups={GROUPS} direction="vertical" />);
    expect(screen.queryByRole("button", { name: /Workspace/ })).toBeNull();
  });

  it("toggles a collapsible group and reports the new state", () => {
    const toggles: Array<[string, boolean]> = [];
    const { container } = render(
      <MenuList
        groups={GROUPS}
        direction="vertical"
        onGroupToggle={(id, collapsed) => toggles.push([id, collapsed])}
      />,
    );
    const button = screen.getByRole("button", { name: /Billing/ });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    const body = container.querySelector(
      `#${CSS.escape(button.getAttribute("aria-controls")!)}`,
    );
    expect(body).toBeTruthy();

    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(toggles).toEqual([
      ["billing", false],
      ["billing", true],
    ]);
  });

  it("starts a collapsed group expanded when it contains the active item", () => {
    render(
      <MenuList groups={GROUPS} activeItem="/invoices" direction="vertical" />,
    );
    expect(
      screen.getByRole("button", { name: /Billing/ }).getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("staggers animation across visible groups only", () => {
    const { container } = render(
      <MenuList
        direction="vertical"
        groups={[
          {
            label: "Hidden",
            collapsible: true,
            defaultCollapsed: true,
            items: [
              { label: "A", value: "a" },
              { label: "B", value: "b" },
            ],
          },
          GROUPS[0]!,
        ]}
      />,
    );
    const delays = [...container.querySelectorAll("li")].map((li) =>
      li.getAttribute("style"),
    );
    expect(delays[2]).toContain("animation-delay: 0ms");
    expect(delays[3]).toContain("animation-delay: 100ms");
  });

  it("caps the stagger delay for long menus", () => {
    const many = Array.from({ length: 20 }, (_, i) => ({
      label: `Item ${i}`,
      value: `/${i}`,
    }));
    const { container } = render(<MenuList items={many} />);
    const last = [...container.querySelectorAll("li")].pop()!;
    expect(last.getAttribute("style")).toContain("animation-delay: 800ms");
  });

  it("expands a collapsed group when activeItem moves into it", () => {
    const { rerender } = render(
      <MenuList groups={GROUPS} activeItem="/" direction="vertical" />,
    );
    const button = () => screen.getByRole("button", { name: /Billing/ });
    expect(button().getAttribute("aria-expanded")).toBe("false");
    rerender(
      <MenuList groups={GROUPS} activeItem="/invoices" direction="vertical" />,
    );
    expect(button().getAttribute("aria-expanded")).toBe("true");
  });

  it("does not re-close a group when activeItem leaves it", () => {
    const { rerender } = render(
      <MenuList groups={GROUPS} activeItem="/invoices" direction="vertical" />,
    );
    rerender(<MenuList groups={GROUPS} activeItem="/" direction="vertical" />);
    expect(
      screen.getByRole("button", { name: /Billing/ }).getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("honours defaultCollapsed for groups that arrive after mount", () => {
    const { rerender } = render(<MenuList groups={[]} direction="vertical" />);
    rerender(<MenuList groups={GROUPS} direction="vertical" />);
    expect(
      screen.getByRole("button", { name: /Billing/ }).getAttribute("aria-expanded"),
    ).toBe("false");
  });

  it("keeps same-label groups independent", () => {
    render(
      <MenuList
        direction="vertical"
        groups={[
          { label: "Settings", collapsible: true, items: [{ label: "A", value: "a" }] },
          { label: "Settings", collapsible: true, items: [{ label: "B", value: "b" }] },
        ]}
      />,
    );
    const [first, second] = screen.getAllByRole("button", { name: /Settings/ });
    fireEvent.click(first!);
    expect(first!.getAttribute("aria-expanded")).toBe("false");
    expect(second!.getAttribute("aria-expanded")).toBe("true");
  });

  it("supports controlled collapsedGroups", () => {
    const toggles: Array<[string, boolean]> = [];
    const { rerender } = render(
      <MenuList
        groups={GROUPS}
        direction="vertical"
        collapsedGroups={{ billing: false }}
        onGroupToggle={(id, c) => toggles.push([id, c])}
      />,
    );
    const button = () => screen.getByRole("button", { name: /Billing/ });
    expect(button().getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(button());
    // Parent hasn't updated the prop yet, so it stays open.
    expect(button().getAttribute("aria-expanded")).toBe("true");
    expect(toggles).toEqual([["billing", true]]);
    rerender(
      <MenuList groups={GROUPS} direction="vertical" collapsedGroups={{ billing: true }} />,
    );
    expect(button().getAttribute("aria-expanded")).toBe("false");
  });
});
