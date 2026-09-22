import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ComponentType } from "react";
import RootLayout from "@/app/layout";
import HomePage from "@/app/page";
import QuickstartPage from "@/app/quickstart/page";
import AuthenticationPage from "@/app/authentication/page";
import StreamingPage from "@/app/streaming/page";
import ResumePage from "@/app/resume/page";
import BatchPage from "@/app/batch/page";
import ErrorsPage from "@/app/errors/page";
import LimitsPage from "@/app/limits/page";
import EndpointsPage from "@/app/endpoints/page";
import PricingPage from "@/app/pricing/page";
import RetentionPage from "@/app/retention/page";
import { DOC_PAGES } from "@/lib/content";
import { NAV_ITEMS } from "@/lib/nav";
import { textOf } from "./helpers/html";

const PAGE_BY_HREF: Record<string, ComponentType> = {
  "/": HomePage,
  "/quickstart": QuickstartPage,
  "/authentication": AuthenticationPage,
  "/streaming": StreamingPage,
  "/resume": ResumePage,
  "/batch": BatchPage,
  "/errors": ErrorsPage,
  "/limits": LimitsPage,
  "/endpoints": EndpointsPage,
  "/pricing": PricingPage,
  "/retention": RetentionPage,
};

describe("navigation", () => {
  it("the layout renders a link and a label for every nav item", () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <HomePage />
      </RootLayout>,
    );
    for (const item of NAV_ITEMS) {
      expect(html, `missing link to ${item.href}`).toContain(
        `href="${item.href}"`,
      );
      expect(textOf(html), `missing label ${item.label}`).toContain(item.label);
    }
  });

  it("every page in the nav renders with a heading and real copy", () => {
    for (const item of NAV_ITEMS) {
      const Page = PAGE_BY_HREF[item.href];
      if (!Page) {
        throw new Error(
          `nav links to ${item.href}, but no page module is registered for it`,
        );
      }
      const html = renderToStaticMarkup(<Page />);
      expect(html, `${item.href} renders no <h1>`).toContain("<h1>");
      expect(
        textOf(html).trim().length,
        `${item.href} rendered no copy`,
      ).toBeGreaterThan(200);
    }
  });

  it("nav, page modules and content modules agree on exactly the eleven routes", () => {
    const navHrefs = NAV_ITEMS.map((item) => item.href).sort();
    expect(navHrefs).toEqual([
      "/",
      "/authentication",
      "/batch",
      "/endpoints",
      "/errors",
      "/limits",
      "/pricing",
      "/quickstart",
      "/resume",
      "/retention",
      "/streaming",
    ]);
    expect(Object.keys(PAGE_BY_HREF).sort()).toEqual(navHrefs);
    expect(Object.keys(DOC_PAGES).sort()).toEqual(navHrefs);
  });

  it("the home topic map links exactly the nav routes except the home page", () => {
    const html = renderToStaticMarkup(<HomePage />);
    // Count only the topic map: entry-path links and the pager also link to
    // topics, but must not hide a missing or duplicate map entry.
    const mapStart = html.indexOf('id="in-this-documentation"');
    expect(mapStart).toBeGreaterThan(-1);
    const map = html.slice(mapStart, html.indexOf("</ul>", mapStart));
    const hrefs = [...map.matchAll(/<a href="(\/[^"]*)"[^>]*>/g)]
      .filter(
        ([tag]) => !tag.includes('rel="prev"') && !tag.includes('rel="next"'),
      )
      .map(([, href]) => href)
      .sort();
    expect(hrefs).toEqual(
      NAV_ITEMS.map((item) => item.href)
        .filter((href) => href !== "/")
        .sort(),
    );
  });

  it("every page's pager follows the nav order, with the ends omitted", () => {
    NAV_ITEMS.forEach((item, index) => {
      const Page = PAGE_BY_HREF[item.href];
      if (!Page) throw new Error(`no page module for ${item.href}`);
      const html = renderToStaticMarkup(<Page />);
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
    });
  });
});
