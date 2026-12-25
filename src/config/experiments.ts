import type { Experiment } from "@/types";

/**
 * Engineering lab data.
 *
 * Add real measurements to `results` once they are collected; the UI renders
 * them automatically and switches the empty state off. Never add estimates.
 *
 * Example once measured:
 *   results: [{ label: "p95 latency", value: "…", unit: "ms", context: "50 VUs, 2 min" }]
 */
export const experiments: Experiment[] = [
  {
    id: "index-selection",
    index: "01",
    title: "Index Selection",
    category: "Index Design",
    status: "PLANNED",
    question:
      "When does an index improve a query, and when does its maintenance cost outweigh the benefit?",
    approach: [
      "Pick representative read queries and the writes that touch the same table.",
      "Capture query plans and timings without the candidate index.",
      "Add the index, repeat the reads, and measure the change in write cost.",
    ],
    tools: ["MySQL 8", "EXPLAIN ANALYZE"],
    metrics: ["Rows examined", "Query execution time", "Write latency with vs. without index"],
  },
  {
    id: "query-execution",
    index: "02",
    title: "Query Execution",
    category: "Query Optimization",
    status: "PLANNED",
    question: "What does the database actually do when executing a query?",
    approach: [
      "Run EXPLAIN ANALYZE on queries from a real project schema.",
      "Annotate each plan node: access type, estimated vs. actual rows, loops.",
      "Compare where estimates diverge from reality, and why.",
    ],
    tools: ["MySQL 8", "EXPLAIN ANALYZE"],
    metrics: ["Access type per table", "Estimated vs. actual rows", "Time per plan node"],
  },
  {
    id: "concurrent-transfers",
    index: "03",
    title: "Concurrent Transfers",
    category: "Concurrency",
    status: "PLANNED",
    question: "How do simultaneous transactions affect account consistency and locking behavior?",
    approach: [
      "Fire overlapping transfers against the same accounts in Ledgerline.",
      "Record lock waits, deadlocks and retries.",
      "Verify that the sum of balances is unchanged after every run.",
    ],
    tools: ["Ledgerline", "MySQL 8.4", "k6"],
    metrics: ["Lock wait time", "Deadlocks and retries", "Balance invariant holds (yes / no)"],
  },
  {
    id: "performance-testing",
    index: "04",
    title: "Performance Testing",
    category: "Performance Testing",
    status: "PLANNED",
    question: "How does an endpoint behave under increasing concurrent load?",
    approach: [
      "Define a ramping load profile against a single endpoint.",
      "Collect latency percentiles, throughput and errors at each stage.",
      "Correlate with database execution time and resource usage.",
    ],
    tools: ["k6", "MySQL 8.4", "Docker"],
    metrics: [
      "p50 latency",
      "p95 latency",
      "p99 latency",
      "Throughput",
      "Error rate",
      "Database execution time",
      "CPU usage",
      "Memory usage",
    ],
  },
];
