import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HomePage from "@/app/page";
import QuickstartPage from "@/app/quickstart/page";
import AuthenticationPage from "@/app/authentication/page";
import StreamingPage from "@/app/streaming/page";
import ErrorsPage from "@/app/errors/page";
import { QUICKSTART } from "@/lib/content";
import { textOf } from "./helpers/html";

describe("home page", () => {
  it("names the product, both modes, and the key situation", () => {
    const text = textOf(renderToStaticMarkup(<HomePage />));
    expect(text).toContain("SpeechRelay");
    expect(text).toContain("mt_asr");
    expect(text).toContain("ts_asr");
    expect(text).toContain("one shared credential per fleet");
    expect(text).toContain("do not exist yet");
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
});

describe("authentication page", () => {
  it("documents both credential sources and the comparison", () => {
    const text = textOf(renderToStaticMarkup(<AuthenticationPage />));
    expect(text).toContain("DICON_AUTH_HEADER_FILE");
    expect(text).toContain("DICON_AUTH_HEADER");
    expect(text).toContain("constant time");
    expect(text).toContain("one credential per line");
  });

  it("states what stays open and how failures surface", () => {
    const text = textOf(renderToStaticMarkup(<AuthenticationPage />));
    expect(text).toContain("/health");
    expect(text).toContain("/ready");
    expect(text).toContain("stay unauthenticated");
    expect(text).toContain("401");
    expect(text).toContain("upgrade request");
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
