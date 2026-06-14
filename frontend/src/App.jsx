import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import SmoothScrollProvider from "./components/SmoothScrollProvider";
import ScrollProgressBar from "./components/ScrollProgressBar";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./components/Toast";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import DemandDetail from "./pages/DemandDetail";
import BuyRecommendations from "./pages/BuyRecommendations";
import Overrides from "./pages/Overrides";
import Promos from "./pages/Promos";

function FullScreenLoader() {
  return (
    <div className="min-h-[100dvh] flex items-center justify-center" style={{ background: "var(--surface)" }}>
      <div className="flex items-center gap-3 text-sm" style={{ color: "var(--text-2)" }}>
        <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
        Loading TrueShelf…
      </div>
    </div>
  );
}

function Protected({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/demand/:sku" element={<Protected><DemandDetail /></Protected>} />
      <Route path="/buy-recommendations" element={<Protected><BuyRecommendations /></Protected>} />
      <Route path="/overrides" element={<Protected><Overrides /></Protected>} />
      <Route path="/promos" element={<Protected><Promos /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <SmoothScrollProvider>
          <ScrollProgressBar />
          <AppRoutes />
        </SmoothScrollProvider>
      </ToastProvider>
    </AuthProvider>
  );
}