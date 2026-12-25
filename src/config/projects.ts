import type { LedgerlineData, Project } from "@/types";

/**
 * Project content. Everything here is based on documented implementation
 * details. Conceptual views are labelled as such in the UI.
 */

export const ledgerline: LedgerlineData = {
  slug: "ledgerline",
  name: "Ledgerline",
  category: "Money movement system",
  status: "BUILT",
  summary:
    "A money-transfer web application and REST API built to explore transaction integrity, concurrency control, and reliable financial operations.",
  stack: ["PHP 8.2", "Laravel 12", "MySQL", "Laravel Sanctum", "Docker", "PHPUnit"],
  repoUrl: "https://github.com/Mohammed-Seyam/-Ledgerline",
  projectUrl: null,
  collaborative: false,

  overview: {
    intro:
      "Ledgerline lets registered users hold multiple accounts and move money between them peer-to-peer, through a web interface and a documented REST API. The interesting part is not the feature list but what has to stay true while it runs: a transfer must happen exactly once, completely or not at all, with exact arithmetic, even when requests overlap, retry, or fail midway.",
    challenges: [
      {
        title: "Transaction integrity",
        body: "Debit and credit are applied inside one database transaction so a transfer is never half-applied.",
      },
      {
        title: "Concurrency control",
        body: "Account rows are locked with SELECT … FOR UPDATE in a consistent order, with retry handling when the database reports a deadlock.",
      },
      {
        title: "Safe retries",
        body: "Client-supplied idempotency keys, backed by a database uniqueness constraint, turn a repeated request into a replay instead of a second transfer.",
      },
      {
        title: "Monetary precision",
        body: "Amounts are calculated with BCMath, avoiding binary floating-point for money.",
      },
    ],
    facts: [
      { label: "Documented API endpoints", value: "12" },
      { label: "PHPUnit feature tests", value: "130+" },
      { label: "Accounts per user", value: "Multiple" },
      { label: "Transfer model", value: "Peer-to-peer" },
    ],
    disclaimer:
      "Ledgerline is an engineering project, not a production banking platform. It does not currently use a double-entry ledger.",
  },

  architecture: {
    width: 680,
    height: 610,
    nodeWidth: 140,
    nodeHeight: 44,
    layers: [
      { id: "client", label: "CLIENT", y: 50 },
      { id: "http", label: "HTTP", y: 150 },
      { id: "input", label: "INPUT", y: 250 },
      { id: "domain", label: "DOMAIN", y: 350 },
      { id: "transaction", label: "TRANSACTION", y: 450 },
      { id: "data", label: "DATA", y: 550 },
    ],
    nodes: [
      {
        id: "client",
        label: "Client",
        sublabel: "web ui · api",
        kind: "client",
        layer: "client",
        x: 380,
        y: 50,
        description:
          "The web interface or any API consumer. It sends authenticated JSON requests and may retry a transfer after a timeout — which is exactly why idempotency matters.",
        details: ["Registration and authentication", "Multiple accounts per user", "Peer-to-peer transfers"],
      },
      {
        id: "ratelimit",
        label: "Rate limiter",
        sublabel: "per-route limits",
        kind: "guard",
        layer: "http",
        x: 200,
        y: 150,
        description:
          "Route-specific rate limiting constrains how often sensitive endpoints can be called, protecting the transfer path from bursts and abuse.",
        details: ["Applied per route rather than globally", "Rejects excess requests before business logic runs"],
      },
      {
        id: "api",
        label: "API / Routes",
        sublabel: "12 endpoints",
        kind: "service",
        layer: "http",
        x: 380,
        y: 150,
        description:
          "The Laravel application exposes 12 documented REST endpoints. Routing is where authentication, rate limiting and validation are attached before any transfer logic runs.",
        details: ["12 documented endpoints", "Laravel 12 on PHP 8.2", "JSON request / response contract"],
      },
      {
        id: "auth",
        label: "Authentication",
        sublabel: "laravel sanctum",
        kind: "guard",
        layer: "http",
        x: 560,
        y: 150,
        description:
          "Laravel Sanctum authenticates API requests, so every transfer is attributed to a known user and their own accounts.",
        details: ["Token-based API authentication", "Registration and login flows"],
      },
      {
        id: "validation",
        label: "Validation",
        sublabel: "form requests",
        kind: "guard",
        layer: "input",
        x: 380,
        y: 250,
        description:
          "Form Request classes validate input at the boundary, including Luhn check-digit validation, so malformed requests never reach the transfer logic.",
        details: ["Laravel Form Requests", "Luhn check-digit validation", "Fail fast, before a transaction opens"],
      },
      {
        id: "transfer",
        label: "Transfer logic",
        sublabel: "bcmath · balances",
        kind: "service",
        layer: "domain",
        x: 380,
        y: 350,
        description:
          "Coordinates a transfer: checks the idempotency key, opens the transaction, verifies balances and performs exact arithmetic with BCMath.",
        details: ["BCMath for monetary calculations", "Balance checks under lock", "Deadlock retry handling"],
      },
      {
        id: "notify",
        label: "Notifications",
        sublabel: "queued email",
        kind: "async",
        layer: "domain",
        x: 560,
        y: 350,
        description:
          "Email notifications are queued rather than sent inline, keeping slow I/O out of the request path.",
        details: ["Laravel queued notifications", "Asynchronous — drawn as a dashed relationship"],
      },
      {
        id: "dbtx",
        label: "DB transaction",
        sublabel: "atomic unit",
        kind: "service",
        layer: "transaction",
        x: 380,
        y: 450,
        description:
          "Every balance change happens inside a single database transaction: either all of it commits, or none of it does.",
        details: ["BEGIN … COMMIT / ROLLBACK", "Ordered row-level locks", "Retried when MySQL reports a deadlock"],
      },
      {
        id: "accounts",
        label: "Account records",
        sublabel: "row-level locks",
        kind: "data",
        layer: "data",
        x: 200,
        y: 550,
        description:
          "Account rows involved in a transfer are locked with SELECT … FOR UPDATE, always in the same order, before balances are read and changed.",
        details: ["MySQL 8.4 (Docker environment)", "SELECT … FOR UPDATE", "Consistent lock ordering"],
      },
      {
        id: "idem",
        label: "Idempotency keys",
        sublabel: "unique constraint",
        kind: "data",
        layer: "data",
        x: 560,
        y: 550,
        description:
          "Client-supplied idempotency keys are protected by a database uniqueness constraint. A repeated key follows a replay contract instead of creating a second transfer.",
        details: ["Uniqueness enforced by the database, not only in code", "Idempotent replay contract"],
      },
    ],
    edges: [
      { from: "client", to: "api" },
      { from: "api", to: "ratelimit" },
      { from: "api", to: "auth" },
      { from: "api", to: "validation" },
      { from: "validation", to: "transfer" },
      { from: "transfer", to: "notify", async: true },
      { from: "transfer", to: "dbtx" },
      { from: "transfer", to: "idem" },
      { from: "dbtx", to: "accounts" },
    ],
  },

  flow: [
    {
      id: "receive",
      title: "Receive transfer request",
      summary: "An authenticated request arrives at the API.",
      detail:
        "The request passes through routing, Sanctum authentication and route-specific rate limiting before any business logic runs.",
      nodes: ["client", "api", "auth", "ratelimit"],
    },
    {
      id: "validate",
      title: "Validate the request",
      summary: "Reject malformed input at the boundary.",
      detail:
        "Form Request validation checks the payload, including Luhn check-digit validation. Invalid requests fail fast — no transaction is opened and no row is locked.",
      nodes: ["validation"],
    },
    {
      id: "idempotency",
      title: "Verify the idempotency key",
      summary: "Has this exact request been seen before?",
      detail:
        "The client-supplied key is checked against stored keys. Because uniqueness is enforced by a database constraint, two concurrent attempts with the same key cannot both succeed; a repeat follows the replay contract.",
      nodes: ["transfer", "idem"],
      snippet: "-- illustrative\nUNIQUE KEY (idempotency_key)\n-- duplicate insert → constraint violation → replay",
    },
    {
      id: "begin",
      title: "Begin database transaction",
      summary: "Open one atomic unit of work.",
      detail:
        "From here on, every change belongs to a single transaction. Nothing is visible to other transactions until it commits.",
      nodes: ["transfer", "dbtx"],
      snippet: "START TRANSACTION;",
    },
    {
      id: "lock",
      title: "Lock account rows in a consistent order",
      summary: "Serialize competing transfers on the same accounts.",
      detail:
        "Both account rows are locked with SELECT … FOR UPDATE, always in the same order. Two transfers touching the same pair of accounts then queue behind each other instead of locking in opposite orders and deadlocking.",
      nodes: ["dbtx", "accounts"],
      snippet: "SELECT id, balance\n  FROM accounts\n WHERE id IN (:a, :b)\n ORDER BY id\n   FOR UPDATE;",
    },
    {
      id: "balance",
      title: "Check available balance",
      summary: "Read balances only after the locks are held.",
      detail:
        "Because the rows are locked, the balance read here cannot be changed by another transaction before this one finishes — the check and the update see the same state.",
      nodes: ["transfer", "accounts"],
    },
    {
      id: "calculate",
      title: "Calculate with BCMath",
      summary: "Exact decimal arithmetic, no floats.",
      detail:
        "New balances are computed with BCMath on decimal strings, so values like 0.1 + 0.2 behave exactly as money should.",
      nodes: ["transfer"],
      snippet: "// illustrative\n$from = bcsub($fromBalance, $amount, $scale);\n$to   = bcadd($toBalance,   $amount, $scale);",
    },
    {
      id: "apply",
      title: "Apply the transfer",
      summary: "Write both balance changes.",
      detail:
        "The debit and the credit are written inside the same transaction. On their own, neither is visible to anyone else.",
      nodes: ["dbtx", "accounts"],
    },
    {
      id: "commit",
      title: "Commit",
      summary: "Make every change durable at once.",
      detail:
        "Commit releases the locks and publishes both balance changes atomically. A waiting transfer on the same accounts can now proceed.",
      nodes: ["dbtx"],
      snippet: "COMMIT;",
    },
    {
      id: "recover",
      title: "Retry or roll back",
      summary: "Failure leaves no partial state.",
      detail:
        "If anything fails, the transaction rolls back and no balance changes. When MySQL reports a deadlock, the operation is retried rather than surfaced immediately as an error.",
      nodes: ["dbtx", "transfer"],
      snippet: "ROLLBACK;\n-- deadlock (MySQL error 1213) → retry\n-- otherwise → return an error, state unchanged",
    },
  ],

  flowModes: [
    {
      id: "transfer",
      label: "Transfer",
      description:
        "A transfer request passes authentication and validation, reaches the transfer logic, and is applied inside one database transaction that locks and updates the account rows.",
      path: ["client", "api", "validation", "transfer", "dbtx", "accounts"],
      primary: true,
    },
    {
      id: "replay",
      label: "Idempotent replay",
      description:
        "A retried request carries the same idempotency key. The database uniqueness constraint resolves it as a replay instead of a second transfer.",
      path: ["client", "api", "validation", "transfer", "idem"],
      primary: true,
    },
    {
      id: "notify",
      label: "Notification",
      description:
        "Transfers can trigger email notifications. They are handed to a queue rather than sent inside the request.",
      path: ["client", "api", "validation", "transfer", "notify"],
      primary: true,
    },
    {
      id: "auth",
      label: "Authentication",
      description: "Every API request is authenticated with Laravel Sanctum before it reaches any business logic.",
      path: ["client", "api", "auth"],
      primary: false,
    },
    {
      id: "ratelimit",
      label: "Rate limiting",
      description: "Route-specific rate limits are enforced at the HTTP layer, before validation runs.",
      path: ["client", "api", "ratelimit"],
      primary: false,
    },
  ],

  decisions: [
    {
      id: "concurrency",
      problem: "Concurrent transfers",
      risk: "Two requests may attempt to modify the same account balance simultaneously.",
      decision: "Use database transactions and ordered row-level locking.",
      why: "Helps prevent conflicting updates and preserves account consistency.",
    },
    {
      id: "duplicates",
      problem: "Duplicate requests",
      risk: "A client may retry a request after a timeout, potentially attempting the same transfer again.",
      decision: "Use idempotency keys with database uniqueness enforcement and a replay contract.",
      why: "Makes retries safer and reduces the risk of duplicate operations.",
    },
    {
      id: "precision",
      problem: "Monetary precision",
      risk: "Floating-point arithmetic is unsuitable for exact monetary calculations.",
      decision: "Use BCMath.",
      why: "Avoids relying on imprecise binary floating-point representation for money.",
    },
    {
      id: "deadlocks",
      problem: "Deadlocks",
      risk: "Concurrent transactions may compete for resources.",
      decision: "Use consistent lock ordering and deadlock retry handling.",
      why: "Improves the reliability of concurrent operations.",
    },
    {
      id: "regressions",
      problem: "Regression risk",
      risk: "Changes to transfer logic may break existing behavior.",
      decision: "Maintain a PHPUnit feature test suite with more than 130 tests.",
      why: "Makes critical application behavior easier to validate as the system evolves.",
    },
  ],

  planned: [
    {
      title: "Double-entry ledger",
      body: "Model every movement as balanced debit and credit entries, so balances can be derived and audited from an append-only history.",
    },
  ],

  testing: {
    headline: { value: "130+", label: "PHPUnit feature tests" },
    areas: [
      { title: "Transfer behavior", body: "Successful transfers, insufficient balances and the effect on both accounts." },
      { title: "Validation", body: "Form Request rules reject malformed and invalid input before it reaches the transfer logic." },
      { title: "Authentication", body: "Protected endpoints require an authenticated user acting on their own accounts." },
      { title: "Idempotency", body: "Repeating a request with the same key follows the replay contract instead of moving money twice." },
      { title: "Database behavior", body: "Feature tests exercise the application against the database, including transactional behavior." },
    ],
    environment: [
      "Multi-stage Dockerfile",
      "Docker Compose: Apache, PHP 8.2, MySQL 8.4",
      "Container health checks",
      "Fresh-clone setup designed to run with a single command",
    ],
    note: "No coverage percentage is published — the suite is described by what it exercises, not by a number.",
  },
};

export const bankingSystem: Project = {
  slug: "banking-system",
  name: "Banking System",
  category: "Collaborative · data modeling",
  status: "IN PROGRESS",
  summary:
    "A collaborative banking-system project focused on modeling the structure of banking operations and the relationships between financial entities.",
  stack: ["Relational modeling", "MySQL", "SQL"],
  repoUrl: null,
  /** Set this once a public project URL exists. */
  projectUrl: null,
  collaborative: true,
  note: "Currently in the database design stage.",
};
