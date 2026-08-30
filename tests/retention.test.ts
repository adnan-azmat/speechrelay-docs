import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DOC_PAGES } from "@/lib/content";
import { NAV_ITEMS } from "@/lib/nav";
import PricingPage from "@/app/pricing/page";
import RetentionPage from "@/app/retention/page";
import { textOf } from "./helpers/html";

const NOT_YET_AVAILABLE =
  "Session storage and the retention controls described here are not yet available, and today no audio or transcript is stored at all.";

function pageText(route: string): string {
  const page = DOC_PAGES[route];
  if (!page) return "";
  return [
    page.title,
    page.lede,
    ...page.blocks.map((b) => ("text" in b ? b.text : "")),
  ].join("\n");
}

describe("pricing and retention registration", () => {
  it("both pages are registered in DOC_PAGES under /pricing and /retention", () => {
    expect(DOC_PAGES["/pricing"]).toBeDefined();
    expect(DOC_PAGES["/retention"]).toBeDefined();
  });

  it("both appear in NAV_ITEMS with correct labels", () => {
    const pricingNav = NAV_ITEMS.find((item) => item.href === "/pricing");
    const retentionNav = NAV_ITEMS.find((item) => item.href === "/retention");
    expect(pricingNav).toBeDefined();
    expect(pricingNav?.label).toBe("Pricing");
    expect(retentionNav).toBeDefined();
    expect(retentionNav?.label).toBe("Data retention");
  });

  it("pricing is after limits and retention is last", () => {
    const hrefs = NAV_ITEMS.map((item) => item.href);
    expect(hrefs.indexOf("/pricing")).toBeGreaterThan(hrefs.indexOf("/limits"));
    expect(hrefs[hrefs.length - 1]).toBe("/retention");
  });
});

describe("pricing page", () => {
  it("contains $0.90, audio-hour, USD, and states billing is on audio processed", () => {
    const text = pageText("/pricing");
    const rendered = textOf(renderToStaticMarkup(createElement(PricingPage)));
    const combined = `${text}\n${rendered}`;
    expect(combined).toContain("$0.90");
    expect(combined).toContain("audio-hour");
    expect(combined).toContain("USD");
    expect(combined.toLowerCase()).toContain("audio processed");
  });

  it("states a null quota means unlimited, and that the quota is soft", () => {
    const text = pageText("/pricing").toLowerCase();
    expect(text).toContain("null");
    expect(text).toContain("unlimited");
    expect(text).toContain("soft");
  });
});

describe("retention page", () => {
  it("contains 24 hours and 7 days", () => {
    const text = pageText("/retention");
    expect(text).toContain("24 hours");
    expect(text).toContain("7 days");
  });

  it("states storage is on by default for the playground and off by default for the API", () => {
    const text = pageText("/retention").toLowerCase();
    expect(text).toContain("playground");
    expect(text).toContain("on by default");
    expect(text).toContain("off by default");
  });

  it("contains the not-yet-available sentence as its own paragraph", () => {
    const page = DOC_PAGES["/retention"]!;
    const hasExactParagraph = page.blocks.some(
      (block) => block.kind === "paragraph" && block.text === NOT_YET_AVAILABLE,
    );
    expect(
      hasExactParagraph,
      "not-yet-available sentence must be its own paragraph with exact wording",
    ).toBe(true);
    const text = pageText("/retention");
    expect(text).toContain(NOT_YET_AVAILABLE);
    const rendered = textOf(renderToStaticMarkup(createElement(RetentionPage)));
    expect(rendered).toContain(NOT_YET_AVAILABLE);
  });

  it("states usage records are kept and contain no audio or transcript text", () => {
    const text = pageText("/retention").toLowerCase();
    expect(text).toContain("usage records");
    expect(text).toContain("no audio");
    expect(text).toContain("no transcript");
  });
});

describe("pricing and retention content policy", () => {
  it("neither page names a competitor", () => {
    const pricingText = pageText("/pricing");
    const retentionText = pageText("/retention");
    const combined = `${pricingText}\n${retentionText}`;
    expect(combined).not.toMatch(/deepgram|assembly|whisper|openai/i);
  });

  it("neither page makes a performance claim", () => {
    const pricingText = pageText("/pricing");
    const retentionText = pageText("/retention");
    const combined = `${pricingText}\n${retentionText}`;
    const forbidden = [
      /real[-\s]?time/i,
      /\bfast(er|est)?\b/i,
      /\binstant/i,
      /accura/i,
      /latenc/i,
      /guarantee/i,
      /benchmark/i,
    ];
    for (const pattern of forbidden) {
      expect(combined, `matched forbidden pattern ${pattern}`).not.toMatch(
        pattern,
      );
    }
  });
});
