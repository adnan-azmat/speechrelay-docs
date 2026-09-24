// The Quickstart's first example: a whole Node.js script, shown before any
// protocol detail (#230). It is published as text and exercised in
// tests/quickstart-wav.test.ts against a fake socket, so the copy a reader
// pastes is the copy that was tested.
export const QUICKSTART_WAV_SOURCE = `// transcribe.mjs: stream a WAV file and print each speaker's final text.
import { readFileSync } from "node:fs";

const url = process.env.SPEECHRELAY_URL; // your stream URL, ending in /v1/stream
const key = process.env.SPEECHRELAY_KEY;
const wav = readFileSync(process.argv[2]);

// Read the WAV chunks: "fmt " describes the audio, "data" holds the samples.
let format, pcm;
for (let at = 12; at + 8 <= wav.length; ) {
  const id = wav.toString("ascii", at, at + 4);
  const size = wav.readUInt32LE(at + 4);
  if (id === "fmt ") format = wav.subarray(at + 8, at + 8 + size);
  if (id === "data") pcm = wav.subarray(at + 8, at + 8 + size);
  at += 8 + size + (size % 2);
}
if (!format || format.readUInt16LE(0) !== 1 || format.readUInt16LE(2) !== 1 ||
    format.readUInt32LE(4) !== 16000 || format.readUInt16LE(14) !== 16) {
  throw new Error("Convert the file to 16 kHz mono 16-bit PCM first.");
}
if (!pcm?.length) throw new Error("This WAV file has no audio samples.");
const second = 32000; // bytes in one second of 16 kHz 16-bit mono audio

const socket = new WebSocket(url, ["dicon.v1", \`bearer.\${key}\`]);

socket.onopen = () => {
  socket.send(JSON.stringify({
    type: "session.create",
    protocol_version: "1.0",
    mode: "mt_asr",
    expected_num_speakers: "auto",
  }));
};

socket.onmessage = ({ data }) => {
  const event = JSON.parse(data);
  if (event.type === "session.accepted") {
    socket.send(JSON.stringify({ type: "stream.start" }));
    // One second of audio per message, once a second, so the audio waiting
    // on the server stays under the limit.
    let sent = 0;
    const timer = setInterval(() => {
      socket.send(pcm.subarray(sent, sent + second));
      sent += second;
      if (sent >= pcm.length) {
        clearInterval(timer);
        socket.send(JSON.stringify({ type: "stream.end" }));
      }
    }, 1000);
  } else if (event.type === "transcript.final") {
    console.log(\`\${event.speaker}: \${event.text}\`);
  } else if (event.type === "error") {
    console.error(\`error \${event.code}: \${event.message}\`);
  }
};

socket.onclose = ({ code }) => {
  if (code !== 1000) console.error(\`closed with \${code}\`);
};
`;
