import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "@/app/page";
import { textOf } from "./helpers/html";

// The home page used to say "Two modes are offered", which read as if
// target-speaker and above-2-speaker access were open. The protocol defines
// both modes; the free playground only runs mt_asr with up to 2 speakers
// (speechrelay-play src/lib/session.ts). Pin the distinction so a later copy
// edit cannot quietly drop it.
const text = textOf(renderToStaticMarkup(createElement(HomePage)));

describe("home page availability", () => {
  it("states the docs are not an offer of open access", () => {
    expect(text).toContain("API access is not open yet");
  });

  it("names the free playground as the path with a 2-speaker limit", () => {
    expect(text.toLowerCase()).toContain("free playground");
    expect(text.toLowerCase()).toContain("up to 2 speakers");
  });

  // speechrelay-play/AGENTS.md: "Do not write copy, docs or comments that
  // imply the service is always available."
  it("does not imply the playground is always available", () => {
    expect(text.toLowerCase()).toContain("limited availability");
  });

  it("says ts_asr and higher speaker counts are not available in the playground", () => {
    expect(text).toContain("ts_asr");
    expect(text.toLowerCase()).toContain("not available in the playground");
  });

  it("does not present both modes as simply offered", () => {
    expect(text).not.toContain("Two modes are offered");
  });
});
