import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "../context/AuthContext";

const NAV = [
  { to: "/dashboard", icon: "lucide:layout-dashboard", label: "Accuracy and drift" },
  { to: "/buy-recommendations", icon: "lucide:shopping-cart", label: "Buy queue" },
  { to: "/promos", icon: "lucide:tag", label: "Promo and elasticity" },
  { to: "/overrides", icon: "lucide:pen-line", label: "Overrides" },
];

export default function AppShell({ title, children, action }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function doLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="min-h-[100dvh] lg:grid" style={{ background: "var(--surface)", gridTemplateColumns: "264px 1fr" }}>
      {/* Sidebar (desktop) */}
      <aside className="hidden lg:flex flex-col" style={{ borderRight: "1px solid var(--hairline)", background: "var(--surface-2)" }}>
        <Link to="/" className="flex items-center gap-2 h-16 px-6" style={{ borderBottom: "1px solid var(--hairline)" }}>
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-[10px]" style={{ background: "var(--brand)" }}>
            <Icon icon="lucide:layers" className="text-white" style={{ width: 18, height: 18 }} />
          </span>
          <span className="font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>TrueShelf</span>
        </Link>
        <SidebarNav />
        <div className="mt-auto p-4" style={{ borderTop: "1px solid var(--hairline)" }}>
          <UserChip user={user} onLogout={doLogout} />
        </div>
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.4)" }} onClick={() => setOpen(false)} />
          <aside className="relative w-72 max-w-[80vw] flex flex-col" style={{ background: "var(--surface-2)" }}>
            <div className="flex items-center justify-between h-16 px-5" style={{ borderBottom: "1px solid var(--hairline)" }}>
              <span className="font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>TrueShelf</span>
              <button onClick={() => setOpen(false)} className="p-2" aria-label="Close menu">
                <Icon icon="lucide:x" className="w-5 h-5" style={{ color: "var(--text-2)" }} />
              </button>
            </div>
            <SidebarNav onNavigate={() => setOpen(false)} />
            <div className="mt-auto p-4" style={{ borderTop: "1px solid var(--hairline)" }}>
              <UserChip user={user} onLogout={doLogout} />
            </div>
          </aside>
        </div>
      )}

      {/* Content */}
      <div className="flex flex-col min-w-0">
        <header className="sticky top-0 z-40 glass-nav h-16 flex items-center gap-3 px-4 md:px-8">
          <button className="lg:hidden p-2 -ml-2" onClick={() => setOpen(true)} aria-label="Open menu">
            <Icon icon="lucide:menu" className="w-5 h-5" style={{ color: "var(--text-1)" }} />
          </button>
          <h1 className="text-base md:text-lg font-semibold tracking-tight truncate" style={{ color: "var(--text-1)" }}>
            {title}
          </h1>
          <div className="ml-auto flex items-center gap-2">{action}</div>
        </header>
        <main className="flex-1 p-4 md:p-8 min-w-0">{children}</main>
      </div>
    </div>
  );
}

function SidebarNav({ onNavigate }) {
  return (
    <nav className="p-3 space-y-1">
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 h-11 rounded-[var(--radius)] text-sm transition-colors ${
              isActive ? "font-medium" : ""
            }`
          }
          style={({ isActive }) => ({
            color: isActive ? "var(--text-1)" : "var(--text-2)",
            background: isActive ? "var(--brand-tint, var(--surface))" : "transparent",
          })}
        >
          <Icon icon={item.icon} className="w-[18px] h-[18px] shrink-0" />
          <span className="truncate">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function UserChip({ user, onLogout }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className="inline-flex items-center justify-center w-9 h-9 rounded-full text-sm font-medium shrink-0"
        style={{ background: "var(--brand)", color: "#fff" }}
      >
        {(user?.name || "?").slice(0, 1).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium truncate" style={{ color: "var(--text-1)" }}>{user?.name}</div>
        <div className="text-xs truncate" style={{ color: "var(--text-2)" }}>{user?.email}</div>
      </div>
      <button onClick={onLogout} className="p-2 shrink-0" aria-label="Sign out" title="Sign out">
        <Icon icon="lucide:log-out" className="w-4 h-4" style={{ color: "var(--text-2)" }} />
      </button>
    </div>
  );
}