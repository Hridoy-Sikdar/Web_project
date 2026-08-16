import { MapPin } from "lucide-react";

export function VolunteerRoster({ volunteers }) {
  if (!volunteers) return null;

  return (
    <div className="text-foreground">
      <h3 className="font-['Outfit'] font-semibold mb-4 text-foreground text-lg">Volunteer Roster</h3>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {volunteers.map(vol => {
          const sc = {
            AVAILABLE: { c: "text-emerald-400", b: "bg-emerald-500/15 border-emerald-500/30", dot: "bg-emerald-400" },
            BUSY: { c: "text-amber-400", b: "bg-amber-500/15 border-amber-500/30", dot: "bg-amber-400" },
            UNAVAILABLE: { c: "text-red-400", b: "bg-red-500/15 border-red-500/30", dot: "bg-red-400" }
          }[vol.status] || { c: "text-muted-foreground", b: "bg-muted/30 border-border", dot: "bg-muted" };
          return (
            <div key={vol.id} className="rounded-2xl p-4 border border-border bg-card shadow-xs transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-full flex items-center justify-center bg-primary/20 border border-primary/40 text-primary">
                    <span className="text-xs font-bold">{vol.name[0]}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{vol.name}</p>
                    <p className="font-mono text-xs text-muted-foreground font-medium">#{vol.id.slice(0, 8)}</p>
                  </div>
                </div>
                <span className={`flex items-center gap-1.5 text-xs font-mono font-semibold px-2.5 py-1 rounded-full border ${sc.b} ${sc.c}`}>
                  <span className={`size-2 rounded-full ${sc.dot}`} />
                  {vol.status === 'AVAILABLE' ? 'Available' : vol.status === 'BUSY' ? 'Busy' : vol.status === 'UNAVAILABLE' ? 'Unavailable' : vol.status}
                </span>
              </div>
              <p className="text-xs flex items-center gap-1.5 mb-3 text-muted-foreground">
                <MapPin size={14} />{vol.location || 'No location set'}
              </p>
              <div className="flex items-center gap-2">
                {vol.active_tasks > 0 && (
                  <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-400 border border-sky-500/30">
                    {vol.active_tasks} active task{vol.active_tasks !== 1 ? 's' : ''}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
