import { MapPin, Check, XCircle, Eye } from "lucide-react";
import { UrgencyBadge } from "../common/UrgencyBadge.jsx";
import { CategoryBadge } from "../common/CategoryBadge.jsx";

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function VerificationQueue({ queue, pending, onVerify, onReject, onViewDetail }) {
  return (
    <div className="text-foreground">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-['Outfit'] font-semibold text-foreground text-lg">Verification Queue</h3>
        <span className="text-xs font-mono font-semibold px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30">
          {pending} awaiting review
        </span>
      </div>
      <div className="rounded-2xl overflow-hidden border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                {["ID", "Requester", "Category", "Urgency", "Location", "Submitted", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-mono font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {queue.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-muted-foreground">
                    No requests to verify.
                  </td>
                </tr>
              ) : queue.map((req) => (
                <tr key={req.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-primary font-semibold">#{req.id.slice(0, 8)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-foreground font-medium">{req.contact_name || req.requester_name || '—'}</span>
                  </td>
                  <td className="px-4 py-3"><CategoryBadge type={req.need_type} /></td>
                  <td className="px-4 py-3"><UrgencyBadge level={req.urgency} pulse /></td>
                  <td className="px-4 py-3">
                    <span className="text-xs flex items-center gap-1.5 text-muted-foreground">
                      <MapPin size={14} />{req.location ? req.location.slice(0, 22) + '…' : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-muted-foreground">{formatDate(req.created_at)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {req.status === "PENDING" ? (
                        <button onClick={() => onVerify(req.id)}
                          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer">
                          <Check size={14} /> Verify
                        </button>
                      ) : (
                        <span className="text-xs font-mono font-semibold px-2.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          ✓ Verified
                        </span>
                      )}
                      <button onClick={() => onReject(req.id)}
                        className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all cursor-pointer">
                        <XCircle size={14} /> Reject
                      </button>
                      <button onClick={() => onViewDetail(req)}
                        className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground transition-all cursor-pointer">
                        <Eye size={14} /> View
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
