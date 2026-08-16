import { URGENCY_CONFIG } from "../../constants/themeConstants.jsx";

export function UrgencyBadge({ level, pulse = false }) {
  const normalized = level ? level.charAt(0).toUpperCase() + level.slice(1).toLowerCase() : '';
  const c = URGENCY_CONFIG[normalized] || URGENCY_CONFIG[level];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-semibold ring-1 ${c.bg} ${c.color} ${c.ring}`}>
      <span className="relative flex size-2">
        {pulse && normalized === "Critical" && (
          <span className="absolute inline-flex size-full rounded-full opacity-75 animate-ping bg-orange-500" />
        )}
        <span className={`relative inline-flex size-2 rounded-full ${c.dot}`} />
      </span>
      {level.toUpperCase()}
    </span>
  );
}
