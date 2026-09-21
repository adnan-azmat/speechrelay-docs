import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ComponentType } from "react";
import ErrorsPage from "@/app/errors/page";
import HomePage from "@/app/page";
import LimitsPage from "@/app/limits/page";
import PricingPage from "@/app/pricing/page";
import QuickstartPage from "@/app/quickstart/page";
import { Article } from "@/components/article";
import type { DocPage } from "@/lib/content";
import {
  DASHBOARD_URL,
  PLAYGROUND_URL,
  WAITLIST_NOTICE,
  WAITLIST_URL,
} from "@/lib/content/shared";
import { textOf } from "./helpers/html";

const NOTICE_PAGES: Record<string, ComponentType> = {
  "/quickstart": QuickstartPage,
  "/limits": LimitsPage,
  "/pricing": PricingPage,
};

describe("the waitlist notice (#153)", () => {
  it("is one shared sentence with one link target", () => {
    expect(WAITLIST_NOTICE).toContain(`[join the waitlist](${WAITLIST_URL})`);
  });

  it("renders a real anchor to the waitlist on every page that says it", () => {
    for (const [route, Page] of Object.entries(NOTICE_PAGES)) {
      const html = renderToStaticMarkup(<Page />);
      expect(
        html.match(new RegExp(`<a href="${WAITLIST_URL}"`, "g")),
        route,
      ).toHaveLength(1);
      expect(html, route).toContain(
        `<a href="${WAITLIST_URL}">join the waitlist</a>`,
      );
      expect(textOf(html), route).toContain(
        "API access is not open yet. It is opening gradually;",
      );
    }
  });
});

describe("inline links in prose (#153)", () => {
  const probe: DocPage = {
    title: "Probe",
    lede: "Probe lede.",
    description: "Probe description.",
    blocks: [
      {
        kind: "paragraph",
        text: "Read [the waitlist](https://www.speechrelay.online/waitlist) and keep `code`.",
      },
      {
        kind: "paragraph",
        text: "A [bad link](javascript:alert(1)) stays as written.",
      },
      {
        kind: "paragraph",
        text: "A [protocol-relative](//evil.com) and a [backslash](/\\evil.com) stay as written too.",
      },
      {
        kind: "list",
        items: ["[Quickstart](/quickstart) — first.", "Plain, still."],
      },
    ],
  };

  it("renders anchors for relative and https links, and only for those", () => {
    const html = renderToStaticMarkup(<Article page={probe} path="/probe" />);
    expect(html).toContain(
      '<a href="https://www.speechrelay.online/waitlist">the waitlist</a>',
    );
    expect(html).toContain('<a href="/quickstart">Quickstart</a>');
    expect(html).toContain("<code>code</code>");
    // None of the other forms is a link: javascript:, //host and /\host all
    // stay literal text.
    expect(html.match(/<a /g)).toHaveLength(2);
    expect(textOf(html)).toContain(
      "[bad link](javascript:alert(1)) stays as written.",
    );
    expect(textOf(html)).toContain(
      "[protocol-relative](//evil.com) and a [backslash](/\\evil.com) stay as written too.",
    );
  });
});

describe("cross-references (#181)", () => {
  it("links the playground and the waitlist on the home page", () => {
    const html = renderToStaticMarkup(<HomePage />);
    expect(html).toContain(`href="${PLAYGROUND_URL}"`);
    expect(html).toContain(`href="${WAITLIST_URL}"`);
  });

  it("links the playground on the pricing page", () => {
    const html = renderToStaticMarkup(<PricingPage />);
    expect(html).toContain(`href="${PLAYGROUND_URL}"`);
  });

  it("links the playground from the quickstart availability note (#180)", () => {
    const html = renderToStaticMarkup(<QuickstartPage />);
    expect(html).toContain(`href="${PLAYGROUND_URL}"`);
  });

  it("links the playground and the dashboard where the errors page names them", () => {
    const html = renderToStaticMarkup(<ErrorsPage />);
    expect(html).toContain(`href="${PLAYGROUND_URL}"`);
    expect(html).toContain(`href="${DASHBOARD_URL}"`);
  });
});
