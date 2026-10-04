import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QUICKSTART_WAV_SOURCE } from "../src/lib/examples/quickstart-wav";

// Runs the published Quickstart script against a fake socket: the copy a
// reader pastes is the copy that is tested (#230).
function wav(samples: number, extraChunk = true, channels = 1): Buffer {
  const riff = Buffer.from("RIFF\0\0\0\0WAVE", "latin1");
  const fmt = Buffer.alloc(24);
  fmt.write("fmt ", 0, "latin1");
  fmt.writeUInt32LE(16, 4);
  fmt.writeUInt16LE(1, 8); // PCM
  fmt.writeUInt16LE(channels, 10);
  fmt.writeUInt32LE(16000, 12);
  fmt.writeUInt16LE(16, 22);
  // An odd-sized chunk before "data" checks the padding byte is skipped.
  const list = Buffer.from("LIST\x03\0\0\0abc\0", "latin1");
  const data = Buffer.alloc(8 + samples * 2);
  data.write("data", 0, "latin1");
  data.writeUInt32LE(samples * 2, 4);
  return Buffer.concat(extraChunk ? [riff, fmt, list, data] : [riff, fmt]);
}

function run(file: Buffer) {
  const sockets: FakeSocket[] = [];
  class FakeSocket {
    sent: unknown[] = [];
    onopen?: () => void;
    onmessage?: (event: { data: string }) => void;
    onclose?: (event: { code: number }) => void;
    constructor(
      public url: string,
      public protocols: string[],
    ) {
      sockets.push(this);
    }
    close = vi.fn();
    send(value: unknown) {
      this.sent.push(value);
    }
    message(event: unknown) {
      this.onmessage!({ data: JSON.stringify(event) });
    }
  }
  const log = vi.fn();
  const error = vi.fn();
  const source = QUICKSTART_WAV_SOURCE.replace(
    /^import .*$/m,
    "const { readFileSync } = fs;",
  );
  const process = {
    exitCode: undefined as number | undefined,
    argv: ["node", "transcribe.mjs", "a.wav"],
    env: {
      SPEECHRELAY_URL: "wss://fixture.invalid/v1/stream",
      SPEECHRELAY_KEY: "k",
    },
  };
  runInNewContext(source, {
    fs: { readFileSync: () => file },
    process,
    WebSocket: FakeSocket,
    JSON,
    Error,
    console: { log, error },
    // Vitest's fake timers, installed in beforeEach.
    setInterval: globalThis.setInterval,
    clearInterval: globalThis.clearInterval,
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
  });
  return { socket: sockets[0]!, process, log, error };
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("the Quickstart WAV script", () => {
  it("creates a session, streams the samples in one-second messages, and prints finals", () => {
    const { socket, process, log, error } = run(wav(40000));
    expect(socket.protocols).toEqual(["dicon.v1", "bearer.k"]);
    socket.onopen!();
    expect(JSON.parse(socket.sent[0] as string)).toMatchObject({
      type: "session.create",
      mode: "mt_asr",
    });
    socket.onmessage!({ data: '{"type":"session.accepted"}' });
    expect(JSON.parse(socket.sent[1] as string)).toEqual({
      type: "stream.start",
    });
    vi.advanceTimersByTime(3000);
    const audio = socket.sent.slice(2, -1) as Buffer[];
    expect(audio.map((chunk) => chunk.length)).toEqual([32000, 32000, 16000]);
    expect(JSON.parse(socket.sent.at(-1) as string)).toEqual({
      type: "stream.end",
    });
    socket.onmessage!({
      data: '{"type":"transcript.final","speaker":"speaker_0","text":"hello"}',
    });
    expect(log).toHaveBeenCalledWith("speaker_0: hello");
    socket.message({ type: "session.completed", reason: "end_of_stream" });
    socket.onclose!({ code: 1000 });
    expect(error).not.toHaveBeenCalled();
    expect(process.exitCode).toBeUndefined();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("refuses a WAV file with no samples before connecting", () => {
    expect(() => run(wav(0))).toThrow("no audio samples");
  });

  it("refuses audio in another format instead of sending noise", () => {
    expect(() => run(wav(100, true, 2))).toThrow("Convert the file");
    expect(() => run(wav(0, false).subarray(0, 12))).toThrow(
      "Convert the file",
    );
  });

  const accepted = { type: "session.accepted" };
  const final = { type: "transcript.final", speaker: "speaker_0", text: "hi" };
  // Each ending: server events, upload time, more server events (a number is
  // a close code), and the one message the script prints.
  type Step = object | number;
  it.each<[string, Step[], number, Step[], string]>([
    [
      "an error before acceptance",
      [],
      0,
      [{ type: "error", code: "forbidden", message: "no" }],
      "error forbidden: no",
    ],
    [
      "an error during upload",
      [accepted],
      2000,
      [{ type: "error", code: "internal", message: "x" }],
      "error internal: x",
    ],
    [
      "an abnormal close during upload",
      [accepted, final],
      2000,
      [1006],
      "connection closed (1006) before the session completed",
    ],
    [
      "a cancelled session",
      [accepted, final],
      2000,
      [{ type: "session.completed", reason: "cancelled" }],
      "session ended: cancelled",
    ],
    [
      "a 1000 close without completion",
      [accepted],
      2000,
      [1000],
      "connection closed (1000) before the session completed",
    ],
    ["no acceptance", [], 15000, [], "no acceptance within 15 s"],
    [
      "no completion after the upload",
      [accepted],
      8000 + 30000,
      [],
      "no completion within 30 s",
    ],
  ])("stops and fails once on %s", (_, before, elapsed, after, message) => {
    const { socket, process, log, error } = run(wav(8 * 16000));
    socket.onopen!();
    const apply = (step: Step) =>
      typeof step === "number"
        ? socket.onclose!({ code: step })
        : socket.message(step);
    before.forEach(apply);
    vi.advanceTimersByTime(elapsed);
    after.forEach(apply);
    const sends = socket.sent.length;
    vi.advanceTimersByTime(60000);
    socket.onclose!({ code: 1006 });
    expect(socket.sent).toHaveLength(sends);
    expect(error.mock.calls).toEqual([[message]]);
    expect(process.exitCode).toBe(1);
    expect(socket.close).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
    if (before.includes(final))
      expect(log).toHaveBeenCalledWith("speaker_0: hi");
  });
});

// The same script as a real Node process, with WebSocket replaced by a
// scripted server, proves the exit status and that nothing keeps it running.
describe("the Quickstart WAV script as a process", () => {
  const fakeServer = `
globalThis.WebSocket = class {
  constructor() { setTimeout(() => this.onopen(), 0); }
  later(f) { setTimeout(f, 0); }
  reply(event) { this.later(() => this.onmessage({ data: JSON.stringify(event) })); }
  closeWith(code) {
    if (this.closed) return;
    this.closed = true;
    this.later(() => this.onclose({ code }));
  }
  close() { this.closeWith(1005); }
  send(data) {
    if (typeof data !== "string") {
      if (process.env.SCENARIO === "drop") this.closeWith(1006);
      return;
    }
    const { type } = JSON.parse(data);
    if (type === "session.create") this.reply({ type: "session.accepted" });
    if (type === "stream.end") {
      this.reply({ type: "transcript.final", speaker: "speaker_0", text: "hello" });
      this.reply({ type: "session.completed", reason: "end_of_stream" });
      this.closeWith(1000);
    }
  }
};`;

  it.each([
    ["normal", 16000, 0, "speaker_0: hello\n", ""],
    [
      "drop",
      10 * 16000,
      1,
      "",
      "connection closed (1006) before the session completed\n",
    ],
  ])("exits for a %s session", (scenario, samples, status, stdout, stderr) => {
    vi.useRealTimers();
    const dir = mkdtempSync(join(tmpdir(), "quickstart-wav-"));
    writeFileSync(join(dir, "fake-server.mjs"), fakeServer);
    writeFileSync(join(dir, "transcribe.mjs"), QUICKSTART_WAV_SOURCE);
    writeFileSync(join(dir, "a.wav"), wav(samples));
    const started = Date.now();
    const result = spawnSync(
      process.execPath,
      ["--import", "./fake-server.mjs", "transcribe.mjs", "a.wav"],
      {
        cwd: dir,
        encoding: "utf8",
        timeout: 8000,
        env: {
          ...process.env,
          SCENARIO: scenario,
          SPEECHRELAY_URL: "wss://fixture.invalid/v1/stream",
          SPEECHRELAY_KEY: "k",
        },
      },
    );
    expect(result.signal).toBeNull();
    expect([result.status, result.stdout, result.stderr]).toEqual([
      status,
      stdout,
      stderr,
    ]);
    // A ten-second file that drops after its first second exits then, not
    // after the remaining nine.
    expect(Date.now() - started).toBeLessThan(4000);
  });
});
