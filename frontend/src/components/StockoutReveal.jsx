import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react";
import NumberTicker from "./effects/NumberTicker";
import DemandChart from "./DemandChart";

// Illustrative marketing demo — a continuously-running simulation of the
// stockout reveal. NOT real backend data (clearly a hero animation): the series
// loops every few seconds so the hero feels alive.
const SERIES = [
  { week: "W1", recorded: 42, corrected: 42, stockout: false },
  { week: "W2", recorded: 51, corrected: 51, stockout: false },
  { week: "W3", recorded: 58, corrected: 58, stockout: false },
  { week: "W4", recorded: 63, corrected: 63, stockout: false },
  { week: "W5", recorded: 47, corrected: 88, stockout: true },
  { week: "W6", recorded: 12, corrected: 104, stockout: true },
  { week: "W7", recorded: 9, corrected: 112, stockout: true },
  { week: "W8", recorded: 38, corrected: 96, stockout: true },
  { week: "W9", recorded: 71, corrected: 79, stockout: false },
  { week: "W10", recorded: 74, corrected: 74, stockout: false },
  { week: "W11", recorded: 69, corrected: 69, stockout: false },
  { week: "W12", recorded: 77, corrected: 81, stockout: false },
];

const RECOVERED = SERIES.reduce((a, p) => a + (p.corrected - p.recorded), 0);

export default function StockoutReveal() {
  const reduce = useReducedMotion();
  const [cycle, setCycle] = useState(0);

  // Loop the line-draw every ~5.5s so the hero stays alive (skip when reduced).
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setCycle((c) => c + 1), 5500);
    return () => clearInterval(t);
  }, [reduce]);

  return (
    <div className="card relative overflow-hidden p-5 sm:p-6" style={{ borderColor: "var(--hairline-strong)" }}>
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="mono text-[10px] uppercase tracking-[0.22em]" style={{ color: "var(--text-2)" }}>
            Live signal · PT-Drill-18V · STR-204
          </div>
          <div className="text-sm font-medium mt-0.5 truncate" style={{ color: "var(--text-1)" }}>
            Recorded sales versus reconstructed demand
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 pill text-[11px] shrink-0">
          <span className="relative flex h-2 w-2">
            {!reduce && (
              <span
                className="absolute inline-flex h-full w-full rounded-full opacity-70 animate-ping"
                style={{ background: "var(--accent)" }}
              />
            )}
            <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: "var(--accent)" }} />
          </span>
          Live
        </span>
      </div>

      <DemandChart key={cycle} points={SERIES} animate height={240} />

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-[var(--radius)] p-4" style={{ background: "var(--surface-2)" }}>
          <div className="flex items-baseline gap-1.5">
            <NumberTicker
              key={`rec-${cycle}`}
              value={RECOVERED}
              className="text-3xl font-semibold tabular-nums"
            />
            <span className="text-sm" style={{ color: "var(--text-2)" }}>units</span>
          </div>
          <div className="mono text-[10px] uppercase tracking-[0.18em] mt-1" style={{ color: "var(--text-2)" }}>
            Lost units recovered
          </div>
        </div>
        <div className="rounded-[var(--radius)] p-4" style={{ background: "var(--surface-2)" }}>
          <div className="flex items-center gap-1.5">
            <Icon icon="lucide:trending-up" className="w-5 h-5" style={{ color: "var(--accent)" }} />
            <span className="text-3xl font-semibold tabular-nums" style={{ color: "var(--text-1)" }}>4</span>
          </div>
          <div className="mono text-[10px] uppercase tracking-[0.18em] mt-1" style={{ color: "var(--text-2)" }}>
            Stockout weeks corrected
          </div>
        </div>
      </div>
    </div>
  );
}