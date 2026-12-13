import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Animated from "./Animated";
import { expectPublicClass } from "../../test/class-contract";

describe("Animated public classes", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("root uses cp-animated", () => {
    const { container } = render(<Animated>Content</Animated>);
    const root = container.firstElementChild;
    expect(root).toBeTruthy();
    expectPublicClass(root!, "cp-animated");
  });

  it("does not emit data-cp by default", () => {
    const { container } = render(<Animated>Content</Animated>);
    expect(container.querySelector("[data-cp]")).toBeNull();
  });

  it("becomes visible when a batch ends with an intersecting record", () => {
    let notify: IntersectionObserverCallback = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: IntersectionObserverCallback) {
          notify = callback;
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    const { container } = render(<Animated>Content</Animated>);

    act(() => {
      notify(
        [
          { isIntersecting: false },
          { isIntersecting: true },
        ] as IntersectionObserverEntry[],
        {} as IntersectionObserver,
      );
    });

    expect(container.firstElementChild?.className).toMatch(
      /cp-animated--fade-in-bottom/,
    );
  });
});

