import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { expectPublicClass } from "../../test/class-contract";
import Table from "./Table";

const columns = [
  { id: "name", title: "Name" },
  { id: "role", title: "Role" },
];

const data = [
  { name: "Ada", role: "Engineer" },
  { name: "Grace", role: "Scientist" },
];

const mobileColumns = {
  title: "name",
  subtitle: "role",
};

describe("Table public classes", () => {
  const originalInnerWidth = window.innerWidth;

  beforeEach(() => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 1024,
    });
  });

  afterEach(() => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: originalInnerWidth,
    });
    vi.restoreAllMocks();
  });

  it("renders desktop table with cp-table and cp-table-core", () => {
    const { container } = render(
      <Table columns={columns} data={data} hidePagination />,
    );

    const root = container.firstElementChild;
    expect(root).toBeTruthy();
    expectPublicClass(root!, "cp-table");

    const table = container.querySelector("table");
    expect(table).toBeTruthy();
    expectPublicClass(table!, "cp-table-core");
    expect(screen.getByText("Ada")).toBeInTheDocument();
  });

  it("renders MediaObject rows on narrow viewport when mobileColumns is set", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 375,
    });

    const { container } = render(
      <Table
        columns={columns}
        data={data}
        mobileColumns={mobileColumns}
        hidePagination
      />,
    );

    expect(container.querySelector("table")).toBeNull();
    expectPublicClass(
      container.querySelector("[class*='cp-media-object']")!,
      "cp-media-object",
    );
    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(screen.getByText("Engineer")).toBeInTheDocument();
  });

  it("adds the compact class only for the compact variant", () => {
    const { container } = render(
      <Table columns={columns} data={data} variant="compact" />,
    );

    expectPublicClass(container.firstElementChild!, "cp-table--compact");
  });

  it("activates a clickable row with Enter and Space", () => {
    const onRowClick = vi.fn();
    const { container } = render(
      <Table columns={columns} data={data} onRowClick={onRowClick} />,
    );
    const row = container.querySelector("tbody tr")!;

    expect(row.getAttribute("tabindex")).toBe("0");
    fireEvent.keyDown(row, { key: "Enter" });
    fireEvent.keyDown(row, { key: " " });
    fireEvent.keyDown(row.querySelector("td")!, { key: "Enter" });

    expect(onRowClick).toHaveBeenCalledTimes(2);
    expect(onRowClick).toHaveBeenLastCalledWith(data[0]);
  });

  it("keeps rows out of the tab order without onRowClick", () => {
    const { container } = render(<Table columns={columns} data={data} />);

    expect(
      container.querySelector("tbody tr")!.hasAttribute("tabindex"),
    ).toBe(false);
  });

  it("aligns custom-rendered cells using the column textAlign", () => {
    const { container } = render(
      <Table
        columns={[
          { id: "name", title: "Name", customRender: () => <span>A</span> },
          {
            id: "role",
            title: "Role",
            textAlign: "center",
            customRender: () => <span>B</span>,
          },
          {
            id: "total",
            title: "Total",
            textAlign: "right",
            customRender: () => <span>C</span>,
          },
        ]}
        data={data}
      />,
    );

    const cells = container.querySelectorAll<HTMLElement>(
      "tbody tr:first-child td",
    );
    expect(Array.from(cells, (cell) => cell.style.textAlign)).toEqual([
      "left",
      "center",
      "right",
    ]);
  });
});
