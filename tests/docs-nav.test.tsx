import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DocsNav, DocsNavList } from "@/components/docs-nav";
import { NAV_GROUPS, NAV_ITEMS } from "@/lib/nav";

const { usePathname } = vi.hoisted(() => ({
  usePathname: vi.fn<() => string | null>(() => null),
}));

vi.mock("next/navigation", () => ({ usePathname }));

function currentHrefs(html: string): string[] {
  return [...html.matchAll(/<a href="([^"]+)"[^>]*aria-current="page"/g)].map(
    (match) => match[1]!,
  );
}

describe("docs navigation (#121)", () => {
  beforeEach(() => usePathname.mockReturnValue(null));

  it("marks the current route's item, and only that one", () => {
    for (const item of NAV_ITEMS) {
      const html = renderToStaticMarkup(<DocsNavList current={item.href} />);
      expect(currentHrefs(html), item.href).toEqual([item.href]);
    }
  });

  it("marks the live route from the pathname hook", () => {
    for (const item of NAV_ITEMS) {
      usePathname.mockReturnValue(item.href);
      const html = renderToStaticMarkup(<DocsNav />);
      expect(currentHrefs(html), item.href).toEqual([item.href]);
    }
  });

  it("marks nothing when the pathname is not a topic or is unresolved", () => {
    expect(
      currentHrefs(renderToStaticMarkup(<DocsNavList current="/not-a-page" />)),
    ).toEqual([]);
    expect(currentHrefs(renderToStaticMarkup(<DocsNav />))).toEqual([]);
  });

  it("renders every group label and every item once, in group order", () => {
    const html = renderToStaticMarkup(<DocsNavList current="/" />);
    let last = -1;
    for (const group of NAV_GROUPS) {
      const labelAt = html.indexOf(group.label);
      expect(labelAt, group.label).toBeGreaterThan(last);
      last = labelAt;
      for (const item of group.items) {
        const itemAt = html.indexOf(`href="${item.href}"`);
        expect(itemAt, item.href).toBeGreaterThan(last);
        last = itemAt;
      }
    }
    expect(html.match(/<li>/g)).toHaveLength(NAV_ITEMS.length);
  });
});

describe("mobile topic disclosure (#209)", () => {
  it("serves a closed native disclosure with the current topic and all links", () => {
    for (const item of NAV_ITEMS) {
      const html = renderToStaticMarkup(<DocsNavList current={item.href} />);
      expect(html).toMatch(/<details[^>]*>/);
      expect(html).not.toMatch(/<details[^>]*\bopen(?:[ =>])/);
      expect(html).toContain(`Documentation topics — ${item.label}</summary>`);
      const content = html.slice(
        html.indexOf("</summary>"),
        html.indexOf("</details>"),
      );
      expect(
        [...content.matchAll(/<a href="([^"]+)"/g)].map((match) => match[1]),
      ).toEqual(NAV_ITEMS.map((item) => item.href));
    }
  });
});
