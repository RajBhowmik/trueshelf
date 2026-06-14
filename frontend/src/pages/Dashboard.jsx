import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import AppShell from "../components/AppShell";
import Skeleton from "../components/Skeleton";
import Sparkline from "../components/Sparkline";
import StatCounter from "../components/StatCounter";
import { ErrorState, EmptyState } from "../components/StateViews";
import { getAccuracy, recomputeAccuracy } from "../services/api";
import { useToast } from "../components/Toast";

// deterministic faux sparkline from a numeric seed for visual texture
function spark(seed, drift) {
  const out = [];
  let v = 50 + (seed % 30);
  for (let i = 0; i < 8; i++) {
    v += Math.sin(seed + i) * 6 + (drift ? i * 1.5 : 0);
    out.push(Math.max(5, v));
  }
  return out;
}

function statusStyle(status) {
  if (status === "critical") return { color: "#dc2626", dot: "#dc2626", label: "Critical" };
  if (status === "drifting") return { color: "#d97706", dot: "#d97706", label: "Drifting" };
  return { color: "var(--text-2)", dot: "#16a34a", label: "Stable" };
}

export default function Dashboard() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | error | ready
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [recomputing, setRecomputing] = useState(false);

  const load = useCallback(async (f) => {
    setStatus("loading");
    setError("");
    try {
      const res = await getAccuracy(f === "all" ? undefined : f);
      setData(res);
      setStatus("ready");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load(filter);
  }, [load, filter]);

  async function onRecompute() {
    setRecomputing(true);
    try {
      const r = await recomputeAccuracy();
      toast(
        r.alertsQueued
          ? `Recomputed. ${r.alertsQueued} critical SKU alert${r.alertsQueued === 1 ? "" : "s"} queued.`
          : "Accuracy recomputed for this cycle."
      );
      await load(filter);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setRecomputing(false);
    }
  }

  const kpis = data?.kpis;
  const metrics = data?.metrics || [];

  return (
    <AppShell
      title="Forecast accuracy and drift"
      action={
        <button onClick={onRecompute} className="btn-secondary text-sm h-9 px-3.5 inline-flex items-center gap-1.5" disabled={recomputing}>
          {recomputing ? (
            <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
          ) : (
            <Icon icon="lucide:refresh-cw" className="w-4 h-4" />
          )}
          Recompute
        </button>
      }
    >
      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {status === "loading" && !data ? (
          [0, 1, 2].map((i) => <Skeleton key={i} variant="rect" h={104} className="rounded-[var(--radius)]" />)
        ) : (
          <>
            <KpiCard icon="lucide:eye" label="SKUs on watch" value={kpis?.onWatch ?? 0} accent="#d97706" />
            <KpiCard icon="lucide:package-plus" label="Recovered lost units" value={kpis?.recoveredUnits ?? 0} accent="var(--brand)" />
            <KpiCard icon="lucide:target" label="Avg accuracy" value={kpis?.avgAccuracy ?? 0} suffix="%" accent="var(--accent)" />
          </>
        )}
      </div>

      {/* filter chips */}
      <div className="mt-8 flex items-center gap-2 flex-wrap">
        {[
          ["all", "All SKUs"],
          ["critical", "Critical"],
          ["drifting", "Drifting"],
          ["stable", "Stable"],
        ].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className="pill text-xs h-8 px-3.5 transition-colors"
            style={
              filter === k
                ? { background: "var(--brand)", color: "#fff", borderColor: "var(--brand)" }
                : undefined
            }
          >
            {label}
          </button>
        ))}
      </div>

      {/* watchlist */}
      <div className="mt-4">
        {status === "loading" ? (
          <div className="card p-0 overflow-hidden">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4" style={{ borderBottom: "1px solid var(--hairline)" }}>
                <Skeleton variant="text" w={140} />
                <Skeleton variant="text" w={70} className="ml-auto" />
                <Skeleton variant="rect" w={92} h={28} />
              </div>
            ))}
          </div>
        ) : status === "error" ? (
          <ErrorState message={error} onRetry={() => load(filter)} />
        ) : metrics.length === 0 ? (
          <EmptyState
            icon="lucide:shield-check"
            title="No drift this cycle"
            hint={filter === "all" ? "Every SKU is tracking within threshold." : "No SKUs match this status right now."}
          />
        ) : (
          <Watchlist metrics={metrics} />
        )}
      </div>
    </AppShell>
  );
}

function KpiCard({ icon, label, value, suffix, accent }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <span className="mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-2)" }}>{label}</span>
        <Icon icon={icon} className="w-4.5 h-4.5" style={{ color: accent, width: 18, height: 18 }} />
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <StatCounter value={value} suffix={suffix || ""} className="text-3xl font-semibold tabular-nums" />
      </div>
    </div>
  );
}

function Watchlist({ metrics }) {
  return (
    <div className="card p-0 overflow-hidden">
      {/* header (desktop) */}
      <div
        className="hidden md:grid px-5 py-3 text-[11px] uppercase tracking-[0.14em] mono"
        style={{ gridTemplateColumns: "1.4fr 0.8fr 0.8fr 0.9fr 1fr 0.9fr", color: "var(--text-2)", borderBottom: "1px solid var(--hairline)" }}
      >
        <span>SKU · store</span>
        <span className="text-right">Accuracy</span>
        <span className="text-right">Bias</span>
        <span className="text-right">Drift Δ</span>
        <span>Trend</span>
        <span className="text-right">Status</span>
      </div>

      {metrics.map((m) => {
        const s = statusStyle(m.status);
        const accuracy = Math.max(0, 100 - m.mape);
        return (
          <Link
            key={m.id}
            to={`/demand/${encodeURIComponent(m.productId)}?store=${encodeURIComponent(m.storeId)}`}
            className="grid md:grid-cols-[1.4fr_0.8fr_0.8fr_0.9fr_1fr_0.9fr] grid-cols-2 gap-y-1 items-center px-5 py-4 transition-colors hover:bg-[color:var(--surface-2)]"
            style={{ borderBottom: "1px solid var(--hairline)" }}
          >
            <div className="min-w-0 col-span-2 md:col-span-1">
              <div className="text-sm font-medium truncate" style={{ color: "var(--text-1)" }}>{m.productId}</div>
              <div className="mono text-[11px]" style={{ color: "var(--text-2)" }}>{m.storeId}</div>
            </div>
            <div className="text-sm tabular-nums md:text-right" style={{ color: "var(--text-1)" }}>
              <span className="md:hidden mono text-[10px] uppercase mr-1" style={{ color: "var(--text-2)" }}>acc</span>
              {accuracy.toFixed(0)}%
            </div>
            <div className="text-sm tabular-nums md:text-right" style={{ color: m.bias < -5 ? "#d97706" : "var(--text-2)" }}>
              <span className="md:hidden mono text-[10px] uppercase mr-1" style={{ color: "var(--text-2)" }}>bias</span>
              {m.bias > 0 ? "+" : ""}{m.bias}%
            </div>
            <div className="text-sm tabular-nums md:text-right" style={{ color: m.driftDelta > 5 ? "#d97706" : "var(--text-2)" }}>
              <span className="md:hidden mono text-[10px] uppercase mr-1" style={{ color: "var(--text-2)" }}>drift</span>
              {m.driftDelta > 0 ? "+" : ""}{m.driftDelta}
            </div>
            <div className="hidden md:block">
              <Sparkline values={spark(m.productId.length + m.storeId.length, m.status !== "stable")} drift={m.status !== "stable"} />
            </div>
            <div className="md:text-right col-span-2 md:col-span-1 mt-1 md:mt-0">
              <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: s.color }}>
                <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
                {s.label}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}