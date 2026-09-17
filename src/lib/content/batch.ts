import type { DocPage } from "./blocks";

export const BATCH: DocPage = {
  title: "Batch",
  lede: "Whole-file compatibility: one POST carrying a WAV body.",
  description:
    "Whole-file compatibility: POST a WAV body to /v1/transcriptions for a multi-talker transcript, and why target-speaker files go through the stream instead.",
  blocks: [
    {
      kind: "heading",
      id: "whole-file-compatibility",
      text: "Whole-file compatibility",
    },
    {
      kind: "paragraph",
      text: "`POST /v1/transcriptions?mode=mt_asr&expected_num_speakers=auto` accepts a WAV body. It creates a normal MT session, feeds 320 ms chunks through the same scheduler, flushes, and collects its events; it is not a second inference implementation.",
    },
    {
      kind: "heading",
      id: "target-speaker-files",
      text: "Target-speaker files",
    },
    {
      kind: "paragraph",
      text: "TS whole-file compatibility is deliberately not exposed: large enrollment headers are fragile and privacy-sensitive. Feed the file and enrollment incrementally through `/v1/stream` instead.",
    },
  ],
};
