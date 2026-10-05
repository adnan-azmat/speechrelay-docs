import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Article } from "@/components/article";
import { CodeBlockView, copyText, overflows } from "@/components/code-block";
import { DOC_PAGES, type Block, type DocPage } from "@/lib/content";
import { NAV_ITEMS } from "@/lib/nav";

function page(blocks: readonly Block[]): DocPage {
  return { title: "Probe", lede: "Probe lede.", description: "Probe.", blocks };
}

function headings(count: number): Block[] {
  return Array.from({ length: count }, (_, index) => ({
    kind: "heading" as const,
    id: `heading-${index + 1}`,
    text: `Heading ${index + 1}`,
  }));
}

describe("article presentation (#122)", () => {
  it("gives every heading an anchor that links to its own id and takes focus", () => {
    const html = renderToStaticMarkup(
      <Article page={page(headings(2))} path="/probe" />,
    );
    for (const id of ["heading-1", "heading-2"]) {
      expect(html).toContain(`<h2 id="${id}" tabindex="-1">`);
      expect(html).toContain(`href="#${id}"`);
      expect(html).toContain(`aria-label="Link to Heading`);
    }
  });

  it("renders a contents list only when the page has more than four headings", () => {
    const long = renderToStaticMarkup(
      <Article page={page(headings(5))} path="/probe" />,
    );
    expect(long).toContain("On this page");
    for (let index = 1; index <= 5; index += 1) {
      expect(long).toContain(`href="#heading-${index}">Heading ${index}</a>`);
    }
    const short = renderToStaticMarkup(
      <Article page={page(headings(4))} path="/probe" />,
    );
    expect(short).not.toContain("On this page");
  });

  it("pages in nav order and omits the ends", () => {
    for (const [index, item] of NAV_ITEMS.entries()) {
      const html = renderToStaticMarkup(
        <Article page={page(headings(1))} path={item.href} />,
      );
      const previous = NAV_ITEMS[index - 1];
      const next = NAV_ITEMS[index + 1];
      if (previous) {
        expect(html, `${item.href} previous`).toContain(
          `href="${previous.href}" rel="prev"`,
        );
      } else {
        expect(html, `${item.href} has no previous`).not.toContain(
          'rel="prev"',
        );
      }
      if (next) {
        expect(html, `${item.href} next`).toContain(
          `href="${next.href}" rel="next"`,
        );
      } else {
        expect(html, `${item.href} has no next`).not.toContain('rel="next"');
      }
    }
  });

  it("labels a code block and gives it a keyboard copy control", () => {
    const html = renderToStaticMarkup(
      <Article
        page={page([{ kind: "code", lang: "json", code: '{"a":1}' }])}
        path="/probe"
      />,
    );
    expect(html).toContain(">json<");
    expect(html).toContain("<button");
    expect(html).toContain('role="status"');
    // Nothing measured yet on the server, so the served markup carries no tab
    // stop; the client component adds one only once it sees an overflow.
    expect(html).not.toContain("tabindex");
  });
});

describe("keyboard reachability of a scroll container (#143)", () => {
  const code = '{"a":1}';

  function block(scrollable: boolean) {
    return renderToStaticMarkup(
      <CodeBlockView
        code={code}
        lang="json"
        result={null}
        scrollable={scrollable}
        containerRef={{ current: null }}
        onCopy={() => {}}
      />,
    );
  }

  it("names a focusable container with a region role", () => {
    const html = block(true);
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('role="region"');
    expect(html).toContain('aria-label="json code sample"');
  });

  it("leaves a fitting block out of the tab order", () => {
    const html = block(false);
    expect(html).not.toContain("tabindex");
    expect(html).not.toContain('role="region"');
    expect(html).not.toContain("aria-label");
  });

  it("treats a block as scrollable only when its content is wider than its box", () => {
    expect(overflows({ scrollWidth: 420, clientWidth: 400 })).toBe(true);
    expect(overflows({ scrollWidth: 400, clientWidth: 400 })).toBe(false);
    expect(overflows({ scrollWidth: 0, clientWidth: 0 })).toBe(false);
  });
});

describe("copy control (#180)", () => {
  it("copies the block's code and reports success in text", async () => {
    const written: string[] = [];
    const result = await copyText("session.create", {
      writeText: async (text: string) => {
        written.push(text);
      },
    });
    expect(written).toEqual(["session.create"]);
    expect(result).toEqual({ tone: "success", text: "Copied" });
  });

  it("reports a refused clipboard and leaves the code to be selected", async () => {
    const result = await copyText("session.create", {
      writeText: async () => {
        throw new Error("denied");
      },
    });
    expect(result.tone).toBe("danger");
    expect(result.text).toContain("select the code");
  });

  it("reports an unavailable clipboard the same way", async () => {
    const result = await copyText("session.create", undefined);
    expect(result.tone).toBe("danger");
    expect(result.text).toContain("select the code");
  });
});

describe("page ledes (#317)", () => {
  it("renders inline code in every lede, never a backtick", () => {
    for (const [route, doc] of Object.entries(DOC_PAGES)) {
      const html = renderToStaticMarkup(<Article page={doc} path={route} />);
      const lede = /<\/h1><p>(.*?)<\/p>/s.exec(html)?.[1];
      expect(lede, `${route} lede`).toBeDefined();
      expect(lede, `${route} lede`).not.toContain("`");
      if (route === "/streaming") {
        expect(lede).toContain("receive on <code>/v1/stream</code>,");
      }
    }
  });
});
