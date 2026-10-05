import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ComponentType } from "react";
import RootLayout, { metadata } from "@/app/layout";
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
import { textOf } from "./helpers/html";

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

const renderedPages: ReadonlyArray<readonly [string, string]> = [
  ...Object.entries(PAGES).map(
    ([route, Page]) =>
      [route, renderToStaticMarkup(<Page />)] as readonly [string, string],
  ),
  [
    "layout",
    renderToStaticMarkup(
      <RootLayout>
        <HomePage />
      </RootLayout>,
    ),
  ],
];

// The rule applies to the text a visitor reads, so entities are decoded and
// tags stripped before checking — markup-level escaping (&#x27;) is not copy.
const siteCopy = [
  String(metadata.title ?? ""),
  String(metadata.description ?? ""),
  ...Object.values(DOC_PAGES).map((page) => page.description),
  ...renderedPages.map(([, html]) => textOf(html)),
].join("\n");

// AGENTS.md, "the content rule": this project never publishes an unmeasured
// number and makes no performance, accuracy, latency, capacity, throughput,
// speed, price or comparison claim. These tests fail the build if site copy
// drifts; do not weaken them to make copy pass — fix the copy.
//
// Deliberate difference from speechrelay-www's content-policy test: the
// blanket no-digits assertion does NOT carry over. This site documents a wire
// protocol, so numbers stated by dicon_serve/docs/API.md — protocol_version
// "1.0", 16 kHz audio, 401/403, close 1001, speaker counts 1 to 4 — are
// legitimate content, not marketing. The claim-word assertion is the one that
// carries over, and it is the binding one here.
describe("content rule: no unmeasured numbers", () => {
  it("contains no performance, accuracy or comparison claim words", () => {
    const forbidden = [
      /real[-\s]?time/i,
      /\bfast(er|est)?\b/i,
      /accura/i,
      /latenc/i,
      /\bthroughput\b/i,
      /guarantee/i,
      /benchmark/i,
      /best[-\s]in[-\s]class/i,
      /\bcheaper\b|\blowest\b/i,
      /\buptime\b/i,
      /\bSLA\b/,
    ];
    for (const pattern of forbidden) {
      expect(siteCopy, `matched forbidden pattern ${pattern}`).not.toMatch(
        pattern,
      );
    }
  });
});

describe("content rule: no third parties, no external network calls", () => {
  // The rule this guards is "no third parties, no external network calls" --
  // not "no absolute URLs". The shared header links the five SpeechRelay
  // surfaces together (#100), and those are our own origins, reached only when
  // a reader clicks. Assert the ORIGIN rather than pinning an exact link list,
  // which would go stale on every navigation change and invite someone to
  // paste the new list in rather than think about it.
  const SPEECHRELAY_ORIGIN = /^https:\/\/(?:[a-z]+\.)?speechrelay\.online$/;

  it("embeds no scripts, images or stylesheets, and links only to SpeechRelay surfaces", () => {
    // JSON-LD is inline structured data for crawlers, not a program: the
    // no-third-party rule forbids fetched scripts, not static markup. It is
    // removed before these checks so they keep their exact meaning; its
    // content is asserted separately in tests/structured-data.test.tsx (#156).
    const JSON_LD_SCRIPT =
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/g;
    for (const [route, fullHtml] of renderedPages) {
      const html = fullHtml.replace(JSON_LD_SCRIPT, "");
      expect(html, `${route} embeds a script`).not.toMatch(/<script/i);
      expect(html, `${route} embeds an image`).not.toMatch(/<img/i);
      expect(html, `${route} embeds a stylesheet or link`).not.toMatch(
        /<link/i,
      );
      // The origin is the rule, so parse it out rather than matching the whole
      // string: the sign-in link added with the header's account state (#185)
      // is the first of ours to carry a path, and a pattern anchored at the
      // end of the URL would reject it while still passing any bare
      // third-party origin.
      for (const url of html.match(/https?:\/\/[^"'<\s]+/g) ?? []) {
        expect(new URL(url).origin, `${route} references ${url}`).toMatch(
          SPEECHRELAY_ORIGIN,
        );
      }
    }
  });

  // The one allowed exception is cookieless page-view counting from this
  // origin (owner, 2026-10-04, #313), loaded by the shared site-analytics
  // module. Any other module that adds a script, or any analytics package,
  // is a new third party and fails here.
  it("adds a script at runtime only through the same-origin analytics module", () => {
    const sources = readdirSync("src", { recursive: true, encoding: "utf8" })
      .filter((file) => /\.(ts|tsx|mjs|js)$/.test(file))
      .map((file) => ({ file, text: readFileSync(join("src", file), "utf8") }));
    for (const { file, text } of sources) {
      // A package import, not one of this repository's own modules.
      expect(text, file).not.toMatch(/from\s+["'](?!@\/|\.)[^"']*analytic/);
      expect(text, file).not.toMatch(/next\/script/);
      if (file === join("design", "site-analytics.tsx")) continue;
      expect(text, file).not.toMatch(/createElement\(\s*["']script/);
    }
  });
});
