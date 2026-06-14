import { useEffect, useState, useCallback } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import AppShell from "../components/AppShell";
import DemandChart from "../components/DemandChart";
import Skeleton from "../components/Skeleton";
import { ErrorState, EmptyState } from "../components/StateViews";
import { getDemand } from "../services/api";

export default function DemandDetail() {
  const { sku } = useParams();
  const [params, setParams] = useSearchParams();
  const store = params.get("store") || "";
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("all");

  const load = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const res = await getDemand(sku, store || undefined);
      setData(res);
      setStatus("ready");
    } catch (err) {
      setError(err.message);
      setStatus(err.status === 404 ? "empty" : "error");
    }
  }, [sku, store]);

  useEffect(() => {
    load();
  }, [load]);

  const points = (() => {
    if (!data) return [];
    if (period === "all") return data.points;
    const n = period === "12w" ? 12 : 24;
    return data.points.slice(-n);
  })();

  return (
    <AppShell
      title={
        <span className="flex items-center gap-2">
          <Link to="/dashboard" className="hover:opacity-70" aria-label="Back to dashboard">
            <Icon icon="lucide:arrow-left" className="w-4.5 h-4.5" style={{ color: "var(--text-2)", width: 18, height: 18 }} />
          </Link>
          <span className="truncate">{sku}</span>
        </span>
      }
    >
      {status === "loading" ? (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2"><Skeleton variant="rect" h={360} className="rounded-[var(--radius)]" /></div>
          <Skeleton variant="rect" h={360} className="rounded-[var(--radius)]" />
        </div>
      ) : status === "error" ? (
        <ErrorState message={error} onRetry={load} />
      ) : status === "empty" ? (
        <EmptyState icon="lucide:search-x" title="No history for that SKU" hint="We couldn't find weekly sales for this product." action={<Link to="/dashboard" className="btn-secondary text-sm h-9 px-4 inline-flex items-center">Back to watchlist</Link>} />
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* chart */}
          <div className="lg:col-span-2 card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div className="min-w-0">
                <div className="mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-2)" }}>
                  {data.category} · {data.storeId === "all" ? "All stores" : data.storeId}
                </div>
                <h2 className="text-lg font-semibold tracking-tight mt-0.5" style={{ color: "var(--text-1)" }}>
                  Recorded versus corrected demand
                </h2>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-[var(--radius)]" style={{ background: "var(--surface-2)" }}>
                {[["12w", "12w"], ["24w", "24w"], ["all", "All"]].map(([k, label]) => (
                  <button
                    key={k}
                    onClick={() => setPeriod(k)}
                    className="text-xs h-7 px-3 rounded-[10px] transition-colors"
                    style={period === k ? { background: "var(--surface)", color: "var(--text-1)", boxShadow: "0 1px 2px rgba(0,0,0,0.06)" } : { color: "var(--text-2)" }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <DemandChart points={points} animate height={300} />

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
              <Metric label="Lost units recovered" value={data.recoveredUnits} accent="var(--brand)" />
              <Metric label="Stockout weeks" value={data.stockoutWeeks} accent="#d97706" />
              <Metric label="Weeks of history" value={data.points.length} />
            </div>
          </div>

          {/* context inputs */}
          <div className="card p-6 h-fit">
            <h3 className="text-sm font-semibold tracking-tight mb-4" style={{ color: "var(--text-1)" }}>
              Contextual signal inputs
            </h3>
            <dl className="space-y-3">
              <Row label="Latest unit price" value={`$${data.latest.unitPrice.toFixed(2)}`} />
              <Row
                label="On promotion"
                value={
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: data.latest.onPromotion ? "var(--accent)" : "var(--hairline-strong)" }} />
                    {data.latest.onPromotion ? "Yes" : "No"}
                  </span>
                }
              />
              <Row label="Stock on hand" value={`${data.latest.stockOnHand} units`} />
            </dl>

            <div className="mt-6 pt-5" style={{ borderTop: "1px solid var(--hairline)" }}>
              <div className="mono text-[11px] uppercase tracking-[0.18em] mb-3" style={{ color: "var(--text-2)" }}>
                Elasticity
              </div>
              {data.elasticityTag ? (
                <div className="flex items-center justify-between">
                  <span className="pill text-xs">{data.elasticityTag}</span>
                  <span className="text-sm tabular-nums" style={{ color: "var(--text-1)" }}>
                    e = {data.elasticity}
                  </span>
                </div>
              ) : (
                <p className="text-sm" style={{ color: "var(--text-2)" }}>Not yet computed for this SKU.</p>
              )}
              {data.promoLift != null && (
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span style={{ color: "var(--text-2)" }}>Promo lift</span>
                  <span className="tabular-nums" style={{ color: "var(--text-1)" }}>
                    {data.promoLift > 0 ? "+" : ""}{Math.round(data.promoLift * 100)}%
                  </span>
                </div>
              )}
            </div>

            <Link to="/buy-recommendations" className="btn-secondary w-full mt-6 text-sm inline-flex items-center justify-center gap-1.5">
              <Icon icon="lucide:shopping-cart" className="w-4 h-4" />
              See buy recommendation
            </Link>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function Metric({ label, value, accent }) {
  return (
    <div className="rounded-[var(--radius)] p-4" style={{ background: "var(--surface-2)" }}>
      <div className="text-2xl font-semibold tabular-nums" style={{ color: accent || "var(--text-1)" }}>{value}</div>
      <div className="mono text-[10px] uppercase tracking-[0.16em] mt-1" style={{ color: "var(--text-2)" }}>{label}</div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <dt style={{ color: "var(--text-2)" }}>{label}</dt>
      <dd className="font-medium tabular-nums" style={{ color: "var(--text-1)" }}>{value}</dd>
    </div>
  );
}