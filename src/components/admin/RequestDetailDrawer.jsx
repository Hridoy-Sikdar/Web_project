import { X, MapPin, Users, Phone, Clock, Check } from "lucide-react";
import { UrgencyBadge } from "../common/UrgencyBadge.jsx";
import { CategoryBadge } from "../common/CategoryBadge.jsx";

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function RequestDetailDrawer({ detailReq, onClose, onVerify, onReject }) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-background/80 backdrop-blur-md">
      <div className="w-full max-w-md border-l border-border h-full overflow-y-auto bg-card shadow-2xl text-foreground">
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 z-10 bg-card">
          <div>
            <span className="font-mono text-xs text-muted-foreground font-medium">#{detailReq.id ? detailReq.id.slice(0, 8) : '—'}</span>
            <h3 className="font-['Outfit'] font-semibold text-lg text-foreground">Request Details</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-5">
          <div className="flex flex-wrap gap-2">
            <UrgencyBadge level={detailReq.urgency} />
            <CategoryBadge type={detailReq.need_type} />
          </div>
          <div className="space-y-3">
            {[
              { label: "Location", val: detailReq.location, icon: <MapPin size={16} /> },
              { label: "Contact",  val: detailReq.contact_name || '—',  icon: <Users size={16} /> },
              { label: "Phone",    val: detailReq.contact_phone || '—',    icon: <Phone size={16} /> },
              { label: "Time",     val: formatDate(detailReq.created_at), icon: <Clock size={16} /> },
            ].map(f => (
              <div key={f.label} className="flex gap-3">
                <span className="mt-0.5 shrink-0 text-muted-foreground">{f.icon}</span>
                <div>
                  <p className="text-xs font-mono font-semibold uppercase tracking-[0.15em] text-muted-foreground">{f.label}</p>
                  <p className="text-sm text-foreground font-medium">{f.val}</p>
                </div>
              </div>
            ))}
          </div>
          <div>
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.15em] mb-2 text-muted-foreground">Description</p>
            <p className="text-sm p-3 rounded-xl border border-border bg-background text-foreground/90 font-medium">
              {detailReq.description}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { onVerify(detailReq.id); onClose(); }}
              className="flex-1 font-bold text-sm py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all hover:opacity-90 bg-emerald-500 text-white shadow-xs cursor-pointer">
              <Check size={16} /> Verify & Approve
            </button>
            <button onClick={() => { onReject(detailReq.id); onClose(); }}
              className="flex-1 font-bold text-sm py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all cursor-pointer">
              Reject
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
