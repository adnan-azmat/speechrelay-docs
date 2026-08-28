import type { DocPage } from "./blocks";

export const AUTHENTICATION: DocPage = {
  title: "Authentication",
  lede: "How the shared credential is configured, checked and rotated, and how failures surface.",
  blocks: [
    {
      kind: "heading",
      id: "how-credentials-are-configured",
      text: "How credentials are configured",
    },
    {
      kind: "paragraph",
      text: "`DICON_AUTH_HEADER_FILE` (deployed) or `DICON_AUTH_HEADER` (development) configures the accepted credentials, compared in constant time against the whole `Authorization` header value. Setting both is refused.",
    },
    { kind: "heading", id: "rotation", text: "Rotation" },
    {
      kind: "paragraph",
      text: "The file holds one credential per line and every line is accepted, so a credential can be rotated with no authorization failures; each entry is validated exactly as the single value is, and every entry is compared on every request without short-circuiting, so response time does not reveal which one matched. An empty or all-blank file is no credential.",
    },
    {
      kind: "heading",
      id: "what-the-credential-protects",
      text: "What the credential protects",
    },
    {
      kind: "paragraph",
      text: "When a credential is configured, session, transcription, metadata, metrics, drain and both WebSocket routes require that exact value; `/health` and `/ready` stay unauthenticated so platform probes keep working. No token or audio is logged. The example client reads its credential from `DICON_AUTHORIZATION` so a secret does not appear in process arguments or shell history.",
    },
    {
      kind: "heading",
      id: "credential-requirements",
      text: "Credential requirements",
    },
    {
      kind: "paragraph",
      text: "The credential is validated at startup: at least 16 characters after an optional scheme word such as `Bearer ` (nothing rate-limits a failed authorization), and ASCII, without control characters or surrounding whitespace — a value outside that set could never be presented, and the worker would reject every caller while looking correctly configured. It is a length floor, not an entropy check.",
    },
    { kind: "heading", id: "bind-safety", text: "Bind safety" },
    {
      kind: "paragraph",
      text: "The bind default is `127.0.0.1`, and a worker refuses to start when `DICON_HOST` is not a loopback address while no credential is configured. `DICON_AUTH_DISABLED=1` opts out of that check deliberately, for local development; a worker started that way logs an `error`-level `auth.disabled_on_routable_bind` event every start.",
    },
    {
      kind: "paragraph",
      text: "This is one shared credential per fleet: delivery (Key Vault to `/etc/dicon/credential` to `DICON_AUTH_HEADER_FILE`) and rotation are defined, but issuance, per-project scoping and revocation do not exist yet.",
    },
    {
      kind: "heading",
      id: "reading-the-posture",
      text: "Reading the posture",
    },
    {
      kind: "paragraph",
      text: "`/v1/metadata` reports the posture as a boolean `auth_configured`, and `/metrics` exports the same fact as the `dicon_auth_configured` gauge (`1` configured, `0` open). Both are protected by the credential when one is set, so the informative case — `false`/`0`, meaning every route is open — is readable by whoever can reach the worker at all.",
    },
    {
      kind: "heading",
      id: "failed-authentication",
      text: "Failed authentication",
    },
    {
      kind: "paragraph",
      text: "An unauthorized HTTP request returns `401` with the usual error envelope. An unauthorized WebSocket handshake is refused at the HTTP level: the server answers the upgrade request with `401` and the same JSON envelope instead of upgrading, so the connection never opens. That is a handshake response, not a WebSocket close code. Treat a `401` (or a `403` from an older build) on the upgrade as an auth failure.",
    },
    {
      kind: "heading",
      id: "routes-that-are-not-served",
      text: "Routes that are not served",
    },
    {
      kind: "paragraph",
      text: "`/docs`, `/redoc`, `/openapi.json` and `/docs/oauth2-redirect` are not served (`404`): FastAPI serves them unauthenticated by construction and they publish the whole route surface, the admin route included.",
    },
    { kind: "heading", id: "the-drain-hook", text: "The drain hook" },
    {
      kind: "paragraph",
      text: "`POST /v1/admin/drain` is the process-local shutdown hook. It immediately removes the worker from readiness, rejects new sessions, waits up to `DICON_DRAIN_TIMEOUT_SECONDS` for active sessions, and then cancels any that remain. When a credential is configured it is required from every origin, loopback included; with none configured, only a genuine loopback peer may drain. The server ignores `X-Forwarded-For` unless `DICON_FORWARDED_ALLOW_IPS` names who may set it. Do not expose this endpoint directly to the public Internet.",
    },
    {
      kind: "paragraph",
      text: "An intentional drain is announced: every live session receives one `drain.notice` event when draining starts, and when the drain ends a live session's WebSocket is closed with a real close frame — `1001` Going Away, reason `server draining`. Only the intentional path closes cleanly: a SIGKILL, a host that disappears or a network partition cannot deliver a close frame, and instance replacement is not transparent to clients.",
    },
  ],
};
