/**
 * Card visual for Ledgerline: one transfer between two locked rows, wrapped
 * in a transaction boundary. Animates on card hover (CSS only).
 */
export function TransferGlyph() {
  return (
    <svg viewBox="0 0 420 270" className="h-auto w-full" role="img" aria-labelledby="tg-title">
      <title id="tg-title">A transfer between two locked account rows inside one database transaction</title>
      <defs>
        <marker id="tg-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" className="fill-accent" />
        </marker>
      </defs>

      {/* transaction boundary */}
      <rect x="20.5" y="34.5" width="379" height="196" rx="12" fill="none" className="stroke-line-strong" strokeDasharray="4 5" />
      <text x="36" y="28" className="fill-muted font-mono text-[10px] tracking-[0.14em]">START TRANSACTION</text>
      <text x="384" y="250" textAnchor="end" className="fill-muted font-mono text-[10px] tracking-[0.14em] transition-colors duration-300 group-hover:fill-accent">COMMIT</text>

      {/* idempotency check */}
      <g>
        <rect x="44" y="54" width="148" height="26" rx="13" className="fill-surface-2 stroke-line" />
        <circle cx="60" cy="67" r="4" className="fill-accent" />
        <text x="72" y="71" className="fill-muted font-mono text-[10px] tracking-[0.06em]">idempotency key ✓</text>
      </g>

      {/* rows */}
      {[
        { y: 104, id: "A", note: "− amount" },
        { y: 164, id: "B", note: "+ amount" },
      ].map((r) => (
        <g key={r.id}>
          <rect x="44" y={r.y} width="196" height="40" rx="7" className="fill-surface stroke-line-strong" />
          <text x="60" y={r.y + 24} className="fill-fg font-mono text-[11px] tracking-[0.1em]">ACCOUNT · {r.id}</text>
          <text x="226" y={r.y + 24} textAnchor="end" className="fill-muted font-mono text-[10.5px]">{r.note}</text>
          {/* lock */}
          <g transform={`translate(258 ${r.y + 9})`}>
            <rect x="0" y="9" width="18" height="13" rx="2.5" className="fill-none stroke-accent" strokeWidth="1.4" />
            <path d="M4,9 V6 a5,5 0 0 1 10,0 V9" fill="none" className="stroke-accent" strokeWidth="1.4" />
          </g>
          <text x="286" y={r.y + 24} className="fill-muted font-mono text-[10px] tracking-[0.08em]">FOR UPDATE</text>
        </g>
      ))}

      {/* movement */}
      <path d="M142,146 L142,162" className="stroke-accent" strokeWidth="1.5" markerEnd="url(#tg-arrow)" />
      <path
        d="M142,146 L142,162"
        className="stroke-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100 flow-dash"
        strokeWidth="1.5"
        strokeDasharray="2 4"
      />
      <text x="152" y="158" className="fill-accent font-mono text-[10px]">bcmath</text>
    </svg>
  );
}
