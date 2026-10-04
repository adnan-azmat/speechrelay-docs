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
let upload, deadline, ended = false;

// Every ending comes here once: stop the upload and the wait, close the
// connection, and exit unsuccessfully unless the session completed normally.
function end(failure) {
  if (ended) return;
  ended = true;
  clearInterval(upload);
  clearTimeout(deadline);
  if (failure) {
    console.error(failure);
    process.exitCode = 1;
  }
  socket.close();
}

// How long to wait for the server is this script's choice, not a service limit.
function waitFor(what, seconds) {
  clearTimeout(deadline);
  deadline = setTimeout(() => end(\`no \${what} within \${seconds} s\`), seconds * 1000);
}
waitFor("acceptance", 15);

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
    clearTimeout(deadline);
    socket.send(JSON.stringify({ type: "stream.start" }));
    // One second of audio per message, once a second, so the audio waiting
    // on the server stays under the limit.
    let sent = 0;
    upload = setInterval(() => {
      socket.send(pcm.subarray(sent, sent + second));
      sent += second;
      if (sent >= pcm.length) {
        clearInterval(upload);
        socket.send(JSON.stringify({ type: "stream.end" }));
        waitFor("completion", 30);
      }
    }, 1000);
  } else if (event.type === "transcript.final") {
    console.log(\`\${event.speaker}: \${event.text}\`);
  } else if (event.type === "error") {
    end(\`error \${event.code}: \${event.message}\`);
  } else if (event.type === "session.completed") {
    end(event.reason === "end_of_stream" ? null : \`session ended: \${event.reason}\`);
  }
};

socket.onclose = ({ code }) => {
  end(\`connection closed (\${code}) before the session completed\`);
};
`;
