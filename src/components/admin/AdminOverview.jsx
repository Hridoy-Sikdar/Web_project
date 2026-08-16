import { FileText, Users, AlertTriangle, CheckCircle, TrendingUp } from "lucide-react";

export function AdminOverview({ queue, volunteers, metrics, pending, verified, inProgress, completed, totalRequests, avail, lowStock, totalVolunteers }) {
  const total = totalRequests || (queue ? queue.length + (completed || 0) : 1);

  return (
    <div className="space-y-5 text-foreground">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total Requests",    value: total, sub: `${pending} pending`, subC: "text-amber-400", icon: <FileText size={18} />, iC: "text-sky-400", iB: "bg-sky-500/10" },
          { label: "Active Volunteers", value: totalVolunteers || (volunteers ? volunteers.length : 0), sub: `${avail} available`, subC: "text-emerald-400", icon: <Users size={18} />, iC: "text-emerald-400", iB: "bg-emerald-500/10" },
          { label: "Low Stock Alerts",  value: lowStock, sub: "Below threshold", subC: "text-red-400", icon: <AlertTriangle size={18} />, iC: "text-red-400", iB: "bg-red-500/10", alert: true },
          { label: "Resolved Requests", value: completed || 0, sub: `${completed || 0} completed`, subC: "text-emerald-400", icon: <CheckCircle size={18} />, iC: "text-emerald-400", iB: "bg-emerald-500/10" },
        ].map(k => (
          <div key={k.label} className={`rounded-2xl p-5 border bg-card shadow-xs transition-colors ${
            k.alert && lowStock > 0 ? "border-red-500/30" : "border-border"
          }`}>
            <div className="flex items-start justify-between mb-3">
              <div className={`size-10 rounded-xl flex items-center justify-center ${k.iB} ${k.iC}`}>
                {k.icon}
              </div>
              {k.alert && lowStock > 0 && (
                <span className="size-2 rounded-full animate-pulse bg-red-500" />
              )}
            </div>
            <p className="font-mono font-black text-3xl mb-1 text-foreground">{k.value}</p>
            <p className="text-xs mb-0.5 text-muted-foreground font-medium">{k.label}</p>
            <p className={`text-xs font-mono font-semibold ${k.subC}`}>{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 rounded-2xl p-5 border border-border bg-card shadow-xs">
          <h3 className="font-['Outfit'] font-semibold flex items-center gap-2 mb-4 text-foreground text-base">
            <TrendingUp size={18} className="text-primary" /> Request Breakdown
          </h3>
          <div className="space-y-3">
            {[
              { label: "Pending Verification",  n: pending,  c: "bg-amber-400" },
              { label: "In Progress", n: inProgress, c: "bg-sky-400" },
              { label: "Completed",              n: completed, c: "bg-emerald-400" },
            ].map(b => (
              <div key={b.label}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground font-medium">{b.label}</span>
                  <span className="font-mono font-bold text-foreground">{b.n}</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden bg-muted">
                  <div className={`h-full rounded-full transition-all ${b.c}`} style={{ width: `${total > 0 ? (b.n / total) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl p-5 border border-border bg-card shadow-xs">
          <h3 className="font-['Outfit'] font-semibold flex items-center gap-2 mb-4 text-foreground text-base">
            <Users size={18} className="text-emerald-400" /> Volunteer Status
          </h3>
          <div className="space-y-2.5">
            {[
              { label: "Available",   n: avail, c: "text-emerald-400 bg-emerald-500/15" },
              { label: "Busy",        n: volunteers ? volunteers.filter(v => v.status === "BUSY").length : 0, c: "text-amber-400 bg-amber-500/15" },
              { label: "Unavailable", n: volunteers ? volunteers.filter(v => v.status === "UNAVAILABLE").length : 0, c: "text-red-400 bg-red-500/15" },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground font-medium">{s.label}</span>
                <span className={`font-mono text-xs font-bold px-2.5 py-0.5 rounded-full ${s.c}`}>{s.n}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
