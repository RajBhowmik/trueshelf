import { createContext, useContext, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "@iconify/react";
import { spring, ease } from "../lib/motion-presets";

const ToastContext = createContext(null);

let counter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback(
    (message, kind = "success") => {
      const id = ++counter;
      setToasts((t) => [...t, { id, message, kind }]);
      setTimeout(() => dismiss(id), 3800);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 w-[min(92vw,360px)]">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1, transition: spring.soft }}
              exit={{ opacity: 0, y: 8, transition: { duration: 0.2, ease: ease.exit } }}
              className="card flex items-start gap-3 p-4"
              role="status"
            >
              <Icon
                icon={
                  t.kind === "error"
                    ? "lucide:alert-circle"
                    : t.kind === "info"
                    ? "lucide:info"
                    : "lucide:check-circle-2"
                }
                className="w-5 h-5 mt-0.5 shrink-0"
                style={{
                  color:
                    t.kind === "error"
                      ? "#dc2626"
                      : t.kind === "info"
                      ? "var(--accent)"
                      : "#16a34a",
                }}
              />
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-1)" }}>
                {t.message}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx.toast;
}