import { useState, useEffect } from "react";
import { MapPin, ChevronDown } from "lucide-react";
import { NEED_COLORS, NEED_ICONS } from "../../constants/themeConstants.jsx";
import { UrgencyBadge } from "../common/UrgencyBadge.jsx";
import { StatusProgress } from "../common/StatusProgress.jsx";

const STATUS_LABEL = {
  PENDING: "Pending",
  VERIFIED: "Verified",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toUpdates(auditLogs) {
  return (auditLogs || []).map(l => ({
    label: `${l.action}${l.to_status ? ` → ${STATUS_LABEL[l.to_status] || l.to_status}` : ""}` +
      (l.actor_name ? ` by ${l.actor_name}` : ""),
    time: formatDate(l.created_at),
  }));
}

export function RequestCard({ req, fetchAudit }) {
  const [open, setOpen] = useState(false);
  const [audit, setAudit] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);

  useEffect(() => {
    if (open && audit.length === 0 && fetchAudit && !auditLoading) {
      setAuditLoading(true);
      fetchAudit(req.id)
        .then(logs => setAudit(logs || []))
        .catch(() => setAudit([]))
        .finally(() => setAuditLoading(false));
    }
  }, [open, audit.length, fetchAudit, req.id, auditLoading]);

  const updates = audit.length > 0 ? toUpdates(audit) : req.updates;

  return (
    <div className="rounded-2xl overflow-hidden border border-border bg-card shadow-xs text-foreground transition-colors">
      <div className="p-4 flex items-start gap-3 cursor-pointer hover:bg-muted/40 transition-colors" onClick={() => setOpen(!open)}>
        <div className={`size-9 rounded-xl flex items-center justify-center shrink-0 bg-muted/60 ${NEED_COLORS[req.type]}`}>
          {NEED_ICONS[req.type]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-mono text-xs text-muted-foreground font-medium">{req.id}</span>
            <UrgencyBadge level={req.urgency} pulse />
          </div>
          <p className="text-sm font-semibold truncate text-foreground">{req.type}</p>
          <p className="text-xs flex items-center gap-1 mt-0.5 text-muted-foreground">
            <MapPin size={14} />{req.location}
          </p>
        </div>
        <ChevronDown size={18} className={`shrink-0 transition-transform mt-1 text-muted-foreground ${open ? "rotate-180" : ""}`} />
      </div>
      {open && (
        <div className="border-t border-border p-4 space-y-4 bg-muted/20">
          <div className="flex justify-center"><StatusProgress status={req.status} /></div>
          <p className="text-sm text-foreground/90">{req.description}</p>
          {updates.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-mono font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Audit Trail
              </p>
              {updates.map((u, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="size-1.5 rounded-full mt-1.5 shrink-0 bg-primary" />
                  <div>
                    <p className="text-xs text-foreground/90 font-medium">{u.label}</p>
                    <p className="text-xs font-mono text-muted-foreground">{u.time}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : auditLoading ? (
            <p className="text-xs font-mono text-muted-foreground">Loading audit trail...</p>
          ) : null}
        </div>
      )}
    </div>
  );
}
