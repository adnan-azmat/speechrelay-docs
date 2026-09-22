// All site prose lives in this directory, in one place per page, so the
// content rule (AGENTS.md: no unmeasured numbers, no claims) and the
// source-of-truth rule (protocol content transcribed from
// dicon_serve/docs/API.md) can be reviewed and tested against a single
// source. Next.js page modules may only export well-known members
// (default, metadata, ...), so copy cannot live in the page file itself.
export type Block =
  | { kind: "paragraph"; text: string }
  | { kind: "heading"; id: string; text: string }
  | { kind: "list"; ordered?: boolean; items: readonly string[] }
  // `lang` is the label a reader sees on the code block ("json", "javascript",
  // "text"); it is presentation, not a syntax highlighter, and the repository
  // carries no highlighting library on purpose (AGENTS.md, invariant 4).
  | { kind: "code"; code: string; lang?: string; disclosure?: string };

export type DocPage = {
  title: string;
  lede: string;
  // The page's search-result summary: only what the page itself says (#141).
  description: string;
  blocks: readonly Block[];
};
