import { HeartPulse, Users, Shield, ClipboardList, ShieldCheck, UserCheck, CheckCircle2 } from "lucide-react";
import { TopNav } from "../components/common/TopNav.jsx";
import { AuthCard } from "../components/common/AuthCard.jsx";

const ROLES = [
  {
    icon: <HeartPulse size={18} />,
    title: "Affected Individual",
    desc: "Submit emergency relief requests and track real-time status.",
    accent: "text-rose-400 bg-rose-500/15 ring-rose-500/30",
  },
  {
    icon: <Users size={18} />,
    title: "Field Volunteer",
    desc: "Browse urgent relief tasks near you and accept assignments.",
    accent: "text-sky-400 bg-sky-500/15 ring-sky-500/30",
  },
  {
    icon: <Shield size={18} />,
    title: "Emergency Manager",
    desc: "Verify requests and allocate resources across the operation.",
    accent: "text-amber-400 bg-amber-500/15 ring-amber-500/30",
  },
];

const FLOW = [
  { icon: <ClipboardList size={16} />, label: "Request" },
  { icon: <ShieldCheck size={16} />, label: "Verify" },
  { icon: <UserCheck size={16} />, label: "Assign" },
  { icon: <CheckCircle2 size={16} />, label: "Complete" },
];

export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors relative">
      <TopNav screen="auth" onLogout={() => {}} userName="" />

      <div className="flex-1 grid lg:grid-cols-2 gap-10 lg:gap-14 items-center p-4 md:p-8 max-w-7xl w-full mx-auto my-auto">
        <div className="relative">
          <div className="absolute -top-16 -left-16 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 pointer-events-none" />

          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-primary bg-primary/10 border border-primary/30 rounded-full px-3 py-1 mb-5">
            Disaster Relief Coordination
          </span>

          <h1 className="font-['Outfit'] font-black text-4xl md:text-5xl leading-[1.1] tracking-tight mb-4">
            Coordinated relief,
            <br />
            when every <span className="text-primary">second</span> counts.
          </h1>

          <p className="text-sm md:text-base text-muted-foreground leading-relaxed max-w-lg mb-8">
            AidSync unifies relief requests, volunteer coordination, and resource
            allocation into one live platform — replacing scattered phone calls and
            social media chaos with a single, trackable workflow.
          </p>

          <div className="grid sm:grid-cols-3 gap-3 mb-8">
            {ROLES.map(r => (
              <div key={r.title}
                className="rounded-2xl border border-border/80 bg-card/60 p-4 backdrop-blur-sm hover:border-primary/40 transition-colors">
                <div className={`size-9 rounded-xl flex items-center justify-center mb-2.5 ring-1 ${r.accent}`}>
                  {r.icon}
                </div>
                <p className="text-sm font-bold text-foreground mb-0.5">{r.title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{r.desc}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-border/80 bg-card/60 p-5 backdrop-blur-sm">
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-3">
              How it works
            </p>
            <div className="flex items-center gap-2">
              {FLOW.map((step, i) => (
                <div key={step.label} className="flex items-center gap-2 flex-1">
                  <div className="flex flex-col items-center gap-1 flex-1">
                    <span className="size-9 rounded-xl flex items-center justify-center bg-primary/15 text-primary ring-1 ring-primary/30">
                      {step.icon}
                    </span>
                    <span className="text-[10px] font-semibold text-muted-foreground">{step.label}</span>
                  </div>
                  {i < FLOW.length - 1 && (
                    <span className="w-px h-8 bg-border" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto">
          <AuthCard />
        </div>
      </div>
    </div>
  );
}
