import type { ComponentType } from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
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
import { breadcrumbsFor } from "@/lib/breadcrumbs";
import { DOCS_ORIGIN, NAV_ITEMS } from "@/lib/nav";
import { appRoutes } from "./helpers/app-routes";

const PAGES: Record<string, ComponentType> = {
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

const JSON_LD_SCRIPT =
  /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;

type BreadcrumbList = {
  "@context": string;
  "@type": string;
  itemListElement: { position: number; name: string; item: string }[];
};

function jsonLd(html: string): unknown[] {
  return [...html.matchAll(JSON_LD_SCRIPT)].map((match) => {
    const body = match[1];
    if (body === undefined) throw new Error("JSON-LD script has no body");
    return JSON.parse(body);
  });
}

describe("docs structured data (#156)", () => {
  it("emits one BreadcrumbList per nav route, generated from NAV_ITEMS", () => {
    for (const item of NAV_ITEMS) {
      const Page = PAGES[item.href];
      if (!Page) throw new Error(`no page module for ${item.href}`);
      const nodes = jsonLd(renderToStaticMarkup(<Page />));
      expect(nodes, `${item.href} JSON-LD count`).toHaveLength(1);
      const list = nodes[0] as BreadcrumbList;
      expect(list["@context"]).toBe("https://schema.org");
      expect(list["@type"]).toBe("BreadcrumbList");
      expect(
        list.itemListElement.map((entry) => entry.position),
        `${item.href} positions`,
      ).toEqual(list.itemListElement.map((_, index) => index + 1));
      // The last crumb is the page itself, named as the nav names it, so
      // renaming a nav entry renames the breadcrumb without a second edit.
      const last = list.itemListElement[list.itemListElement.length - 1];
      if (!last) throw new Error(`${item.href} has an empty breadcrumb list`);
      expect(last.name).toBe(item.label);
      expect(last.item).toBe(new URL(item.href, DOCS_ORIGIN).href);
    }
  });

  it("covers every route the app serves", () => {
    expect(Object.keys(PAGES).sort()).toEqual(appRoutes());
    for (const route of appRoutes()) {
      const Page = PAGES[route];
      if (!Page) continue;
      const nodes = jsonLd(renderToStaticMarkup(<Page />));
      expect(nodes, `${route} JSON-LD count`).toHaveLength(1);
      expect((nodes[0] as BreadcrumbList).itemListElement.at(-1)?.item).toBe(
        new URL(route, DOCS_ORIGIN).href,
      );
    }
  });

  it("leaves a route outside the nav without structured data", () => {
    expect(breadcrumbsFor("/probe")).toEqual([]);
  });

  it("claims nothing the pages do not state", () => {
    for (const item of NAV_ITEMS) {
      const Page = PAGES[item.href];
      if (!Page) throw new Error(`no page module for ${item.href}`);
      const raw = JSON.stringify(jsonLd(renderToStaticMarkup(<Page />)));
      for (const forbidden of [
        "aggregateRating",
        "review",
        "ratingValue",
        "reviewCount",
        "offers",
        "latency",
        "accuracy",
        "wordErrorRate",
        "throughput",
      ]) {
        expect(raw, `${item.href} contains ${forbidden}`).not.toContain(
          forbidden,
        );
      }
      for (const url of raw.match(/https?:\/\/[^"]+/g) ?? []) {
        if (url === "https://schema.org") continue;
        expect(new URL(url).origin, `${item.href} references ${url}`).toBe(
          DOCS_ORIGIN,
        );
      }
    }
  });
});
