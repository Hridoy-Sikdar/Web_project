import { Check } from "lucide-react";
import { STATUS_STEPS } from "../../constants/themeConstants.jsx";

export function StatusProgress({ status }) {
  const idx = STATUS_STEPS.indexOf(status);
  return (
    <div className="flex items-center">
      {STATUS_STEPS.map((step, i) => {
        const done = i <= idx;
        const curr = i === idx;
        return (
          <div key={step} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div className={`size-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                done
                  ? curr && status !== "Completed"
                    ? "bg-amber-500 text-slate-950 ring-2 ring-amber-400/40"
                    : "bg-teal-500 text-slate-950"
                  : "bg-muted text-muted-foreground/60 border border-border"
              }`}>
                {done && !curr ? <Check size={12} strokeWidth={3} /> : i + 1}
              </div>
              <span className={`text-xs font-mono font-medium whitespace-nowrap tracking-tight ${done ? "text-foreground font-semibold" : "text-muted-foreground"}`}>
                {step}
              </span>
            </div>
            {i < STATUS_STEPS.length - 1 && (
              <div className={`h-0.5 w-8 mx-1 mb-5 transition-colors ${i < idx ? "bg-teal-500" : "bg-border"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
