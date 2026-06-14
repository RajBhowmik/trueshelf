import { useEffect, useState, useCallback } from "react";
import { Icon } from "@iconify/react";
import AppShell from "../components/AppShell";
import Skeleton from "../components/Skeleton";
import { ErrorState, EmptyState } from "../components/StateViews";
import { getPromos } from "../services/api";

const TAG_COLOR = {
  "Highly elastic": "#dc2626",
  Elastic: "#d97706",
  Moderate: "var(--accent)",
  Inelastic: "#16a34a",
};

export default function Promos() {
  const [data, setData] = useState({ tags: [], categories: [] });
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [category, setCategory] = useState("all");

  const load = useCallback(async (cat) => {
    setStatus("loading");
    setError("");
    try {
      const res = await getPromos(cat === "all" ? {} : { category: cat });
      setData(res);
      setStatus("ready");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load(category);
  }, [load, category]);

  const maxLift = Math.max(...data.tags.map((t) => Math.max(t.promoLift, t.liftActual)), 0.1);

  return (
    <AppShell title="Promo lift and elasticity">
      {/* filter chips */}
      <div className="flex items-center gap-2 flex-wrap mb-5">
        <button onClick={() => setCategory("all")} className="pill text-xs h-8 px-3.5" style={category === "all" ? { background: "var(--brand)", color: "#fff", borderColor: "var(--brand)" } : undefined}>
          All categories
        </button>
        {(data.categories || []).map((c) => (
          <button key={c} onClick={() => setCategory(c)} className="pill text-xs h-8 px-3.5" style={category === c ? { background: "var(--brand)", color: "#fff", borderColor: "var(--brand)" } : undefined}>
            {c}
          </button>
        ))}
      </div>

      {status === "loading" ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} variant="rect" h={150} className="rounded-[var(--radius)]" />)}
        </div>
      ) : status === "error" ? (
        <ErrorState message={error} onRetry={() => load(category)} />
      ) : data.tags.length === 0 ? (
        <EmptyState icon="lucide:tag" title="No elasticity tags yet" hint="Recompute the analytics pipeline from the dashboard to tag SKUs." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.tags.map((t) => (
            <div key={t.id} className="card p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate" style={{ color: "var(--text-1)" }}>{t.productId}</div>
                  <div className="mono text-[11px]" style={{ color: "var(--text-2)" }}>{t.category}</div>
                </div>
                <span className="inline-flex items-center gap-1.5 pill text-[11px] shrink-0" style={{ color: TAG_COLOR[t.tag] }}>
                  <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: TAG_COLOR[t.tag] }} />
                  {t.tag}
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tabular-nums" style={{ color: "var(--text-1)" }}>{t.elasticity}</span>
                <span className="mono text-[10px] uppercase tracking-[0.16em]" style={{ color: "var(--text-2)" }}>price elasticity</span>
              </div>

              {/* lift actuals vs estimate */}
              <div className="mt-4 space-y-2">
                <LiftBar label="Estimated lift" value={t.promoLift} max={maxLift} color="var(--hairline-strong)" />
                <LiftBar label="Actual lift" value={t.liftActual} max={maxLift} color="var(--accent)" />
              </div>
            </div>
          ))}
        </div>
      )}

      {status === "ready" && data.tags.length > 0 && (
        <p className="mt-6 text-xs mono uppercase tracking-[0.16em] flex items-center gap-1.5" style={{ color: "var(--text-2)" }}>
          <Icon icon="lucide:info" className="w-3.5 h-3.5" />
          Elasticity from log-log price regression · lift from promo versus non-promo weeks
        </p>
      )}
    </AppShell>
  );
}

function LiftBar({ label, value, max, color }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span style={{ color: "var(--text-2)" }}>{label}</span>
        <span className="tabular-nums" style={{ color: "var(--text-1)" }}>{value > 0 ? "+" : ""}{Math.round(value * 100)}%</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--surface-2)" }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}