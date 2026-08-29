import type { DocPage } from "./blocks";

export const PRICING: DocPage = {
  title: "Pricing",
  lede: "What a session costs, how it is counted, and how quotas are applied.",
  blocks: [
    {
      kind: "paragraph",
      text: "$0.90 per audio-hour, USD, flat — one price for every speaker count up to four.",
    },
    {
      kind: "paragraph",
      text: "Billing is on audio processed, not audio submitted. The meter is cumulative audio seconds per session, never a delta.",
    },
    {
      kind: "paragraph",
      text: "One price covers every speaker count up to four, because production runs four 4-core workers per 16-core VM and on a 4-core worker a 4-speaker session and a 2-speaker session occupy one worker for the same wall-clock time.",
    },
    {
      kind: "heading",
      id: "quotas",
      text: "Quotas",
    },
    {
      kind: "paragraph",
      text: "A key may carry an audio-second quota. A quota of null means unlimited, not zero — an absent quota does not mean an exhausted one.",
    },
    {
      kind: "paragraph",
      text: "The quota is soft: it is checked when a session is admitted and written back when the session ends, so a session already running is not interrupted.",
    },
    {
      kind: "heading",
      id: "playground",
      text: "Playground",
    },
    {
      kind: "paragraph",
      text: "The playground is free and is limited to 2 speakers per recording; use the API for up to 4.",
    },
    {
      kind: "paragraph",
      text: "Prices may change.",
    },
  ],
};
