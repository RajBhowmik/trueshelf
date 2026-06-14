import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "../context/AuthContext";

export default function LandingNav() {
  const { user } = useAuth();
  return (
    <header className="glass-nav sticky top-0 z-50">
      <nav className="max-w-[1400px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span
            className="inline-flex items-center justify-center w-8 h-8 rounded-[10px]"
            style={{ background: "var(--brand)" }}
          >
            <Icon icon="lucide:layers" className="w-4.5 h-4.5 text-white" style={{ width: 18, height: 18 }} />
          </span>
          <span className="font-semibold tracking-tight text-[17px]" style={{ color: "var(--text-1)" }}>
            TrueShelf
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-7 text-sm" style={{ color: "var(--text-2)" }}>
          <a href="#how" className="hover:text-[color:var(--text-1)] transition-colors">How it works</a>
          <a href="#capabilities" className="hover:text-[color:var(--text-1)] transition-colors">Capabilities</a>
          <a href="#pricing" className="hover:text-[color:var(--text-1)] transition-colors">Pricing</a>
          <a href="#faq" className="hover:text-[color:var(--text-1)] transition-colors">Questions</a>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <Link to="/dashboard" className="btn-primary text-sm h-9 px-4 inline-flex items-center">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-secondary text-sm h-9 px-4 hidden sm:inline-flex items-center">
                Sign in
              </Link>
              <Link to="/login?mode=register" className="btn-primary text-sm h-9 px-4 inline-flex items-center">
                Book a pilot
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}