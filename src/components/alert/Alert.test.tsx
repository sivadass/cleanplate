import { act, fireEvent, render } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import Alert from "./Alert";
import { expectPublicClass } from "../../test/class-contract";

describe("Alert actions", () => {
  it("renders no action area by default", () => {
    const { queryByRole } = render(<Alert message="Saved" />);
    expect(queryByRole("button")).toBeNull();
  });

  it("calls each action without dismissing the alert", () => {
    const onPrimary = vi.fn();
    const onSecondary = vi.fn();
    const onDismiss = vi.fn();
    const { getByRole, queryByText } = render(
      <Alert
        message="Trial ending"
        onDismiss={onDismiss}
        primaryAction={{ label: "Upgrade", onClick: onPrimary }}
        secondaryAction={{ label: "Later", onClick: onSecondary }}
      />,
    );
    fireEvent.click(getByRole("button", { name: "Upgrade" }));
    fireEvent.click(getByRole("button", { name: "Later" }));
    expect(onPrimary).toHaveBeenCalledOnce();
    expect(onSecondary).toHaveBeenCalledOnce();
    expect(onDismiss).not.toHaveBeenCalled();
    expect(queryByText("Trial ending")).not.toBeNull();
  });

  it("labels the close button and dismisses", () => {
    const onDismiss = vi.fn();
    const { getByRole, container } = render(
      <Alert message="Saved" canDismiss onDismiss={onDismiss} />,
    );
    fireEvent.click(getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledOnce();
    expect(container.firstElementChild).toBeNull();
  });
});

describe("Alert accessibility", () => {
  const actions = {
    primaryAction: { label: "Upgrade", onClick: () => {} },
    secondaryAction: { label: "Later", onClick: () => {} },
  };
  const labels = (buttons: HTMLElement[]) => buttons.map((b) => b.textContent);

  const stubWideScreen = () =>
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("orders actions primary first on narrow screens", () => {
    const { getAllByRole } = render(<Alert message="Trial" {...actions} />);
    expect(labels(getAllByRole("button"))).toEqual(["Upgrade", "Later"]);
  });

  it("puts the primary last in the DOM on wide screens", () => {
    stubWideScreen();
    const { getAllByRole } = render(<Alert message="Trial" {...actions} />);
    expect(labels(getAllByRole("button"))).toEqual(["Later", "Upgrade"]);
  });

  it("hydrates server markup on wide screens without a mismatch", async () => {
    const element = <Alert message="Trial" {...actions} />;
    const container = document.createElement("div");
    container.innerHTML = renderToString(element);
    stubWideScreen();
    const onError = vi.fn();
    await act(async () => {
      hydrateRoot(container, element, { onRecoverableError: onError });
    });
    expect(onError).not.toHaveBeenCalled();
    expect(labels(Array.from(container.querySelectorAll("button")))).toEqual([
      "Later",
      "Upgrade",
    ]);
  });

  it("hides the variant icon from screen readers", () => {
    const { getByText } = render(<Alert message="Saved" variant="success" />);
    expect(getByText("check_circle").getAttribute("aria-hidden")).toBe("true");
  });
});

describe("Alert public classes", () => {
  it("root uses cp-alert and success variant", () => {
    const { container } = render(<Alert message="Saved" variant="success" />);
    const el = container.firstElementChild!;
    expectPublicClass(el, "cp-alert");
    expectPublicClass(el, "cp-alert--success");
  });

  it("does not emit data-cp by default", () => {
    const { container } = render(<Alert message="Saved" />);
    expect(container.firstElementChild!.getAttribute("data-cp")).toBeNull();
  });
});
