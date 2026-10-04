import { runInNewContext } from "node:vm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QUICKSTART_CLIENT_SOURCE } from "../src/lib/examples/quickstart-client";
import { QUICKSTART } from "../src/lib/content/quickstart";
import { copyText } from "../src/components/code-block";

type Update = {
  speaker: string;
  text: string;
  final: boolean;
  incomplete: boolean;
};
type Stream = {
  ready: Promise<void>;
  sendAudio(chunk: unknown): void;
  finish(): void;
  dispose(): void;
};
function fixture(token?: string, source = QUICKSTART_CLIENT_SOURCE) {
  const sockets: FakeSocket[] = [];
  class FakeSocket {
    sent: (string | ArrayBuffer)[] = [];
    sentAt: number[] = [];
    handlers = new Map<string, (event: { data: string }) => void>();
    close = vi.fn();
    constructor(
      public url: string,
      public protocols: string[],
    ) {
      sockets.push(this);
    }
    addEventListener(type: string, handler: (event: { data: string }) => void) {
      this.handlers.set(type, handler);
    }
    removeEventListener(type: string) {
      this.handlers.delete(type);
    }
    send(value: string | ArrayBuffer) {
      this.sent.push(value);
      this.sentAt.push(Date.now());
    }
    emit(type: string, message?: unknown) {
      this.handlers.get(type)?.({ data: JSON.stringify(message) });
    }
    message(message: unknown) {
      this.emit("message", message);
    }
  }
  // Vitest's fake timers, installed in beforeEach, drive the source's clock.
  const setTimeout = vi.fn((callback: () => void, delay: number) =>
    globalThis.setTimeout(callback, delay),
  );
  const api = runInNewContext(
    source + "\n({createSpeechRelayStream, transcribePcm})",
    {
      WebSocket: FakeSocket,
      Int16Array,
      ArrayBuffer,
      DataView,
      setTimeout,
      clearTimeout: globalThis.clearTimeout,
      Date: globalThis.Date,
    },
  );
  const onTranscript = vi.fn<(update: Update) => void>();
  const onError = vi.fn();
  const onComplete = vi.fn();
  const create = () =>
    api.createSpeechRelayStream({
      url: "wss://fixture.invalid/v1/stream",
      token,
      onTranscript,
      onError,
      onComplete,
    }) as Stream;
  return {
    api,
    create,
    sockets,
    setTimeout,
    onTranscript,
    onError,
    onComplete,
  };
}
function accepted(f: ReturnType<typeof fixture>) {
  const stream = f.create();
  const socket = f.sockets[0]!;
  socket.emit("open");
  socket.message({ type: "session.accepted" });
  return { stream, socket };
}
const partial = (
  speaker: string,
  stable_prefix_words: number,
  appended: string[],
  open_word = "",
) => ({
  type: "transcript.partial",
  speaker,
  stable_prefix_words,
  appended,
  open_word,
});

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("displayed browser streaming helper", () => {
  it("uses and copies the exact executable source without connecting on evaluation", async () => {
    const block = QUICKSTART.blocks.find(
      (block) =>
        block.kind === "code" && block.code === QUICKSTART_CLIENT_SOURCE,
    );
    expect(block?.kind === "code" && block.code).toBe(QUICKSTART_CLIENT_SOURCE);
    const writeText = vi.fn().mockResolvedValue(undefined);
    await copyText(QUICKSTART_CLIENT_SOURCE, { writeText });
    expect(writeText).toHaveBeenCalledWith(QUICKSTART_CLIENT_SOURCE);
    expect(fixture().sockets).toHaveLength(0);
  });

  it.each([undefined, "fixture-token"])(
    "waits for acceptance and serializes PCM with credential %s",
    async (token) => {
      const f = fixture(token);
      const stream = f.create();
      const socket = f.sockets[0]!;
      expect(socket.protocols).toEqual(
        token ? ["dicon.v1", "bearer." + token] : ["dicon.v1"],
      );
      expect(socket.url).toBe("wss://fixture.invalid/v1/stream");
      expect(() => stream.sendAudio(new Int16Array([1]))).toThrow();
      expect(() => stream.finish()).toThrow();
      expect(socket.sent).toEqual([]);
      socket.emit("open");
      expect(JSON.parse(socket.sent[0] as string)).toEqual({
        type: "session.create",
        protocol_version: "1.0",
        mode: "mt_asr",
        expected_num_speakers: 2,
      });
      expect(() => stream.sendAudio(new Int16Array([1]))).toThrow();
      socket.message({ type: "session.accepted" });
      await stream.ready;
      expect(socket.sent[1]).toBe('{"type":"stream.start"}');
      expect(vi.getTimerCount()).toBe(0);
      expect(() => stream.sendAudio([1])).toThrow("Int16Array");
      stream.sendAudio(new Int16Array());
      expect(socket.sent).toHaveLength(2);
      stream.sendAudio(new Int16Array([0x1234, -2, -32768]));
      expect([...new Uint8Array(socket.sent[2] as ArrayBuffer)]).toEqual([
        0x34, 0x12, 0xfe, 0xff, 0, 0x80,
      ]);
      stream.finish();
      stream.finish();
      expect(socket.sent[3]).toBe('{"type":"stream.end"}');
      expect(socket.sent).toHaveLength(4);
      expect(() => stream.sendAudio(new Int16Array([1]))).toThrow();
      stream.dispose();
      stream.dispose();
      expect(socket.close).toHaveBeenCalledTimes(1);
      expect(socket.handlers.size).toBe(0);
    },
  );

  it("replaces partial text with authoritative finals and isolates speaker gaps", async () => {
    const f = fixture();
    const { stream, socket } = accepted(f);
    await stream.ready;
    socket.message(partial("a", 0, ["hello"], "wor"));
    socket.message(partial("a", 9, ["wrong"], "bad"));
    expect(f.onTranscript).toHaveBeenLastCalledWith({
      speaker: "a",
      text: "hello wor",
      final: false,
      incomplete: true,
    });
    socket.message(partial("a", 1, ["poison"]));
    expect(f.onTranscript).toHaveBeenCalledTimes(2);
    socket.message(partial("b", 0, ["other"]));
    socket.message(partial("b", 1, ["speaker"], "op"));
    expect(f.onTranscript).toHaveBeenLastCalledWith({
      speaker: "b",
      text: "other speaker op",
      final: false,
      incomplete: false,
    });
    socket.message({
      type: "transcript.final",
      speaker: "a",
      text: "hello world",
    });
    expect(f.onTranscript).toHaveBeenLastCalledWith({
      speaker: "a",
      text: "hello world",
      final: true,
      incomplete: false,
    });
    socket.message({ type: "session.completed", reason: "end_of_stream" });
    socket.message({ type: "session.completed", reason: "end_of_stream" });
    socket.emit("close");
    socket.emit("error");
    expect(f.onComplete).toHaveBeenCalledTimes(1);
    expect(f.onError).not.toHaveBeenCalled();
    expect(f.onTranscript.mock.invocationCallOrder.at(-1)).toBeLessThan(
      f.onComplete.mock.invocationCallOrder[0]!,
    );
  });

  it.each(["error", "close", "server", "abnormal", "invalid"])(
    "reports one safe pre-ready failure for %s",
    async (kind) => {
      const f = fixture("fixture-secret");
      const stream = f.create();
      const socket = f.sockets[0]!;
      const rejected = expect(stream.ready).rejects.toThrow();
      if (kind === "server")
        socket.message({
          type: "error",
          message: "fixture-secret",
          code: "fixture-secret",
        });
      else if (kind === "abnormal")
        socket.message({ type: "session.completed", reason: "failed" });
      else if (kind === "invalid")
        socket.handlers.get("message")?.({ data: "not json" });
      else socket.emit(kind);
      await rejected;
      socket.emit("error");
      socket.emit("close");
      expect(f.onError).toHaveBeenCalledTimes(1);
      expect(JSON.stringify(f.onError.mock.calls)).not.toContain(
        "fixture-secret",
      );
      expect(f.onComplete).not.toHaveBeenCalled();
      expect(vi.getTimerCount()).toBe(0);
      expect(socket.handlers.size).toBe(0);
    },
  );

  it.each(["error", "close", "failed"])(
    "preserves partial output and terminates once after ready: %s",
    async (kind) => {
      const f = fixture();
      const { stream, socket } = accepted(f);
      await stream.ready;
      socket.message(partial("a", 0, ["hello"], "wor"));
      if (kind === "failed")
        socket.message({ type: "session.completed", reason: "failed" });
      else socket.emit(kind);
      socket.message({ type: "session.completed", reason: "end_of_stream" });
      expect(f.onError).toHaveBeenCalledTimes(1);
      expect(f.onComplete).not.toHaveBeenCalled();
      expect(f.onTranscript).toHaveBeenCalledTimes(1);
      expect(f.onTranscript).toHaveBeenLastCalledWith({
        speaker: "a",
        text: "hello wor",
        final: false,
        incomplete: false,
      });
      expect(f.onTranscript.mock.invocationCallOrder[0]!).toBeLessThan(
        f.onError.mock.invocationCallOrder[0]!,
      );
      expect(() => stream.sendAudio(new Int16Array([1]))).toThrow();
    },
  );

  it("times out acceptance and rejects disposal before readiness", async () => {
    const f = fixture();
    const stream = f.create();
    const rejected = expect(stream.ready).rejects.toThrow("timed out");
    expect(f.setTimeout).toHaveBeenCalledWith(expect.any(Function), 15000);
    vi.advanceTimersByTime(15000);
    await rejected;
    expect(f.onError).toHaveBeenCalledTimes(1);
    expect(f.sockets[0]!.close).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
    const other = fixture();
    const disposed = other.create();
    const cancelled = expect(disposed.ready).rejects.toThrow("disposed");
    disposed.dispose();
    disposed.dispose();
    await cancelled;
    expect(other.onError).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
    expect(() => disposed.finish()).toThrow();
    expect(() => disposed.sendAudio(new Int16Array([1]))).toThrow();
  });

  it.each([false, true])(
    "executes the caller with supplied PCM and preserves output on failure=%s",
    async (failure) => {
      const f = fixture();
      const result = f.api.transcribePcm(
        "wss://fixture.invalid/v1/stream",
        "fixture-token",
        [new Int16Array([7])],
      );
      const socket = f.sockets[0]!;
      socket.emit("open");
      socket.message({ type: "session.accepted" });
      // Drain the caller's promise/async-iterator microtasks without real timers.
      for (let i = 0; i < 10; i++) await Promise.resolve();
      expect(socket.sent.at(-1)).toBe('{"type":"stream.end"}');
      expect([...new Uint8Array(socket.sent[2] as ArrayBuffer)]).toEqual([
        7, 0,
      ]);
      socket.message({
        type: "transcript.final",
        speaker: "a",
        text: "hello world",
      });
      if (failure) socket.emit("close");
      else
        socket.message({ type: "session.completed", reason: "end_of_stream" });
      const output = await result;
      expect(output.transcripts.get("a").text).toBe("hello world");
      expect(output.error).toBe(
        failure ? "Stream closed before completion." : null,
      );
    },
  );

  it("refuses a message over two seconds and sends exactly two", async () => {
    const f = fixture();
    const { stream, socket } = accepted(f);
    await stream.ready;
    expect(() => stream.sendAudio(new Int16Array(32001))).toThrow(
      "at most 2 seconds",
    );
    expect(socket.sent).toHaveLength(2);
    stream.sendAudio(new Int16Array(32000));
    expect((socket.sent[2] as ArrayBuffer).byteLength).toBe(64000);
  });
});

const RATE = 16000;
function pcm(samples: number, offset = 0) {
  return Int16Array.from(
    { length: samples },
    (_, i) => ((i + offset) % 65536) - 32768,
  );
}
function littleEndian(chunks: Int16Array[]) {
  const all = chunks.flatMap((chunk) => [...chunk]);
  const view = new DataView(new ArrayBuffer(all.length * 2));
  all.forEach((sample, i) => view.setInt16(i * 2, sample, true));
  return new Uint8Array(view.buffer);
}

// Runs transcribePcm to acceptance; the test then advances virtual time.
async function upload(pcmChunks: unknown) {
  const f = fixture();
  const result = f.api.transcribePcm(
    "wss://fixture.invalid/v1/stream",
    "fixture-token",
    pcmChunks,
  ) as Promise<{ transcripts: Map<string, Update>; error: string | null }>;
  const socket = f.sockets[0]!;
  socket.emit("open");
  socket.message({ type: "session.accepted" });
  const start = Date.now();
  await vi.advanceTimersByTimeAsync(0);
  const audio = () =>
    socket.sent.flatMap((value, i) =>
      value instanceof ArrayBuffer
        ? [{ bytes: new Uint8Array(value), at: socket.sentAt[i]! - start }]
        : [],
    );
  const ends = () => socket.sent.filter((v) => v === '{"type":"stream.end"}');
  return { f, socket, result, audio, ends };
}

describe("transcribePcm pacing", () => {
  it.each([
    ["one 10.5 second chunk", [pcm(10.5 * RATE + 1)]],
    [
      "ten one-second chunks",
      Array.from({ length: 10 }, (_, i) => pcm(RATE, i * RATE)),
    ],
  ])("splits and paces %s within the limits", async (_, chunks) => {
    const { socket, result, audio, ends } = await upload(chunks);
    // Before any timer fires, only two seconds have been sent.
    expect(audio().reduce((n, m) => n + m.bytes.length, 0)).toBe(4 * RATE);
    await vi.advanceTimersByTimeAsync(20000);
    const sent = audio();
    expect(Math.max(...sent.map((m) => m.bytes.length))).toBeLessThanOrEqual(
      2 * RATE,
    );
    expect(Buffer.concat(sent.map((m) => m.bytes))).toEqual(
      Buffer.from(littleEndian(chunks)),
    );
    // Audio sent by each send never runs more than two seconds ahead of the
    // time elapsed since the first one.
    let audioMs = 0;
    for (const message of sent) {
      audioMs += (message.bytes.length / 2 / RATE) * 1000;
      expect(audioMs - message.at).toBeLessThanOrEqual(2000);
    }
    expect(sent.at(-1)!.at).toBeGreaterThanOrEqual(8000);
    expect(ends()).toHaveLength(1);
    expect(socket.sent.at(-1)).toBe('{"type":"stream.end"}');
    socket.message({ type: "session.completed", reason: "end_of_stream" });
    expect((await result).error).toBeNull();
  });

  it("adds no delay to a producer that keeps to the audio's pace", async () => {
    async function* microphone() {
      for (let i = 0; i < 50; i++) {
        await new Promise((r) => setTimeout(r, 100));
        yield pcm(RATE / 10, i);
      }
    }
    const { audio, ends } = await upload(microphone());
    await vi.advanceTimersByTimeAsync(5000);
    const sent = audio();
    expect(sent).toHaveLength(50);
    sent.forEach((message, i) => expect(message.at).toBe((i + 1) * 100));
    expect(ends()).toHaveLength(1);
  });

  it.each([[[]], [[new Int16Array(0)]]])(
    "ends an empty input with stream.end alone",
    async (chunks) => {
      const { socket, audio, ends } = await upload(chunks);
      expect(audio()).toEqual([]);
      expect(ends()).toHaveLength(1);
      expect(socket.sent).toHaveLength(3);
    },
  );

  it("stops sending and stops the producer when the stream ends while waiting", async () => {
    let stopped = false;
    async function* recorded() {
      try {
        yield pcm(10 * RATE);
        yield pcm(RATE);
      } finally {
        stopped = true;
      }
    }
    const { socket, result, audio, ends } = await upload(recorded());
    await vi.advanceTimersByTimeAsync(1500);
    const before = socket.sent.length;
    socket.message({ type: "transcript.final", speaker: "a", text: "kept" });
    socket.emit("close");
    await vi.advanceTimersByTimeAsync(20000);
    expect(socket.sent).toHaveLength(before);
    expect(audio().length).toBeLessThan(10);
    expect(ends()).toHaveLength(0);
    expect(stopped).toBe(true);
    const output = await result;
    expect(output.error).toBe("Stream closed before completion.");
    expect(output.transcripts.get("a")!.text).toBe("kept");
  });

  it("disposes the stream and reports an input that is not PCM", async () => {
    const { socket, result, ends } = await upload([pcm(RATE), [1, 2]]);
    const output = await result;
    expect(output.error).toBe("Could not finish sending PCM audio.");
    expect(ends()).toHaveLength(0);
    expect(socket.close).toHaveBeenCalledTimes(1);
  });
});
