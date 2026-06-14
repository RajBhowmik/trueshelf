import { useEffect, useState, useCallback } from "react";
import { Icon } from "@iconify/react";
import AppShell from "../components/AppShell";
import Skeleton from "../components/Skeleton";
import { ErrorState, EmptyState } from "../components/StateViews";
import { getBuyRecommendations, recomputeBuy, updateRecommendation } from "../services/api";
import { useToast } from "../components/Toast";

const STATUS_STYLE = {
  pending: { label: "Pending", color: "var(--text-2)", dot: "var(--hairline-strong)" },
  approved: { label: "Approved", color: "#16a34a", dot: "#16a34a" },
  adjusted: { label: "Adjusted", color: "var(--accent)", dot: "var(--accent)" },
  skipped: { label: "Skipped", color: "#d97706", dot: "#d97706" },
};

export default function BuyRecommendations() {
  const toast = useToast();
  const [recs, setRecs] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null); // {id, qty}
  const [savingId, setSavingId] = useState(null);
  const [recomputing, setRecomputing] = useState(false);

  const load = useCallback(async (f) => {
    setStatus("loading");
    setError("");
    try {
      const res = await getBuyRecommendations(f === "all" ? {} : { status: f });
      setRecs(res.recommendations);
      setStatus("ready");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load(filter);
  }, [load, filter]);

  async function setStatusFor(id, newStatus) {
    setSavingId(id);
    try {
      const { recommendation } = await updateRecommendation(id, { status: newStatus });
      setRecs((rs) => rs.map((r) => (r.id === id ? recommendation : r)));
      toast(newStatus === "approved" ? "Recommendation approved." : `Marked ${newStatus}.`);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSavingId(null);
    }
  }

  async function saveAdjust(id) {
    const qty = Number(editing.qty);
    if (!Number.isFinite(qty) || qty < 0) {
      toast("Enter a quantity of zero or more.", "error");
      return;
    }
    setSavingId(id);
    try {
      const { recommendation } = await updateRecommendation(id, { recommendedQty: qty });
      setRecs((rs) => rs.map((r) => (r.id === id ? recommendation : r)));
      setEditing(null);
      toast("Quantity adjusted.");
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSavingId(null);
    }
  }

  async function onRecompute() {
    setRecomputing(true);
    try {
      await recomputeBuy();
      toast("Buy queue regenerated from corrected demand.");
      await load(filter);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setRecomputing(false);
    }
  }

  return (
    <AppShell
      title="Weekly buy queue"
      action={
        <button onClick={onRecompute} className="btn-secondary text-sm h-9 px-3.5 inline-flex items-center gap-1.5" disabled={recomputing}>
          {recomputing ? <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" /> : <Icon icon="lucide:refresh-cw" className="w-4 h-4" />}
          Regenerate
        </button>
      }
    >
      <div className="flex items-center gap-2 flex-wrap mb-4">
        {[["all", "All"], ["pending", "Pending"], ["approved", "Approved"], ["adjusted", "Adjusted"], ["skipped", "Skipped"]].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className="pill text-xs h-8 px-3.5"
            style={filter === k ? { background: "var(--brand)", color: "#fff", borderColor: "var(--brand)" } : undefined}
          >
            {label}
          </button>
        ))}
      </div>

      {status === "loading" ? (
        <div className="card p-0 overflow-hidden">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-4" style={{ borderBottom: "1px solid var(--hairline)" }}>
              <Skeleton variant="text" w={150} />
              <Skeleton variant="text" w={60} className="ml-auto" />
              <Skeleton variant="rect" w={120} h={32} />
            </div>
          ))}
        </div>
      ) : status === "error" ? (
        <ErrorState message={error} onRetry={() => load(filter)} />
      ) : recs.length === 0 ? (
        <EmptyState
          icon="lucide:shopping-cart"
          title="Nothing in the queue"
          hint={filter === "all" ? "Regenerate to build this cycle's recommendations from corrected demand." : "No recommendations match this status."}
          action={<button onClick={onRecompute} className="btn-primary text-sm h-9 px-4 inline-flex items-center">Regenerate queue</button>}
        />
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="hidden lg:grid px-5 py-3 mono text-[11px] uppercase tracking-[0.14em]" style={{ gridTemplateColumns: "1.5fr 0.8fr 0.8fr 0.8fr 0.9fr 1.4fr", color: "var(--text-2)", borderBottom: "1px solid var(--hairline)" }}>
            <span>SKU · store</span>
            <span className="text-right">Recommend</span>
            <span className="text-right">On hand</span>
            <span className="text-right">Lead</span>
            <span className="text-right">Conf.</span>
            <span className="text-right">Action</span>
          </div>

          {recs.map((r) => {
            const s = STATUS_STYLE[r.status] || STATUS_STYLE.pending;
            const isEditing = editing?.id === r.id;
            return (
              <div key={r.id} className="grid lg:grid-cols-[1.5fr_0.8fr_0.8fr_0.8fr_0.9fr_1.4fr] grid-cols-2 gap-y-2 items-center px-5 py-4" style={{ borderBottom: "1px solid var(--hairline)" }}>
                <div className="min-w-0 col-span-2 lg:col-span-1">
                  <div className="text-sm font-medium truncate" style={{ color: "var(--text-1)" }}>{r.productId}</div>
                  <div className="mono text-[11px]" style={{ color: "var(--text-2)" }}>{r.storeId} · {r.category}</div>
                </div>

                <div className="text-sm tabular-nums lg:text-right" style={{ color: "var(--text-1)" }}>
                  {isEditing ? (
                    <input
                      type="number"
                      min="0"
                      value={editing.qty}
                      onChange={(e) => setEditing({ id: r.id, qty: e.target.value })}
                      className="input h-8 w-20 text-right py-0 lg:ml-auto"
                      autoFocus
                    />
                  ) : (
                    <>
                      <span className="lg:hidden mono text-[10px] uppercase mr-1" style={{ color: "var(--text-2)" }}>buy</span>
                      <span className="font-semibold">{r.recommendedQty}</span>
                    </>
                  )}
                </div>
                <div className="text-sm tabular-nums lg:text-right" style={{ color: "var(--text-2)" }}>
                  <span className="lg:hidden mono text-[10px] uppercase mr-1">hand</span>{r.onHand}
                </div>
                <div className="text-sm tabular-nums lg:text-right" style={{ color: "var(--text-2)" }}>
                  <span className="lg:hidden mono text-[10px] uppercase mr-1">lead</span>{r.leadTimeWeeks}w
                </div>
                <div className="text-sm tabular-nums lg:text-right" style={{ color: "var(--text-2)" }}>
                  <span className="lg:hidden mono text-[10px] uppercase mr-1">conf</span>{Math.round(r.confidence * 100)}%
                </div>

                <div className="col-span-2 lg:col-span-1 flex items-center gap-2 lg:justify-end flex-wrap">
                  {isEditing ? (
                    <>
                      <button onClick={() => saveAdjust(r.id)} className="btn-primary h-8 px-3 text-xs inline-flex items-center gap-1" disabled={savingId === r.id}>
                        {savingId === r.id && <span className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin" />}
                        Save
                      </button>
                      <button onClick={() => setEditing(null)} className="btn-secondary h-8 px-3 text-xs">Cancel</button>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1.5 text-xs mr-1" style={{ color: s.color }}>
                        <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
                        {s.label}
                      </span>
                      <button onClick={() => setStatusFor(r.id, "approved")} className="btn-secondary h-8 px-3 text-xs" disabled={savingId === r.id || r.status === "approved"}>Approve</button>
                      <button onClick={() => setEditing({ id: r.id, qty: String(r.recommendedQty) })} className="btn-secondary h-8 px-3 text-xs">Adjust</button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}