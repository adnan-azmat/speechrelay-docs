import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";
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
    send(value: unknown) {
      this.sent.push(value);
    }
  }
  const ticks: (() => void)[] = [];
  const log = vi.fn();
  const error = vi.fn();
  const source = QUICKSTART_WAV_SOURCE.replace(
    /^import .*$/m,
    "const { readFileSync } = fs;",
  );
  runInNewContext(source, {
    fs: { readFileSync: () => file },
    process: {
      argv: ["node", "transcribe.mjs", "a.wav"],
      env: {
        SPEECHRELAY_URL: "wss://fixture.invalid/v1/stream",
        SPEECHRELAY_KEY: "k",
      },
    },
    WebSocket: FakeSocket,
    JSON,
    Error,
    console: { log, error },
    setInterval: (tick: () => void) => ticks.push(tick),
    clearInterval: () => ticks.splice(0),
  });
  return { socket: sockets[0]!, ticks, log, error };
}

describe("the Quickstart WAV script", () => {
  it("creates a session, streams the samples in one-second messages, and prints finals", () => {
    const { socket, ticks, log } = run(wav(40000));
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
    while (ticks.length) ticks[0]!();
    const audio = socket.sent.slice(2, -1) as Buffer[];
    expect(audio.map((chunk) => chunk.length)).toEqual([32000, 32000, 16000]);
    expect(JSON.parse(socket.sent.at(-1) as string)).toEqual({
      type: "stream.end",
    });
    socket.onmessage!({
      data: '{"type":"transcript.final","speaker":"speaker_0","text":"hello"}',
    });
    expect(log).toHaveBeenCalledWith("speaker_0: hello");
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
});
