import type { DocPage } from "./blocks";

export const BATCH: DocPage = {
  title: "Batch",
  lede: "For callers with a complete recording who do not need results while it plays. By the end you will know how to send a WAV file in one request.",
  description:
    "Send a whole WAV file to /v1/transcriptions in one request for a multi-talker transcript, and why target-speaker files go through the stream instead.",
  blocks: [
    {
      kind: "heading",
      id: "whole-file-compatibility",
      text: "Send a file",
    },
    {
      kind: "paragraph",
      text: "Send the WAV file as the body of `POST /v1/transcriptions?mode=mt_asr&expected_num_speakers=auto`, with your key as for any request ([Authentication](/authentication)). The service runs it as a normal `mt_asr` session and collects that session's events. The audio format is the same as for streaming ([Limits](/limits#audio-format)).",
    },
    {
      kind: "heading",
      id: "target-speaker-files",
      text: "Target-speaker files",
    },
    {
      kind: "paragraph",
      text: "`ts_asr` files are not accepted here: enrollment audio in a request header is fragile and sensitive. Stream the enrollment and the file through `/v1/stream` instead ([Streaming](/streaming)).",
    },
  ],
};
