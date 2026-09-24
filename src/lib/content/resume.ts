import type { DocPage } from "./blocks";

export const RESUME: DocPage = {
  title: "Resume",
  lede: "For clients that must survive a dropped connection. By the end you will know how to reattach to a session and receive the events you missed, where the service enables it.",
  description:
    "Reattach a dropped client to the same worker instance and replay the events it missed with last_seq: the grace window and refusal close codes. Off by default.",
  blocks: [
    {
      kind: "paragraph",
      text: "Resume is off by default and works only where the service you connect to enables it. When it is off, a reconnect with `last_seq` is refused with `4400`.",
    },
    {
      kind: "heading",
      id: "reattach-and-replay",
      text: "Reattach and replay",
    },
    {
      kind: "list",
      ordered: true,
      items: [
        "Reconnect to `/v1/sessions/{session_id}/stream?last_seq=N` with the subprotocol `dicon.v1` and the same key, where `N` is the last `seq` you processed. A session id is not a key; the handshake needs your key as any connection does.",
        "The server replays every kept event after `N` in order, with no duplicates and no gaps, then sends `session.resumed` with `replayed_events`, then continues live. `seq` keeps increasing across the whole session.",
        "The server keeps only a limited number of recent events per session. If an event after `N` is no longer kept, or `N` is beyond the newest event, it sends an `error` and closes with `4410`. It never replays part of the history; start a new session.",
      ],
    },
    {
      kind: "heading",
      id: "grace-window",
      text: "Grace window",
    },
    {
      kind: "paragraph",
      text: "A detached session waits for a limited time, set by the service, and is cancelled if nobody reattaches. The idle timeout on [Limits](/limits#session-bounds) may end it sooner.",
    },
    {
      kind: "heading",
      id: "refusal-close-codes",
      text: "Refusal close codes",
    },
    {
      kind: "paragraph",
      text: "A refused resume sends one `error` event, then closes with:",
    },
    {
      kind: "list",
      items: [
        "`4400` — resume is disabled on this worker",
        "`4404` — unknown, completed or cancelled session, or not yours",
        "`4409` — session already attached to another live connection",
        "`4410` — events after `last_seq` are not retained; start a new session",
      ],
    },
    {
      kind: "paragraph",
      text: "A reconnect without `last_seq` gets no replay; it closes `4409` if the session is attached elsewhere or is not yours.",
    },
    {
      kind: "heading",
      id: "cross-instance-resume-does-not-exist",
      text: "Resume stays on one server",
    },
    {
      kind: "paragraph",
      text: "A reattach reaches only the server holding the session. If that server is replaced, the session is lost; start a new one.",
    },
  ],
};
