import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AppShell from "./AppShell";
import { expectPublicClass } from "../../test/class-contract";
import { CleanPlatePrototypeAttributes } from "../../prototype/CleanPlatePrototypeAttributes";

const STICKY = "cp-app-shell__header--sticky";
const menuItems = [{ label: "Home", value: "home" }];

const getHeaderWrapper = (container: HTMLElement) =>
  container.querySelector(".cp-app-shell__header")!;

describe("AppShell sticky header", () => {
  it("is not sticky by default", () => {
    const { container } = render(
      <AppShell header={{ menuItems }}>Content</AppShell>,
    );
    expect(getHeaderWrapper(container).classList.contains(STICKY)).toBe(false);
  });

  it("makes the header wrapper sticky with stickyHeader", () => {
    const { container } = render(
      <AppShell header={<div>Custom header</div>} stickyHeader>
        Content
      </AppShell>,
    );
    expectPublicClass(getHeaderWrapper(container), STICKY);
  });

  it("uses header.sticky when header is HeaderProps, on the wrapper only", () => {
    const { container } = render(
      <AppShell header={{ menuItems, sticky: true }}>Content</AppShell>,
    );
    const wrapper = getHeaderWrapper(container);
    expectPublicClass(wrapper, STICKY);
    expect(wrapper.querySelector(".cp-header-sticky")).toBeNull();
  });

  it("lets stickyHeader={false} override header.sticky", () => {
    const { container } = render(
      <AppShell header={{ menuItems, sticky: true }} stickyHeader={false}>
        Content
      </AppShell>,
    );
    expect(getHeaderWrapper(container).classList.contains(STICKY)).toBe(false);
  });
});

describe("AppShell sticky sidebar", () => {
  const SIDEBAR_STICKY = "cp-app-shell__sidebar--sticky";
  const sidebar = { items: menuItems };
  const getSidebar = (container: HTMLElement) => container.querySelector("aside")!;

  it("is not sticky by default", () => {
    const { container } = render(
      <AppShell header={{ menuItems }} sidebar={sidebar}>Content</AppShell>,
    );
    expect(getSidebar(container).classList.contains(SIDEBAR_STICKY)).toBe(false);
    expect(container.querySelector(".cp-app-shell__sidebar-inner")).toBeNull();
  });

  it("follows stickyHeader by default", () => {
    const { container } = render(
      <AppShell header={{ menuItems }} sidebar={sidebar} stickyHeader>
        Content
      </AppShell>,
    );
    expectPublicClass(getSidebar(container), SIDEBAR_STICKY);
    expect(
      getSidebar(container).querySelector(".cp-app-shell__sidebar-inner"),
    ).toBeTruthy();
  });

  it("can be turned off while the header stays sticky", () => {
    const { container } = render(
      <AppShell
        header={{ menuItems }}
        sidebar={sidebar}
        stickyHeader
        stickySidebar={false}
      >
        Content
      </AppShell>,
    );
    expect(getSidebar(container).classList.contains(SIDEBAR_STICKY)).toBe(false);
    expectPublicClass(getHeaderWrapper(container), STICKY);
  });

  it("can be sticky without a sticky header, pinned at the top", () => {
    const { container } = render(
      <AppShell sidebar={sidebar} stickySidebar>
        Content
      </AppShell>,
    );
    expectPublicClass(getSidebar(container), SIDEBAR_STICKY);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--cp-app-shell-sticky-top")).toBe("0px");
  });
});

describe("AppShell sticky data-cp attributes", () => {
  const sidebar = { items: menuItems };
  const renderRoot = (ui: React.ReactElement) =>
    render(<CleanPlatePrototypeAttributes>{ui}</CleanPlatePrototypeAttributes>)
      .container.querySelector('[data-cp="AppShell"]')!;

  it("keeps an explicit stickySidebar={false} override", () => {
    const root = renderRoot(
      <AppShell header={{ menuItems }} sidebar={sidebar} stickyHeader stickySidebar={false}>
        Content
      </AppShell>,
    );
    expect(root.getAttribute("data-cp-sticky-header")).toBe("true");
    expect(root.getAttribute("data-cp-sticky-sidebar")).toBe("false");
  });

  it("records a sticky header that comes from header.sticky", () => {
    const root = renderRoot(
      <AppShell header={{ menuItems, sticky: true }} sidebar={sidebar}>
        Content
      </AppShell>,
    );
    expect(root.getAttribute("data-cp-sticky-header")).toBe("true");
  });

  it("records stickyHeader={false} overriding header.sticky", () => {
    const root = renderRoot(
      <AppShell header={{ menuItems, sticky: true }} stickyHeader={false}>
        Content
      </AppShell>,
    );
    expect(root.getAttribute("data-cp-sticky-header")).toBe("false");
  });

  it("emits no sticky attributes by default", () => {
    const root = renderRoot(<AppShell header={{ menuItems }}>Content</AppShell>);
    expect(root.hasAttribute("data-cp-sticky-header")).toBe(false);
    expect(root.hasAttribute("data-cp-sticky-sidebar")).toBe(false);
  });
});
