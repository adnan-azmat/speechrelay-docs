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
  return (
    [
      page.title,
      page.lede,
      ...page.blocks.map((b) => ("text" in b ? b.text : "")),
    ]
      .join("\n")
      // Block text carries inline link markup; content assertions are about the
      // prose a reader sees, so read the label on its own.
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
  );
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
    expect(pricingNav?.label).toBe("Pricing and quotas");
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

  it("states a key without a quota is unlimited, and that the quota is soft", () => {
    const text = pageText("/pricing").toLowerCase();
    expect(text).toContain("unlimited");
    expect(text).toContain("soft");
  });

  it("keeps the prices-may-change disclaimer", () => {
    expect(pageText("/pricing").toLowerCase()).toContain("prices may change");
  });

  // The waitlist link lives on the Overview only (#230); the API pages that
  // mention a price or a key still say access is not open and link there.
  it("says API access is not open on each API document that assumes a key", () => {
    for (const route of ["/pricing", "/quickstart"]) {
      const page = DOC_PAGES[route]!;
      const text = page.blocks
        .map((block) => ("text" in block ? block.text : ""))
        .join("\n");
      expect(text.toLowerCase(), route).toContain("api access is not open yet");
      expect(text, route).toContain("(/#integrate-with-the-api)");
    }
  });

  it("describes the playground as free for up to 2 speakers", () => {
    const text = pageText("/pricing").toLowerCase();
    expect(text).toContain("playground is free");
    expect(text).toContain("up to 2 speakers");
  });

  it("describes the four-speaker upgrade without a price", () => {
    const page = DOC_PAGES["/pricing"]!;
    const upgrade = page.blocks.find(
      (block) =>
        block.kind === "paragraph" &&
        block.text.toLowerCase().includes("paid upgrade"),
    );
    expect(upgrade).toBeDefined();
    expect(
      upgrade?.kind === "paragraph" && upgrade.text.toLowerCase(),
    ).toContain("not available yet");
    expect(upgrade?.kind === "paragraph" && upgrade.text).not.toMatch(
      /\$|USD|audio-hour|0\.90/i,
    );
  });

  it("keeps API key creation out of the currently accessible documentation", () => {
    const text = ["/pricing", "/limits", "/quickstart"]
      .map(pageText)
      .join("\n");
    expect(text).not.toMatch(/\b(?:create|obtain|get)\b.{0,20}\bAPI key\b/i);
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

  it("keeps the load-bearing retention sentence exactly unchanged", () => {
    const page = DOC_PAGES["/retention"]!;
    expect(
      page.blocks.some(
        (block) =>
          block.kind === "paragraph" && block.text === NOT_YET_AVAILABLE,
      ),
    ).toBe(true);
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
