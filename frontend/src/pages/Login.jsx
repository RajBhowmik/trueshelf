import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";

export default function Login() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, user } = useAuth();
  const toast = useToast();

  const [mode, setMode] = useState(params.get("mode") === "register" ? "register" : "login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const from = location.state?.from || "/dashboard";

  useEffect(() => {
    if (user) navigate(from, { replace: true });
  }, [user, navigate, from]);

  function update(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined, _form: undefined }));
  }

  function validate() {
    const e = {};
    if (mode === "register" && !form.name.trim()) e.name = "Enter your name.";
    if (!form.email.trim()) e.email = "Enter your email.";
    if (!form.password) e.password = "Enter a password.";
    else if (mode === "register" && form.password.length < 8) e.password = "Use at least 8 characters.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (mode === "register") {
        await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
        toast("Workspace created. Welcome to TrueShelf.");
      } else {
        await login({ email: form.email.trim(), password: form.password });
        toast("Signed in.");
      }
      navigate(from, { replace: true });
    } catch (err) {
      setErrors({ _form: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[100dvh] grid lg:grid-cols-2" style={{ background: "var(--surface)" }}>
      {/* form */}
      <div className="flex flex-col px-4 md:px-8 py-8">
        <Link to="/" className="inline-flex items-center gap-2 self-start">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-[10px]" style={{ background: "var(--brand)" }}>
            <Icon icon="lucide:layers" className="text-white" style={{ width: 18, height: 18 }} />
          </span>
          <span className="font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>TrueShelf</span>
        </Link>

        <div className="flex-1 flex items-center">
          <div className="w-full max-w-sm mx-auto">
            <h1 className="text-3xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>
              {mode === "register" ? "Start your pilot" : "Welcome back"}
            </h1>
            <p className="mt-2 text-sm" style={{ color: "var(--text-2)" }}>
              {mode === "register"
                ? "Create a planner workspace to see your corrected demand."
                : "Sign in to your replenishment workspace."}
            </p>

            <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
              {mode === "register" && (
                <Field
                  label="Name"
                  id="name"
                  value={form.name}
                  onChange={(v) => update("name", v)}
                  error={errors.name}
                  autoComplete="name"
                />
              )}
              <Field
                label="Work email"
                id="email"
                type="email"
                value={form.email}
                onChange={(v) => update("email", v)}
                error={errors.email}
                autoComplete="email"
              />
              <Field
                label="Password"
                id="password"
                type="password"
                value={form.password}
                onChange={(v) => update("password", v)}
                error={errors.password}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
              />

              {errors._form && (
                <div
                  className="text-sm rounded-[var(--radius)] px-3 py-2.5"
                  style={{ color: "#dc2626", background: "rgba(220,38,38,0.08)" }}
                  role="alert"
                >
                  {errors._form}
                </div>
              )}

              <button type="submit" className="btn-primary w-full h-11 inline-flex items-center justify-center gap-2" disabled={submitting}>
                {submitting && <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />}
                {mode === "register" ? "Create workspace" : "Sign in"}
              </button>
            </form>

            <p className="mt-6 text-sm" style={{ color: "var(--text-2)" }}>
              {mode === "register" ? "Already have a workspace? " : "Need a workspace? "}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "register" ? "login" : "register");
                  setErrors({});
                }}
                className="font-medium hover:underline"
                style={{ color: "var(--brand)" }}
              >
                {mode === "register" ? "Sign in" : "Start a pilot"}
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* aside */}
      <div className="hidden lg:flex flex-col justify-center px-12 py-16" style={{ background: "var(--surface-2)", borderLeft: "1px solid var(--hairline)" }}>
        <div className="max-w-md">
          <div className="mono text-[11px] uppercase tracking-[0.22em]" style={{ color: "var(--accent)" }}>
            What you'll see inside
          </div>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight leading-snug" style={{ color: "var(--text-1)" }}>
            The flat POS line, and the demand it never recorded — side by side.
          </h2>
          <ul className="mt-8 space-y-4">
            {[
              ["lucide:line-chart", "Twin-line demand with shaded stockout windows"],
              ["lucide:shopping-cart", "A weekly buy queue you can approve in minutes"],
              ["lucide:activity", "A drift watchlist that surfaces only what changed"],
            ].map(([icon, text]) => (
              <li key={text} className="flex items-start gap-3">
                <Icon icon={icon} className="w-5 h-5 mt-0.5 shrink-0" style={{ color: "var(--brand)" }} />
                <span className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Field({ label, id, type = "text", value, onChange, error, autoComplete }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-1)" }}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="input w-full"
        style={error ? { borderColor: "#dc2626" } : undefined}
        aria-invalid={!!error}
      />
      {error && <p className="mt-1.5 text-sm" style={{ color: "#dc2626" }}>{error}</p>}
    </div>
  );
}