import { Icon } from "@iconify/react";

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card flex flex-col items-center text-center py-14 px-6">
      <Icon icon="lucide:cloud-off" className="w-8 h-8 mb-3" style={{ color: "var(--text-2)" }} />
      <p className="text-sm" style={{ color: "var(--text-1)" }}>{message || "Something interrupted that request."}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary mt-4 text-sm h-9 px-4 inline-flex items-center gap-1.5">
          <Icon icon="lucide:refresh-cw" className="w-4 h-4" /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = "lucide:inbox", title, hint, action }) {
  return (
    <div className="card flex flex-col items-center text-center py-14 px-6">
      <Icon icon={icon} className="w-8 h-8 mb-3" style={{ color: "var(--text-2)" }} />
      <p className="text-sm font-medium" style={{ color: "var(--text-1)" }}>{title}</p>
      {hint && <p className="mt-1.5 text-sm max-w-xs" style={{ color: "var(--text-2)" }}>{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}