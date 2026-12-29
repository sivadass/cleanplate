import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { convertHtmlToJsx } from "./convert";
import { loadManifest } from "./manifest";

const manifest = loadManifest();
const fixturesDir = join(import.meta.dirname, "fixtures");

describe("convertHtmlToJsx", () => {
  it("converts a tagged Button", () => {
    const { jsx } = convertHtmlToJsx(
      `<button data-cp="Button" data-cp-variant="outline" data-cp-margin="b-2" class="cp-button cp-button--outline">Save</button>`,
      manifest,
    );
    expect(jsx).toContain('<Button variant="outline" margin="b-2">Save</Button>');
    expect(jsx).not.toContain("cp-button");
  });

  it("passthrough untagged div", () => {
    const { jsx } = convertHtmlToJsx(
      `<div class="wrapper"><button data-cp="Button">Save</button></div>`,
      manifest,
    );
    expect(jsx).toContain('<div className="wrapper">');
    expect(jsx).toContain("<Button>Save</Button>");
  });

  it("hard-fails unknown component", () => {
    expect(() => convertHtmlToJsx(`<div data-cp="Tabs"></div>`, manifest)).toThrow(
      /docs\//,
    );
  });

  it("maps Button prefixIcon and strips painted icon slots", () => {
    const { jsx } = convertHtmlToJsx(
      `<button data-cp="Button" data-cp-prefix-icon="add" class="cp-button cp-button--medium cp-button--has-prefix"><span class="cp-icon cp-button__prefix-icon" aria-hidden="true">add</span>Next</button>`,
      manifest,
    );
    expect(jsx).toContain('<Button prefixIcon="add">Next</Button>');
    expect(jsx).not.toContain("cp-button__prefix-icon");
    expect(jsx).not.toContain("<span");
  });

  it("allows Button size large", () => {
    const { jsx } = convertHtmlToJsx(
      `<button data-cp="Button" data-cp-size="large" class="cp-button cp-button--large">Go</button>`,
      manifest,
    );
    expect(jsx).toContain('<Button size="large">Go</Button>');
  });

  it("allows FormControls.Input size small", () => {
    const { jsx } = convertHtmlToJsx(
      `<div data-cp="FormControls.Input" data-cp-label="Email" data-cp-size="small" class="cp-form-field cp-form-field--small"></div>`,
      manifest,
    );
    expect(jsx).toContain('<FormControls.Input label="Email" size="small" />');
  });

  it("hard-fails illegal enum", () => {
    expect(() =>
      convertHtmlToJsx(
        `<button data-cp="Button" data-cp-variant="primary">X</button>`,
        manifest,
      ),
    ).toThrow(/variant/);
  });

  it("strips inline geometry", () => {
    const { jsx } = convertHtmlToJsx(
      `<div data-cp="Dropdown" data-cp-placement="bottom-start"><button data-cp-slot="trigger" data-cp="Button">A</button><div data-cp-slot="content" style="top: 8px; left: 0">x</div></div>`,
      manifest,
    );
    expect(jsx).not.toMatch(/top:/);
    expect(jsx).toContain('placement="bottom-start"');
  });

  it("hard-fails unknown data-cp-* props", () => {
    expect(() =>
      convertHtmlToJsx(
        `<button data-cp="Button" data-cp-href="/x">X</button>`,
        manifest,
      ),
    ).toThrow(/Unknown prop "href".*docs\//);
  });

  it("hard-fails function props", () => {
    expect(() =>
      convertHtmlToJsx(
        `<button data-cp="Button" data-cp-on-click="handler">X</button>`,
        manifest,
      ),
    ).toThrow(/onClick|on-click|docs\//);
  });

  it("converts FilterBar fields into a fields array", () => {
    const { jsx } = convertHtmlToJsx(
      `<div data-cp="FilterBar" class="cp-filter-bar">
      <div data-cp-type="search" data-cp-id="q" data-cp-label="Search" data-cp-placement="bar" data-cp-placeholder="Find"></div>
      <div data-cp-type="select" data-cp-id="status" data-cp-label="Status" data-cp-placement="bar">
        <div data-cp-value="active" data-cp-label="Active"></div>
      </div>
      <div data-cp-type="dateRange" data-cp-id="due" data-cp-label="Due" data-cp-placement="drawer"></div>
    </div>`,
      manifest,
    );
    expect(jsx).toContain("<FilterBar");
    expect(jsx).toContain('type: "search"');
    expect(jsx).toContain('id: "q"');
    expect(jsx).toContain('placeholder: "Find"');
    expect(jsx).toContain('type: "select"');
    expect(jsx).toContain('value: "active"');
    expect(jsx).toContain('type: "dateRange"');
    expect(jsx).not.toContain("onChange");
    expect(jsx).not.toContain("values=");
    expect(jsx).not.toContain("buttonLabel");
  });

  it("converts a custom FilterBar button label", () => {
    const { jsx } = convertHtmlToJsx(
      `<div data-cp="FilterBar" data-cp-button-label="More filters" class="cp-filter-bar">
      <div data-cp-type="search" data-cp-id="q" data-cp-label="Search" data-cp-placement="drawer"></div>
    </div>`,
      manifest,
    );
    expect(jsx).toContain('buttonLabel="More filters"');
  });

  it("converts a FilterBar bar field max width", () => {
    const { jsx } = convertHtmlToJsx(
      `<div data-cp="FilterBar" data-cp-field-max-width="320px" class="cp-filter-bar">
      <div data-cp-type="search" data-cp-id="q" data-cp-label="Search" data-cp-placement="bar"></div>
    </div>`,
      manifest,
    );
    expect(jsx).toContain('fieldMaxWidth="320px"');
  });

  it("hard-fails Table without recipe", () => {
    expect(() =>
      convertHtmlToJsx(`<div data-cp="Table" class="cp-table"></div>`, manifest),
    ).toThrow(/recipe|docs\/Table/);
  });

  it("converts Table desktop recipe with columns and data", () => {
    const { jsx } = convertHtmlToJsx(
      `<div data-cp="Table" data-cp-recipe="desktop" class="cp-table"><table><thead><tr><th data-cp-col="name">Name</th></tr></thead><tbody><tr><td data-cp-field="name">Ada</td></tr></tbody></table></div>`,
      manifest,
    );
    expect(jsx).toContain('recipe="desktop"');
    expect(jsx).toContain("columns={");
    expect(jsx).toContain('title: "Name"');
    expect(jsx).toContain('name: "Ada"');
  });

  it("hard-fails AppShell without recipe", () => {
    expect(() =>
      convertHtmlToJsx(`<div data-cp="AppShell"></div>`, manifest),
    ).toThrow(/recipe|docs\/AppShell/);
  });

  it("toast fixture is a single card", () => {
    const html = readFileSync(
      join(fixturesDir, "toast.single.html"),
      "utf8",
    );
    expect(html.split('data-cp="Toast"').length - 1).toBe(1);
  });

  it("modal fixture is not nested in overflow hidden", () => {
    const html = readFileSync(join(fixturesDir, "modal.open.html"), "utf8");
    expect(html).toMatch(/cp-modal-overlay/);
    expect(html).not.toMatch(/overflow:\s*hidden/);
  });

  it("dropdown strips geometry and maps placement + slots", () => {
    const html = readFileSync(join(fixturesDir, "dropdown.open.html"), "utf8");
    const { jsx } = convertHtmlToJsx(html, manifest);
    expect(jsx).not.toMatch(/top:/);
    expect(jsx).not.toMatch(/left:/);
    expect(jsx).toContain('placement="bottom-start"');
    expect(jsx).toContain("trigger={");
    expect(jsx).toContain("content={");
  });
});

describe("html-to-jsx fixtures", () => {
  const htmlFixtures = readdirSync(fixturesDir).filter((file) =>
    file.endsWith(".html"),
  );

  for (const file of htmlFixtures) {
    it(`fixture ${file}`, () => {
      const html = readFileSync(join(fixturesDir, file), "utf8");
      const expected = readFileSync(
        join(fixturesDir, file.replace(/\.html$/, ".jsx")),
        "utf8",
      ).trim();
      expect(convertHtmlToJsx(html, loadManifest()).jsx.trim()).toBe(expected);
    });
  }
});

describe("Badge conversion", () => {
  it("maps Badge props and drops painted children", () => {
    const { jsx } = convertHtmlToJsx(
      `<span data-cp="Badge" data-cp-label="Passed" data-cp-variant="success" data-cp-appearance="bordered" data-cp-prefix-icon="check_circle"><span class="cp-icon cp-badge__icon">check_circle</span><span class="cp-badge__label">Passed</span></span>`,
      manifest,
    );
    expect(jsx).toBe(
      '<Badge label="Passed" variant="success" appearance="bordered" prefixIcon="check_circle" />',
    );
  });

  it("reads a Badge label from its text when the attribute is absent", () => {
    const { jsx } = convertHtmlToJsx(
      `<span data-cp="Badge"><span class="cp-badge__dot"></span><span class="cp-badge__label">New</span></span>`,
      manifest,
    );
    expect(jsx).toBe('<Badge label="New" />');
  });

  it("rejects an illegal Badge appearance", () => {
    expect(() =>
      convertHtmlToJsx(`<span data-cp="Badge" data-cp-appearance="glass"></span>`, manifest),
    ).toThrow(/appearance/);
  });
});

describe("Alert message", () => {
  const convert = (html: string) => convertHtmlToJsx(html, loadManifest()).jsx;

  it("uses the element text when data-cp-message is absent", () => {
    expect(convert('<div data-cp="Alert">Saved!</div>')).toBe('<Alert message="Saved!" />');
  });

  it("reads .cp-alert-message and drops preview markup", () => {
    const html =
      '<div data-cp="Alert"><span>info</span><p class="cp-alert-message">Saved!</p><button>Undo</button></div>';
    expect(convert(html)).toBe('<Alert message="Saved!" />');
  });

  it("throws rather than lose the message", () => {
    expect(() => convert('<div data-cp="Alert"><p>Saved!</p></div>')).toThrow(/data-cp-message/);
  });
});
