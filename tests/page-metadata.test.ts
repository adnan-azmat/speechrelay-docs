import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { metadata as layout } from "@/app/layout";
import { DOCS_ORIGIN } from "@/lib/nav";
import { APP_DIR, appRoutes } from "./helpers/app-routes";
import { textOf } from "./helpers/html";

type PageModule = {
  default: ComponentType;
  metadata?: {
    title?: string;
    description?: string;
    alternates?: { canonical?: string };
    openGraph?: { title?: string; url?: string; images?: { url: string }[] };
  };
};

const pages = await Promise.all(
  appRoutes().map(async (route) => ({
    route,
    module: (await import(
      `${APP_DIR}${route.slice(1)}/page.tsx`
    )) as PageModule,
  })),
);

describe("page descriptions and canonical URLs (#141)", () => {
  it("gives every route its own description, not the site-wide one", () => {
    const descriptions = pages.map(
      ({ module }) => module.metadata?.description,
    );
    for (const { route, module } of pages) {
      const description = module.metadata?.description;
      expect(description, route).toBeTypeOf("string");
      expect(description, route).not.toBe(layout.description);
      expect(description!.length, route).toBeLessThanOrEqual(160);
    }
    expect(new Set(descriptions).size).toBe(pages.length);
  });

  it("states no number the page itself does not state", () => {
    for (const { route, module } of pages) {
      const body = textOf(renderToStaticMarkup(createElement(module.default)));
      for (const number of module.metadata!.description!.match(
        /\d+(?:[.,]\d+)*/g,
      ) ?? [])
        expect(body, `${route} description says ${number}`).toContain(number);
    }
  });

  it("gives every route a share card for that page, on the docs host (#152)", () => {
    for (const { route, module } of pages) {
      const og = module.metadata?.openGraph;
      expect(og?.title, route).toBe(module.metadata?.title);
      expect(og?.url, route).toBe(new URL(route, DOCS_ORIGIN).href);
      expect(og?.images, route).toHaveLength(1);
    }
  });

  it("points each canonical link at the page's own URL on the docs host", () => {
    expect(String(layout.metadataBase)).toBe(`${DOCS_ORIGIN}/`);
    for (const { route, module } of pages) {
      const canonical = new URL(
        module.metadata?.alternates?.canonical ?? "",
        layout.metadataBase!,
      );
      expect(canonical.href, route).toBe(new URL(route, DOCS_ORIGIN).href);
    }
  });
});
