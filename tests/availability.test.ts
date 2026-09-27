import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "@/app/page";
import PricingPage from "@/app/pricing/page";
import { HOME } from "@/lib/content/home";
import { PLAYGROUND_URL, WAITLIST_URL } from "@/lib/content/shared";
import { textOf } from "./helpers/html";

// The home page used to say "Two modes are offered", which read as if
// target-speaker access were open. The protocol defines both modes; the free
// playground only runs mt_asr, up to eight speakers per session and four at a
// time since HEAT4 (#253; speechrelay-play src/lib/session.ts). Pin the
// distinction so a later copy edit cannot quietly drop it.
const text = textOf(renderToStaticMarkup(createElement(HomePage)));

describe("home page availability", () => {
  it("states the docs are not an offer of open access", () => {
    expect(text).toContain("API access is not open yet");
  });

  it("names the free playground as the path with an eight-speaker limit", () => {
    expect(text.toLowerCase()).toContain("free playground");
    expect(
      text.indexOf("up to eight speakers per session, four at a time"),
    ).toBeGreaterThanOrEqual(0);
    expect(text).not.toMatch(/up to 2 speakers|above 2/);
  });

  // speechrelay-play/AGENTS.md: "Do not write copy, docs or comments that
  // imply the service is always available."
  it("does not imply the playground is always available", () => {
    expect(text.toLowerCase()).toContain("limited availability");
  });

  // #150: the playground refuses a visitor who is not signed in, and its free
  // use is counted per account (speechrelay-play src/lib/messages.ts).
  // The Overview is the one page that states the playground's terms (#230);
  // Pricing links there.
  it("says the playground needs a Google or GitHub sign-in and limits free use per account", () => {
    expect(text).toContain("sign in with Google or GitHub");
    expect(text).toContain("each account has a limited amount of free use");
    expect(text).toContain("signing in again does not add more");
    expect(renderToStaticMarkup(createElement(PricingPage))).toContain(
      'href="/#availability"',
    );
  });

  it("says ts_asr is not available in the playground", () => {
    expect(text).toContain("ts_asr");
    expect(text.toLowerCase()).toContain("not available in the playground");
  });

  it("does not present both modes as simply offered", () => {
    expect(text).not.toContain("Two modes are offered");
  });
});

describe("overview entry paths (#209)", () => {
  it("puts evaluation and authorized integration first, and carries no operator reference", () => {
    const headings = HOME.blocks.filter((block) => block.kind === "heading");
    expect(headings.slice(0, 2).map((heading) => heading.text)).toEqual([
      "Try the playground",
      "Integrate with the API",
    ]);
    // Operator material left the public docs (DECISIONS 2026-09-24, #230).
    expect(text).not.toContain("Operator reference");
    expect(text).not.toContain("credential file");
    expect(headings.map((heading) => heading.id)).toEqual(
      expect.arrayContaining([
        "availability",
        "terms",
        "in-this-documentation",
      ]),
    );
    const html = renderToStaticMarkup(createElement(HomePage));
    expect(html).toContain(`href="${PLAYGROUND_URL}"`);
    expect(html).toContain(`href="${WAITLIST_URL}"`);
    expect(html).toContain('href="/quickstart"');
  });
});
