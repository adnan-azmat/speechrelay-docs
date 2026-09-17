import { describe, expect, it } from "vitest";
import { DOC_PAGES } from "@/lib/content";

// Facts transcribed from dicon_serve/docs/API.md. Each assertion pins a fact
// that drifted or was missing before the 2026-09-16 audit, so a copy edit that
// drops it fails here rather than on the live site.
function pageText(route: string): string {
  const page = DOC_PAGES[route];
  if (!page) return "";
  return [
    page.title,
    page.lede,
    ...page.blocks.map((block) => ("text" in block ? block.text : "")),
  ].join("\n");
}

describe("API.md parity", () => {
  it("authentication documents the entitlement scopes and stream refusal", () => {
    const text = pageText("/authentication");
    for (const scope of [
      "mode_mt",
      "mode_ts",
      "speakers_1",
      "speakers_4",
      "store_content",
      "surface_playground",
    ]) {
      expect(text, scope).toContain(scope);
    }
    expect(text).toContain("POST /v1/sessions");
    expect(text).toContain("WS /v1/stream");
    expect(text).toContain("POST /v1/transcriptions");
    expect(text).toContain('"auto"');
    expect(text).toContain("four speakers");
    expect(text).toContain('code: "forbidden"');
    expect(text).toContain("4400");
  });

  it("resume says a non-owner gets the identical 4404 refusal", () => {
    const items = DOC_PAGES["/resume"]!.blocks.flatMap((block) =>
      block.kind === "list" ? block.items : [],
    );
    expect(items).toContain(
      "`4404` — unknown, completed or cancelled session, or not yours",
    );
  });

  it("streaming documents session ownership on the legacy route", () => {
    const text = pageText("/streaming");
    expect(text).toContain("not a bearer token");
    expect(text).toContain("unknown or already connected session");
    expect(text).toContain("4409");
  });

  it("limits documents the quota warning and grace threshold", () => {
    const text = pageText("/limits");
    expect(text).toContain("quota.warning");
    expect(text).toContain("grace_audio_seconds");
    expect(text).toContain("quota exhausted");
  });

  it("pricing no longer claims a running session is never interrupted", () => {
    const text = pageText("/pricing");
    expect(text).toContain("grace threshold");
    expect(text).not.toContain("not interrupted");
  });
});
