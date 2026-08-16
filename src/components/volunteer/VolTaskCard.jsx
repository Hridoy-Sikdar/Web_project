import { MapPin, Clock, Check } from "lucide-react";
import { UrgencyBadge } from "../common/UrgencyBadge.jsx";
import { CategoryBadge } from "../common/CategoryBadge.jsx";

export function VolTaskCard({ task, isAccepted, onAccept, onComplete, disabled }) {
  const isCrit = task.urgency === "Critical";
  return (
    <div className={`rounded-2xl overflow-hidden flex flex-col border transition-all bg-card text-foreground shadow-xs ${
      isCrit ? "border-red-500/40 shadow-red-500/5" : "border-border"
    }`}>
      <div className="p-4 flex-1">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-medium text-muted-foreground">#{task.id.slice(0, 8)}</span>
            <UrgencyBadge level={task.urgency} pulse />
            {isAccepted && (
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30">
                ASSIGNED
              </span>
            )}
          </div>
          <CategoryBadge type={task.type} />
        </div>
        <p className="text-sm mb-3 line-clamp-2 text-foreground/90 font-medium">{task.description}</p>
        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin size={14} />{task.location}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock size={14} />{task.submittedAt}
          </p>
        </div>
      </div>
      <div className="px-4 pb-4">
        {isAccepted ? (
          <button onClick={onComplete} disabled={disabled}
            className="w-full font-bold text-sm py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all hover:opacity-90 bg-emerald-500 text-white shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
            {disabled ? <span className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Check size={16} />}
            Mark as Completed
          </button>
        ) : (
          <button onClick={onAccept} disabled={disabled}
            className="w-full font-bold text-sm py-2.5 rounded-xl transition-all hover:opacity-90 bg-primary text-primary-foreground shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
            {disabled ? <span className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Accept Task"}
          </button>
        )}
      </div>
    </div>
  );
}
