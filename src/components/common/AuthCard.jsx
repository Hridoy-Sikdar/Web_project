import { useState } from "react";
import { Siren, HeartPulse, Users, Shield, ChevronRight, AlertOctagon, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

export function AuthCard() {
  const { login, register } = useAuth();
  const [tab, setTab] = useState("requester");
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const roleInfo = {
    requester: {
      icon: <HeartPulse size={20} />,
      title: "Affected Individual",
      desc: "Submit emergency relief requests, track real-time status, and receive immediate aid.",
    },
    volunteer: {
      icon: <Users size={20} />,
      title: "Field Volunteer",
      desc: "Browse nearby relief tasks, accept urgent assignments, and coordinate field delivery.",
    },
    admin: {
      icon: <Shield size={20} />,
      title: "Emergency Manager",
      desc: "Verify incoming requests, allocate critical resources, and manage active operations.",
    },
  };

  const info = roleInfo[tab];
  const inputCls = "w-full border border-border bg-input-background text-foreground rounded-xl px-4 py-2.5 text-sm placeholder:text-muted-foreground outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary font-['Inter']";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(name, email, password, tab.toUpperCase());
      } else {
        await login(email, password);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative">
      <div className="absolute -top-12 -left-12 w-72 h-72 bg-primary/20 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute -bottom-12 -right-12 w-72 h-72 bg-primary/10 rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="rounded-3xl p-7 border border-border/80 bg-card/80 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="size-14 rounded-2xl flex items-center justify-center bg-primary text-primary-foreground shadow-lg mb-3">
            <Siren size={28} />
          </div>
          <h1 className="font-['Outfit'] font-bold text-2xl text-foreground">AidSync Portal</h1>
          <p className="text-xs text-muted-foreground mt-1">
            {isRegister ? "Create your account to get started" : "Sign in to access your portal"}
          </p>
        </div>

        {isRegister && (
          <div className="grid grid-cols-3 gap-1 rounded-xl p-1 mb-6 bg-background/80 border border-border/80">
            {["requester", "volunteer", "admin"].map(r => (
              <button key={r} onClick={() => setTab(r)}
                className={`py-2 text-xs font-bold rounded-lg capitalize transition-all cursor-pointer flex flex-col items-center gap-1 ${
                  tab === r
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}>
                {r === "admin" ? "Admin" : r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>
        )}

        {isRegister && (
          <div className="rounded-xl p-4 mb-5 border border-primary/30 bg-primary/10 flex items-start gap-3">
            <span className="p-2 rounded-lg bg-primary text-primary-foreground shrink-0 shadow-xs">
              {info.icon}
            </span>
            <div className="text-left">
              <p className="text-sm font-bold text-foreground">{info.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{info.desc}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {isRegister && tab !== "admin" && (
            <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)}
              className={inputCls} required />
          )}
          <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)}
            className={inputCls} required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}
            className={inputCls} required minLength={6} />

          {tab === "admin" && isRegister && (
            <p className="text-xs text-muted-foreground text-center py-2">
              Admin accounts are provisioned by the system administrator.
            </p>
          )}

          {error && (
            <p className="text-xs text-destructive text-center">{error}</p>
          )}

          {tab !== "admin" || !isRegister ? (
            <button type="submit" disabled={submitting}
              className="w-full font-bold py-3 rounded-xl text-sm transition-all hover:opacity-90 active:scale-[0.99] bg-primary text-primary-foreground cursor-pointer shadow-md mt-3 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
              {submitting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <ChevronRight size={16} />
              )}
              <span>{submitting ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}</span>
            </button>
          ) : null}
        </form>

        <div className="mt-4 text-center">
          <button type="button" onClick={() => { setIsRegister(!isRegister); setError(""); }}
            className="text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer">
            {isRegister ? "Already have an account? Sign In" : "Don't have an account? Register"}
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Affected in an emergency?</span>
          <button type="button"
            onClick={() => { setIsRegister(true); setTab("requester"); setError(""); }}
            className="text-primary font-bold hover:underline flex items-center gap-1 cursor-pointer">
            <span>Quick SOS Request</span>
            <AlertOctagon size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
