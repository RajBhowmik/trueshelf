import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Twin-line demand chart. Renders the muted grey "POS recorded" line, a shaded
 * stockout band over censored weeks, and the teal "TrueShelf corrected" line.
 * When `animate` is true the lines draw in sequence on first view.
 * Honors prefers-reduced-motion (renders final state instantly).
 *
 * points: [{ week, recorded, corrected, stockout }]
 */
export default function DemandChart({ points, animate = false, height = 280, showLegend = true }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [drawn, setDrawn] = useState(!animate || reduce);

  useEffect(() => {
    if (!animate || reduce) {
      setDrawn(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setDrawn(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    // failsafe: draw after 1.2s no matter what
    const t = setTimeout(() => setDrawn(true), 1200);
    return () => {
      obs.disconnect();
      clearTimeout(t);
    };
  }, [animate, reduce]);

  const W = 640;
  const H = height;
  const padX = 14;
  const padY = 18;

  const geom = useMemo(() => {
    if (!points || !points.length) return null;
    const maxV = Math.max(...points.map((p) => Math.max(p.recorded, p.corrected)), 1);
    const n = points.length;
    const x = (i) => padX + (i / Math.max(1, n - 1)) * (W - padX * 2);
    const y = (v) => H - padY - (v / maxV) * (H - padY * 2);

    const recPath = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.recorded).toFixed(1)}`).join(" ");
    const corPath = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.corrected).toFixed(1)}`).join(" ");

    // stockout bands (contiguous runs)
    const bands = [];
    let start = null;
    points.forEach((p, i) => {
      if (p.stockout && start === null) start = i;
      if ((!p.stockout || i === n - 1) && start !== null) {
        const end = p.stockout ? i : i - 1;
        bands.push({ x1: x(Math.max(0, start - 0.5)), x2: x(Math.min(n - 1, end + 0.5)) });
        start = null;
      }
    });

    return { x, y, recPath, corPath, bands, maxV, n };
  }, [points, H]);

  if (!geom) {
    return (
      <div
        className="flex items-center justify-center text-sm"
        style={{ height, color: "var(--text-2)" }}
      >
        No demand series available.
      </div>
    );
  }

  return (
    <div ref={ref} className="w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height={H}
        preserveAspectRatio="none"
        role="img"
        aria-label="Recorded versus corrected demand over time"
      >
        {/* gridlines */}
        {[0.25, 0.5, 0.75].map((g) => (
          <line
            key={g}
            x1={padX}
            x2={W - padX}
            y1={padY + g * (H - padY * 2)}
            y2={padY + g * (H - padY * 2)}
            stroke="var(--hairline)"
            strokeWidth="1"
          />
        ))}

        {/* stockout bands */}
        {geom.bands.map((b, i) => (
          <rect
            key={i}
            x={b.x1}
            y={padY}
            width={Math.max(0, b.x2 - b.x1)}
            height={H - padY * 2}
            fill="#d97706"
            opacity={drawn ? 0.1 : 0}
            style={{ transition: "opacity 500ms cubic-bezier(0.2,0,0,1) 700ms" }}
          />
        ))}

        {/* recorded (grey) line — draws first */}
        <path
          d={geom.recPath}
          fill="none"
          stroke="#9ca3af"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          pathLength="1"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: drawn ? 0 : 1,
            transition: "stroke-dashoffset 700ms cubic-bezier(0.2,0,0,1)",
          }}
        />

        {/* corrected (teal) line — draws after band */}
        <path
          d={geom.corPath}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          pathLength="1"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: drawn ? 0 : 1,
            transition: "stroke-dashoffset 900ms cubic-bezier(0.2,0,0,1) 900ms",
          }}
        />
      </svg>

      {showLegend && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-3">
          <Legend color="#9ca3af" label="POS recorded" />
          <Legend color="var(--accent)" label="TrueShelf corrected" />
          <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: "var(--text-2)" }}>
            <span className="inline-block w-3 h-3 rounded-[3px]" style={{ background: "#d97706", opacity: 0.2 }} />
            Stockout window
          </span>
        </div>
      )}
    </div>
  );
}

function Legend({ color, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: "var(--text-2)" }}>
      <span className="inline-block w-4 h-[2px] rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}