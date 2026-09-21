import type { DocPage } from "./blocks";
import { PLAYGROUND_URL, WAITLIST_NOTICE } from "./shared";

export const PRICING: DocPage = {
  title: "Pricing",
  lede: "Planned API pricing and playground access.",
  description:
    "Planned SpeechRelay API pricing of $0.90 USD per audio-hour, billed on audio processed; the free playground for up to 2 speakers; and how soft quotas work.",
  blocks: [
    { kind: "paragraph", text: WAITLIST_NOTICE },
    {
      kind: "paragraph",
      text: "The planned API price is $0.90 USD per audio-hour, billed on audio processed. One price covers every speaker count up to 4.",
    },
    {
      kind: "paragraph",
      text: `The [playground](${PLAYGROUND_URL}) is free for recordings with up to 2 speakers. It needs you to sign in with Google or GitHub, and each account has a limited amount of free use; signing in again does not add more.`,
    },
    {
      kind: "heading",
      id: "four-speaker-upgrade",
      text: "Four-speaker upgrade",
    },
    {
      kind: "paragraph",
      text: "A paid upgrade for playground sessions with up to 4 speakers is being built and is not available yet.",
    },
    {
      kind: "heading",
      id: "quotas",
      text: "Quotas",
    },
    {
      kind: "paragraph",
      text: "Billing is on audio processed, not audio submitted. The meter is cumulative audio seconds per session, never a delta.",
    },
    {
      kind: "paragraph",
      text: "A key may carry an audio-second quota. A quota of null means unlimited, not zero \u2014 an absent quota does not mean an exhausted one.",
    },
    {
      kind: "paragraph",
      text: "The quota is soft: a session is refused at admission when the key's recorded consumption already meets the quota, and a running session's processed audio is measured against it, so crossing the quota does not cut a session off at once. The service warns once and continues to a grace threshold before it cancels.",
    },
    {
      kind: "paragraph",
      text: "Prices may change.",
    },
  ],
};
