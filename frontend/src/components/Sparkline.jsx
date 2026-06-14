import { useReducedMotion } from "framer-motion";

// Tiny inline sparkline with an optional pulsing amber dot when over threshold.
export default function Sparkline({ values = [], drift = false, width = 92, height = 28 }) {
  const reduce = useReducedMotion();
  if (!values.length) {
    return <div style={{ width, height }} />;
  }
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const x = (i) => (i / Math.max(1, values.length - 1)) * (width - 4) + 2;
  const y = (v) => height - 3 - ((v - min) / range) * (height - 6);
  const d = values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const lastX = x(values.length - 1);
  const lastY = y(values[values.length - 1]);

  return (
    <svg width={width} height={height} aria-hidden="true">
      <path d={d} fill="none" stroke={drift ? "#d97706" : "var(--accent)"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lastX} cy={lastY} r={drift ? 3 : 2.2} fill={drift ? "#d97706" : "var(--accent)"} />
      {drift && !reduce && (
        <circle cx={lastX} cy={lastY} r="3">
          <animate attributeName="r" values="3;7;3" dur="1.6s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.5;0;0.5" dur="1.6s" repeatCount="indefinite" />
          <set attributeName="fill" to="#d97706" />
        </circle>
      )}
    </svg>
  );
}