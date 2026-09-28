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

// Some facts live in list items and code blocks, not paragraphs.
function blockText(route: string): string {
  const page = DOC_PAGES[route];
  if (!page) return "";
  return page.blocks
    .map((block) => {
      if (block.kind === "list") return block.items.join("\n");
      if (block.kind === "code") return block.code;
      return "text" in block ? block.text : "";
    })
    .join("\n");
}

// The published error set, transcribed from
// dicon_serve/contracts/v1/speechrelay-contracts.json `public_error_codes`
// (supplier_revision 62594584f3abfb76f82dda644cbf0d6e0d3a4254). This repository
// does not vendor the contract, so the set is pinned here and asserted against
// the page in both directions: a page entry naming a code outside the set fails,
// and a published code with no entry fails.
const CONTRACT_PUBLIC_ERROR_CODES: readonly string[] = [
  "validation",
  "overload",
  "not_ready",
  "not_found",
  "conflict",
  "internal",
  "unauthorized",
  "forbidden",
  "quota_exhausted",
  "origin_not_allowed",
  "configuration_error",
  "no_organization",
  "playground_account_unverified",
  "playground_lifetime_exhausted",
  "playground_grant_limit",
  "projection_failed",
  "bad_request",
  "rate_limited",
];

function listedCodes(route: string): string[] {
  return (DOC_PAGES[route]?.blocks ?? []).flatMap((block) =>
    block.kind === "list"
      ? block.items
          .map((item) => item.match(/^`([a-z_]+)`/)?.[1])
          .filter((code): code is string => Boolean(code))
      : [],
  );
}

describe("API.md parity", () => {
  it("authentication documents the entitlement scopes and stream refusal", () => {
    const text = `${pageText("/authentication")}\n${blockText("/authentication")}`;
    for (const scope of [
      "mode_mt",
      "mode_ts",
      "speakers_1",
      "speakers_4",
      "speakers_8",
      "store_content",
    ]) {
      expect(text, scope).toContain(scope);
    }
    expect(text).toContain("POST /v1/sessions");
    expect(text).toContain("WS /v1/stream");
    expect(text).toContain("POST /v1/transcriptions");
    expect(text).toContain('"auto"');
    // `auto` counts as the engine's whole limit (API.md, core 20a0621).
    expect(text).toContain("eight speakers on HEAT4 and four on `dicon`");
    expect(text).toContain('code: "forbidden"');
    expect(text).toContain("4400");
  });

  it("streaming gives each engine's modes and speaker counts", () => {
    const text = pageText("/streaming");
    expect(text).toContain(
      "HEAT4, the one served, accepts `mt_asr` only and 1 to 8 speakers",
    );
    expect(text).toContain("transcribes at most four at once");
    expect(text).toContain(
      "`dicon` engine accepts `mt_asr` and `ts_asr` with 1 to 4 speakers",
    );
    expect(text).toContain("`limits.asr_engine`");
  });

  it("limits states the default session bounds and the one-session quota rule", () => {
    const all = `${pageText("/limits")}\n${blockText("/limits")}`;
    for (const bound of [
      "at most 3600 seconds",
      "at most 2 seconds",
      "at most 8 seconds",
      "12 seconds",
      "no audio for 30 seconds",
      "at most 128 undelivered events",
    ]) {
      expect(all, bound).toContain(bound);
    }
    expect(all).toContain("one live session at a time");
  });

  it("authentication states the issued key format", () => {
    const all = `${pageText("/authentication")}\n${blockText("/authentication")}`;
    expect(all).toContain("`srk_<16>_<32>`");
    expect(all).toContain("abcdefghijklmnopqrstuvwxyz234567");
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

  it("streaming documents the close codes and the drain notice", () => {
    const text = pageText("/streaming");
    const all = blockText("/streaming");
    for (const code of ["1000", "1001", "4400", "1013", "1006"]) {
      expect(all, `missing close code ${code}`).toContain(code);
    }
    expect(all).toContain("server draining");
    expect(all).toContain("no close frame");
    expect(text).toContain("drain.notice");
    expect(text).toContain("reconnect on a new session");
    expect(text).toContain("/resume#refusal-close-codes");
  });

  it("streaming documents the two-request session creation path", () => {
    const text = pageText("/streaming");
    const all = blockText("/streaming");
    expect(all).toContain("POST /v1/sessions");
    expect(text).toContain("websocket_url");
    for (const field of [
      "protocol_version",
      "audio_format",
      "pcm_s16le",
      "sample_rate",
      "16000",
      "channels",
      "expected_num_speakers",
      "client_request_id",
    ]) {
      expect(all, `missing request field ${field}`).toContain(field);
    }
    expect(text).toContain("retryable `503`");
    expect(text).toContain("worker affinity");
    expect(text).toContain("/v1/stream");
    expect(text).toContain("/limits#request-fields");
  });

  it("errors lists exactly the published codes and the error envelope", () => {
    const text = blockText("/errors");
    expect(text).toContain('"retryable":true');
    expect(text).toContain('"code":"overload"');
    expect(text).toContain('"message":"capacity"');
    const listed = listedCodes("/errors");
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed].sort()).toEqual([...CONTRACT_PUBLIC_ERROR_CODES].sort());
  });

  it("limits documents both quota checks, the grace threshold and the attach exemption", () => {
    const text = pageText("/limits");
    expect(text).toContain("refused at admission");
    expect(text).toContain("processed audio");
    expect(text).toContain("quota.warning");
    expect(text).toContain("grace_audio_seconds");
    expect(text).toContain("quota exhausted");
    // The removed sentence claimed a quota was checked only at admission,
    // contradicting both its own paragraph and the scheduler loop's
    // `_enforce_quota_grace`; restoring it must fail here (#144).
    expect(text).not.toContain("not continuously");
    // API.md now records that the attach path is deliberately not
    // quota-checked, so the page may state the consequence (#144).
    expect(text).toContain("not quota-checked");
    expect(text).toContain("/v1/sessions/{session_id}/stream");
  });

  it("endpoints documents the probes, names the operator routes, and the 404s", () => {
    const text = pageText("/endpoints");
    const all = blockText("/endpoints");
    for (const path of [
      "/health",
      "/ready",
      "/metrics",
      "/v1/metadata",
      "/v1/admin/drain",
    ]) {
      expect(all, `missing ${path}`).toContain(path);
    }
    expect(all).toContain('{"status":"ok"}');
    expect(text).toContain("`200`");
    expect(text).toContain("`503`");
    expect(text).toContain("`admin` scope");
    for (const path of [
      "/docs",
      "/redoc",
      "/openapi.json",
      "/docs/oauth2-redirect",
    ]) {
      expect(all, `missing ${path}`).toContain(path);
    }
    expect(text).toContain("`404`");
    // API.md marks the ApplicationHealthState key as not yet built or deployed;
    // publishing it as current behaviour is the failure this issue guards
    // against, so the site omits it and this pins the omission (#158).
    expect(all).not.toContain("ApplicationHealthState");
  });

  // Quotas are explained once, on Limits (#230); Pricing summarises and links.
  it("pricing summarises the soft quota without an admission-only claim", () => {
    const text = pageText("/pricing");
    expect(text).toContain("grace threshold");
    expect(text).toContain("(/limits#quotas)");
    expect(text).not.toContain("not interrupted");
    expect(text).not.toContain("checked when a session is admitted");
  });
});
