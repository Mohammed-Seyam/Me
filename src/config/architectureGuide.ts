/**
 * Guided explanation for the Ledgerline 3D architecture. One entry per
 * component of the shared architecture model, in reading order. Content is
 * limited to what the project documents; connections are derived from the
 * model's edges at render time so the text and the scene never disagree.
 */

export interface ComponentGuide {
  id: string;
  title: string;
  /** One-sentence responsibility. */
  summary: string;
  /** Where it sits in the whole system. */
  role: string;
  receives: string;
  sends: string;
  decisions: string[];
  why: string;
}

export const architectureIntro = {
  title: "Ledgerline architecture",
  summary:
    "A transfer request travels from the client, through the HTTP boundary and validation, into transfer logic that applies every balance change inside one database transaction.",
  points: [
    "Layers are conceptual: client, HTTP, input, domain, transaction and data.",
    "Pulses show the selected flow moving between components.",
    "Step through the components, or select any module in the scene.",
  ],
};

export const architectureGuide: ComponentGuide[] = [
  {
    id: "client",
    title: "Client",
    summary: "The web interface or any API consumer that starts a transfer.",
    role: "Entry point of every flow. It may retry a request after a timeout, which is why the server must treat retries safely.",
    receives: "JSON responses: transfer results, balances, validation errors and replayed results for repeated keys.",
    sends: "Authenticated JSON requests, including a client-supplied idempotency key for transfers.",
    decisions: ["Retries are expected, not exceptional", "Every request carries an authentication token"],
    why: "Designing for retries at the edge is what makes the idempotency guarantees further down necessary.",
  },
  {
    id: "api",
    title: "API / Routes",
    summary: "The Laravel application's 12 documented REST endpoints.",
    role: "The HTTP boundary. Authentication, rate limiting and validation are attached here, before any transfer logic runs.",
    receives: "HTTP requests from the client.",
    sends: "Requests that passed authentication and rate limits on to validation; JSON responses back to the client.",
    decisions: ["Laravel 12 on PHP 8.2", "Cross-cutting checks attached per route", "JSON request / response contract"],
    why: "Keeping guards at the routing layer means business logic only ever sees authenticated, permitted traffic.",
  },
  {
    id: "auth",
    title: "Authentication",
    summary: "Laravel Sanctum authenticates every API request.",
    role: "Attributes each transfer to a known user, so only that user's own accounts can be used.",
    receives: "The request's API token from the routing layer.",
    sends: "An authenticated user context, or a rejection before any business logic runs.",
    decisions: ["Token-based API authentication with Sanctum", "Registration and login flows"],
    why: "A transfer that cannot be attributed to its owner cannot be authorised or audited.",
  },
  {
    id: "ratelimit",
    title: "Rate limiter",
    summary: "Route-specific limits on how often sensitive endpoints can be called.",
    role: "Protects the transfer path from bursts and abuse at the HTTP layer.",
    receives: "Incoming requests on limited routes.",
    sends: "Permitted requests onward; excess requests are rejected early.",
    decisions: ["Limits applied per route rather than globally", "Rejected before validation or transfer logic"],
    why: "Cheap rejection at the edge keeps expensive locking work for legitimate requests.",
  },
  {
    id: "validation",
    title: "Validation",
    summary: "Laravel Form Requests validate input at the boundary.",
    role: "The last gate before domain logic: malformed requests never reach transfer logic or open a transaction.",
    receives: "Authenticated request payloads from the API layer.",
    sends: "Validated transfer input to transfer logic, or field-level errors to the client.",
    decisions: ["Form Request classes", "Luhn check-digit validation", "Fail fast, before a transaction opens"],
    why: "Rejecting bad input early avoids holding row locks for requests that could never succeed.",
  },
  {
    id: "transfer",
    title: "Transfer logic",
    summary: "Coordinates a transfer from idempotency check to committed balances.",
    role: "The domain core. It checks the idempotency key, opens the database transaction, verifies balances and calculates the change.",
    receives: "Validated transfer input: source, destination, amount and idempotency key.",
    sends: "Key checks to the idempotency store, balance changes into the database transaction, and queued notifications.",
    decisions: ["BCMath for monetary arithmetic", "Balance checks only after locks are held", "Deadlock retry handling"],
    why: "Binary floating point cannot represent money exactly, and a balance read before locking can be stale.",
  },
  {
    id: "dbtx",
    title: "Database transaction",
    summary: "Every balance change happens inside a single database transaction: either all of it commits, or none of it does.",
    role: "The atomic unit of work around a transfer: lock, check, write both balances, commit.",
    receives: "The transfer's balance changes from transfer logic.",
    sends: "Locked reads and writes to account records; commit or rollback as one unit.",
    decisions: ["BEGIN / COMMIT / ROLLBACK", "Ordered row-level locks", "Retried when MySQL reports a deadlock"],
    why: "Financial operations must not leave account records partially updated when a transfer fails.",
  },
  {
    id: "accounts",
    title: "Account records",
    summary: "Account rows and balances, stored in MySQL 8.4.",
    role: "The state that must stay consistent. Rows involved in a transfer are locked before they are read or changed.",
    receives: "SELECT … FOR UPDATE locks and balance updates from the database transaction.",
    sends: "Current balances to the transaction, read only once the locks are held.",
    decisions: ["SELECT … FOR UPDATE", "Locks always taken in the same order", "MySQL 8.4 in the Docker environment"],
    why: "Consistent lock ordering prevents two concurrent transfers from waiting on each other indefinitely.",
  },
  {
    id: "idem",
    title: "Idempotency keys",
    summary: "Client-supplied keys protected by a database uniqueness constraint.",
    role: "Lets transfer logic recognise a repeated request and follow a replay contract instead of moving money twice.",
    receives: "Key lookups and inserts from transfer logic.",
    sends: "Whether the key is new or already recorded, so a retry can be resolved as a replay.",
    decisions: ["Uniqueness enforced by the database, not only in code", "Idempotent replay contract"],
    why: "A client retry after a timeout must not create a second transfer.",
  },
  {
    id: "notify",
    title: "Notifications",
    summary: "Transfer emails are queued instead of sent inline.",
    role: "An asynchronous side effect of a transfer, outside the request path.",
    receives: "Notification jobs from transfer logic.",
    sends: "Email, processed by a queue worker after the request has returned.",
    decisions: ["Laravel queued notifications", "Asynchronous relationship (dashed)"],
    why: "Slow email I/O should never extend the time a transfer holds locks or keeps the client waiting.",
  },
];
