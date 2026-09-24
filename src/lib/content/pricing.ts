import type { DocPage } from "./blocks";
import { PLAYGROUND_URL } from "./shared";

export const PRICING: DocPage = {
  title: "Pricing",
  lede: "For anyone planning costs. By the end you will know the planned API price and what the playground includes.",
  description:
    "Planned SpeechRelay API pricing of $0.90 USD per audio-hour, billed on audio processed; the free playground for up to 2 speakers; and how quotas work.",
  blocks: [
    {
      kind: "paragraph",
      text: "The planned API price is $0.90 USD per audio-hour, billed on audio processed, not audio submitted. One price covers every speaker count up to 4. API access is not open yet ([Overview](/#integrate-with-the-api)). Prices may change.",
    },
    {
      kind: "paragraph",
      text: `The [playground](${PLAYGROUND_URL}) is free for recordings with up to 2 speakers, within a limited allowance per account ([Overview](/#availability)).`,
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
      text: "A key may carry a quota in audio seconds; a key without one is unlimited. The quota is soft: the service warns once and lets a running session continue to a grace threshold before cancelling it. [Limits](/limits#quotas) gives the details.",
    },
  ],
};
