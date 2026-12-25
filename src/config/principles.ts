import type { Principle } from "@/types";

export const principles: Principle[] = [
  {
    id: "integrity",
    index: "A",
    name: "Data Integrity",
    title: "Correctness comes first.",
    description:
      "Financial operations, database relationships, and concurrent updates demand careful design. Data must remain consistent even when requests overlap or fail.",
    inPractice: [
      "Validate at the boundary, before a transaction is opened.",
      "Group related writes into one atomic transaction.",
      "Let the database enforce invariants — constraints, not just application checks.",
    ],
  },
  {
    id: "performance",
    index: "B",
    name: "Performance",
    title: "Understand before optimizing.",
    description:
      "Performance work starts with measurement. Query plans, execution time, locking behavior, and workload characteristics help identify where optimization actually matters.",
    inPractice: [
      "Read the query plan before adding an index.",
      "Measure under a realistic workload, not a single request.",
      "Treat locking and contention as performance concerns too.",
    ],
  },
  {
    id: "scalability",
    index: "C",
    name: "Scalability",
    title: "Design for change.",
    description:
      "Good architecture considers how components interact, where responsibilities belong, and how systems can evolve without becoming difficult to maintain.",
    inPractice: [
      "Keep each layer responsible for one kind of decision.",
      "Move slow, non-critical work off the request path.",
      "Make boundaries explicit so parts can change independently.",
    ],
  },
];
