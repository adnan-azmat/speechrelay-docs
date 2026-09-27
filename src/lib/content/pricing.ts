import type { DocPage } from "./blocks";
import { PLAYGROUND_URL } from "./shared";

export const PRICING: DocPage = {
  title: "Pricing",
  lede: "The planned API price and what the free playground includes.",
  description:
    "Planned SpeechRelay API pricing of $0.90 USD per audio-hour, billed on audio processed; the free playground for up to eight speakers; and how quotas work.",
  blocks: [
    {
      kind: "paragraph",
      text: "The planned API price is $0.90 USD per audio-hour, billed on audio processed, not audio submitted. One price covers every speaker count up to eight. API access is not open yet ([Overview](/#integrate-with-the-api)). Prices may change.",
    },
    {
      kind: "paragraph",
      text: `The [playground](${PLAYGROUND_URL}) is free for up to eight speakers per session, four at a time, within a limited allowance per account ([Overview](/#availability)).`,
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
