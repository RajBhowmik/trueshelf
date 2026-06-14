import { useEffect, useState, useCallback } from "react";
import { Icon } from "@iconify/react";
import AppShell from "../components/AppShell";
import Skeleton from "../components/Skeleton";
import { ErrorState, EmptyState } from "../components/StateViews";
import { getOverrides, createOverride, updateOverride, getSkus } from "../services/api";
import { useToast } from "../components/Toast";

const TYPES = [
  { value: "substitution", label: "Substitution event" },
  { value: "lost-sale", label: "Lost-sale annotation" },
  { value: "manual-buy", label: "Manual buy override" },
  { value: "annotation", label: "General annotation" },
];

const OUTCOME_STYLE = {
  pending: { label: "Pending", color: "var(--text-2)", dot: "var(--hairline-strong)" },
  confirmed: { label: "Confirmed", color: "var(--accent)", dot: "var(--accent)" },
  resolved: { label: "Resolved", color: "#16a34a", dot: "#16a34a" },
  "fed-to-retraining": { label: "Fed to retraining", color: "var(--brand)", dot: "var(--brand)" },
};

export default function Overrides() {
  const toast = useToast();
  const [overrides, setOverrides] = useState([]);
  const [skus, setSkus] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ productId: "", storeId: "", type: "substitution", adjustedQty: "", reason: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const [ov, sk] = await Promise.all([getOverrides(), getSkus()]);
      setOverrides(ov.overrides);
      setSkus(sk.skus);
      setStatus("ready");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const selectedSku = skus.find((s) => s.productId === form.productId);

  function update(k, v) {
    setForm((f) => {
      const next = { ...f, [k]: v };
      if (k === "productId") next.storeId = "";
      return next;
    });
    setErrors((e) => ({ ...e, [k]: undefined }));
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    const e = {};
    if (!form.productId) e.productId = "Choose a SKU.";
    if (!form.storeId) e.storeId = "Choose a store.";
    if (!form.reason.trim()) e.reason = "A reason is required for retraining.";
    setErrors(e);
    if (Object.keys(e).length) return;

    setSubmitting(true);
    try {
      const payload = {
        productId: form.productId,
        storeId: form.storeId,
        type: form.type,
        reason: form.reason.trim(),
      };
      if (form.adjustedQty !== "") payload.adjustedQty = Number(form.adjustedQty);
      const { override } = await createOverride(payload);
      setOverrides((o) => [override, ...o]);
      setForm({ productId: "", storeId: "", type: "substitution", adjustedQty: "", reason: "" });
      toast("Override captured.");
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function advance(id, outcome) {
    try {
      const { override } = await updateOverride(id, { outcome });
      setOverrides((o) => o.map((x) => (x.id === id ? override : x)));
      toast(outcome === "fed-to-retraining" ? "Marked for retraining." : `Marked ${outcome}.`);
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <AppShell title="Override and outcome capture">
      <div className="grid lg:grid-cols-12 gap-6 max-w-5xl">
        {/* form */}
        <form onSubmit={onSubmit} className="card p-6 lg:col-span-5 h-fit" noValidate>
          <h2 className="text-sm font-semibold tracking-tight mb-4" style={{ color: "var(--text-1)" }}>Capture an override</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-1)" }}>SKU</label>
              {status === "loading" ? (
                <Skeleton variant="rect" h={40} className="rounded-[var(--radius)]" />
              ) : (
                <select className="input w-full" value={form.productId} onChange={(e) => update("productId", e.target.value)} style={errors.productId ? { borderColor: "#dc2626" } : undefined}>
                  <option value="">Select a SKU…</option>
                  {skus.map((s) => (
                    <option key={s.productId} value={s.productId}>{s.productId} ({s.category})</option>
                  ))}
                </select>
              )}
              {errors.productId && <p className="mt-1.5 text-sm" style={{ color: "#dc2626" }}>{errors.productId}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-1)" }}>Store</label>
              <select className="input w-full" value={form.storeId} onChange={(e) => update("storeId", e.target.value)} disabled={!selectedSku} style={errors.storeId ? { borderColor: "#dc2626" } : undefined}>
                <option value="">{selectedSku ? "Select a store…" : "Choose a SKU first"}</option>
                {selectedSku?.stores.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
              {errors.storeId && <p className="mt-1.5 text-sm" style={{ color: "#dc2626" }}>{errors.storeId}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-1)" }}>Type</label>
              <select className="input w-full" value={form.type} onChange={(e) => update("type", e.target.value)}>
                {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-1)" }}>Adjusted quantity <span style={{ color: "var(--text-2)" }}>(optional)</span></label>
              <input type="number" min="0" className="input w-full" value={form.adjustedQty} onChange={(e) => update("adjustedQty", e.target.value)} placeholder="e.g. 48" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-1)" }}>Reason</label>
              <textarea className="input w-full min-h-[88px] resize-y" value={form.reason} onChange={(e) => update("reason", e.target.value)} placeholder="What happened, and why you're overriding the signal." style={errors.reason ? { borderColor: "#dc2626" } : undefined} />
              {errors.reason && <p className="mt-1.5 text-sm" style={{ color: "#dc2626" }}>{errors.reason}</p>}
            </div>

            <button type="submit" className="btn-primary w-full h-10 inline-flex items-center justify-center gap-2" disabled={submitting}>
              {submitting && <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />}
              Capture override
            </button>
          </div>
        </form>

        {/* timeline */}
        <div className="lg:col-span-7">
          <h2 className="text-sm font-semibold tracking-tight mb-4" style={{ color: "var(--text-1)" }}>Outcome timeline</h2>
          {status === "loading" ? (
            <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} variant="rect" h={96} className="rounded-[var(--radius)]" />)}</div>
          ) : status === "error" ? (
            <ErrorState message={error} onRetry={load} />
          ) : overrides.length === 0 ? (
            <EmptyState icon="lucide:pen-line" title="No overrides yet" hint="Capture your first substitution or lost-sale note to feed the retraining loop." />
          ) : (
            <ol className="space-y-3">
              {overrides.map((o) => {
                const s = OUTCOME_STYLE[o.outcome] || OUTCOME_STYLE.pending;
                return (
                  <li key={o.id} className="card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium" style={{ color: "var(--text-1)" }}>{o.productId}</span>
                          <span className="mono text-[11px]" style={{ color: "var(--text-2)" }}>{o.storeId}</span>
                          <span className="pill text-[11px]">{TYPES.find((t) => t.value === o.type)?.label || o.type}</span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{o.reason}</p>
                        {o.adjustedQty != null && (
                          <p className="mt-1.5 text-xs mono" style={{ color: "var(--text-2)" }}>Adjusted to {o.adjustedQty} units</p>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs shrink-0" style={{ color: s.color }}>
                        <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
                        {s.label}
                      </span>
                    </div>
                    {o.outcome !== "fed-to-retraining" && (
                      <div className="mt-4 flex items-center gap-2 flex-wrap">
                        {o.outcome === "pending" && <button onClick={() => advance(o.id, "confirmed")} className="btn-secondary h-8 px-3 text-xs">Confirm</button>}
                        {o.outcome === "confirmed" && <button onClick={() => advance(o.id, "resolved")} className="btn-secondary h-8 px-3 text-xs">Mark resolved</button>}
                        <button onClick={() => advance(o.id, "fed-to-retraining")} className="btn-secondary h-8 px-3 text-xs inline-flex items-center gap-1.5">
                          <Icon icon="lucide:refresh-ccw-dot" className="w-3.5 h-3.5" /> Feed to retraining
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </AppShell>
  );
}