import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "@/app/page";
import QuickstartPage from "@/app/quickstart/page";
import AuthenticationPage from "@/app/authentication/page";
import StreamingPage from "@/app/streaming/page";
import ErrorsPage from "@/app/errors/page";
import LimitsPage from "@/app/limits/page";
import EndpointsPage from "@/app/endpoints/page";
import { QUICKSTART } from "@/lib/content";
import { textOf } from "./helpers/html";
import RootLayout from "@/app/layout";

describe("application layout", () => {
  it("uses the shared header in the application layout", () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <h1>Page</h1>
      </RootLayout>,
    );
    expect(html).toContain('aria-label="Site"');
    expect(html).toContain('href="#main"');
    expect(html).toContain('<main id="main"');
  });

  // #229: the topics are the page's, so they sit in main before the article,
  // never in the header, and no visible label leads to two places.
  it("puts the topics beside the article, not in the header", () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <h1>Page</h1>
      </RootLayout>,
    );
    const header = html.slice(0, html.indexOf("</header>"));
    const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
    expect(header).not.toContain('aria-label="Documentation"');
    expect(main.indexOf('aria-label="Documentation"')).toBeLessThan(
      main.indexOf("<h1>Page</h1>"),
    );
    const top = html.slice(0, html.indexOf("<h1>Page</h1>"));
    const targets = new Map<string, Set<string>>();
    for (const [, href, label] of top.matchAll(
      /<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g,
    )) {
      targets.set(label!, (targets.get(label!) ?? new Set()).add(href!));
    }
    for (const [label, hrefs] of targets) {
      expect([...hrefs], label).toHaveLength(1);
    }
  });
});

describe("home page", () => {
  it("names the product, both modes, and the key situation", () => {
    const text = textOf(renderToStaticMarkup(<HomePage />));
    expect(text).toContain("SpeechRelay");
    expect(text).toContain("mt_asr");
    expect(text).toContain("ts_asr");
    expect(text).toContain("one shared credential for a whole fleet");
    expect(text).toContain("can be revoked");
  });

  it("indexes the four documentation pages", () => {
    const text = textOf(renderToStaticMarkup(<HomePage />));
    for (const label of [
      "Quickstart",
      "Authentication",
      "Streaming",
      "Ordering, bounds and errors",
    ]) {
      expect(text, `index missing ${label}`).toContain(label);
    }
  });
});

describe("quickstart page", () => {
  it("leads the reader through the production path in order", () => {
    const html = renderToStaticMarkup(<QuickstartPage />);
    const createAt = html.indexOf("session.create");
    const acceptedAt = html.indexOf("session.accepted");
    const startAt = html.indexOf("stream.start");
    const endAt = html.indexOf("stream.end");
    expect(createAt).toBeGreaterThan(-1);
    expect(acceptedAt).toBeGreaterThan(createAt);
    expect(startAt).toBeGreaterThan(acceptedAt);
    expect(endAt).toBeGreaterThan(startAt);
  });

  it("carries the exact session.create payload from API protocol v1", () => {
    expect(
      QUICKSTART.blocks.some(
        (block) =>
          block.kind === "code" &&
          block.code ===
            '{"type":"session.create","protocol_version":"1.0","mode":"mt_asr","expected_num_speakers":"auto"}',
      ),
    ).toBe(true);
  });

  it("states the audio format", () => {
    const text = textOf(renderToStaticMarkup(<QuickstartPage />));
    expect(text).toContain("little-endian signed 16-bit mono PCM");
    expect(text).toContain("16 kHz");
  });

  it("carries a language-labelled browser streaming helper (#180, #208)", () => {
    const html = renderToStaticMarkup(<QuickstartPage />);
    const text = textOf(html);
    expect(text).toContain("Browser streaming helper");
    expect(text).toContain("new WebSocket(url, protocols)");
    expect(text).toContain('type: "session.create"');
    expect(text).toContain('type: "stream.start"');
    expect(html).toContain("type: &quot;stream.end&quot;");
    expect(text).toContain("transcript.partial");
    expect(text).toContain("transcript.final");
    expect(html).toContain(">javascript<");
  });
});

describe("authentication page", () => {
  it("documents the bearer credential and the issued key form", () => {
    const html = renderToStaticMarkup(<AuthenticationPage />);
    const text = textOf(html);
    expect(text).toContain("Authorization");
    expect(text).toContain("constant time");
    expect(html).toContain("srk_&lt;16&gt;_&lt;32&gt;");
    expect(text).toContain("abcdefghijklmnopqrstuvwxyz234567");
    expect(text).toContain("exactly once");
    expect(text).toContain("never recoverable");
    expect(text).toContain("salted SHA-256");
  });

  it("makes the 401-versus-403 distinction impossible to miss", () => {
    const text = textOf(renderToStaticMarkup(<AuthenticationPage />));
    expect(text).toContain("we do not accept this credential");
    expect(text).toContain("we accept it but it may not do this");
    expect(text).toContain("401");
    expect(text).toContain("403");
  });

  it("documents scopes, expiry and honest revocation timing", () => {
    const text = textOf(renderToStaticMarkup(<AuthenticationPage />));
    expect(text).toContain("empty scope set means unrestricted");
    expect(text).toContain("asr");
    expect(text).toContain("admin");
    expect(text).toContain("fresh clock");
    expect(text).toContain("Revocation is not instant");
  });

  it("documents the browser credential seam and its cost", () => {
    const html = renderToStaticMarkup(<AuthenticationPage />);
    const text = textOf(html);
    expect(text).toContain("Sec-WebSocket-Protocol");
    expect(html).toContain("bearer.&lt;token&gt;");
    expect(text).toContain("never echoes the credential back");
    expect(text).toContain("logs full request headers");
    expect(text).toContain("real HTTP response");
  });
});

describe("streaming page", () => {
  it("documents the production route, subprotocol and lifecycle", () => {
    const text = textOf(renderToStaticMarkup(<StreamingPage />));
    expect(text).toContain("/v1/stream");
    expect(text).toContain("dicon.v1");
    expect(text).toContain(
      "MT: created -> ready -> streaming -> flushing -> completed",
    );
    expect(text).toContain("cancelled");
  });

  it("lists every server event named by the protocol", () => {
    const text = textOf(renderToStaticMarkup(<StreamingPage />));
    for (const event of [
      "session.state",
      "speaker.update",
      "transcript.partial",
      "transcript.final",
      "session.completed",
      "error",
      "drain.notice",
      "session.resumed",
    ]) {
      expect(text, `missing event ${event}`).toContain(event);
    }
  });

  it("explains the append-only partial contract", () => {
    const text = textOf(renderToStaticMarkup(<StreamingPage />));
    expect(text).toContain("append-only deltas");
    expect(text).toContain("stable_prefix_words");
    expect(text).toContain("appended");
    expect(text).toContain("open_word");
    expect(text).toContain("never dropped");
  });
});

describe("errors page", () => {
  it("states the delivery and retry rules", () => {
    const text = textOf(renderToStaticMarkup(<ErrorsPage />));
    expect(text).toContain("never silently dropped");
    expect(text).toContain("retryable");
    expect(text).toContain("validation and internal failures are not");
    expect(text).toContain("filesystem/model internals");
  });
});

describe("limits page", () => {
  it("states the shipped session bounds and quota behaviour", () => {
    const text = textOf(renderToStaticMarkup(<LimitsPage />));
    expect(text).toContain("DICON_MAX_AUDIO_SECONDS");
    expect(text).toContain("3600");
    expect(text).toContain("DICON_MAX_ENROLLMENT_SECONDS");
    expect(text).toContain("quota_exhausted");
    // Guard against re-introducing DICON_MAX_PENDING_EVENTS: the config
    // field exists but no such environment variable is wired in
    // dicon_serve/service/server.py, so naming it would send an operator
    // to a knob that does nothing.
    expect(text).not.toContain("DICON_MAX_PENDING_EVENTS");
    expect(text).toContain("A key with no quota set is unlimited, not zero.");
  });
});

describe("service endpoints page (#158)", () => {
  it("documents the endpoints the overview names and the deliberate 404s", () => {
    const html = renderToStaticMarkup(<EndpointsPage />);
    const text = textOf(html);
    for (const path of [
      "/health",
      "/ready",
      "/metrics",
      "/v1/metadata",
      "/v1/admin/drain",
      "/openapi.json",
    ]) {
      expect(text, `missing ${path}`).toContain(path);
    }
    expect(text).toContain("unauthenticated");
    expect(text).toContain(
      "Do not expose this endpoint to the public Internet",
    );
    expect(html).toContain('href="/authentication"');
    expect(html).toContain('href="/streaming"');
  });
});
