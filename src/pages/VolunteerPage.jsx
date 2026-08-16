import { useState, useEffect, useCallback } from "react";
import { Search, CheckCircle, AlertCircle, RefreshCw } from "lucide-react";
import { VolTaskCard } from "../components/volunteer/VolTaskCard.jsx";
import { URGENCY_LEVELS } from "../constants/themeConstants.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import * as volunteerService from "../services/volunteerService.js";

const AVAIL_MAP = {
  AVAILABLE: "Available",
  UNAVAILABLE: "Unavailable",
  BUSY: "Busy",
};

const AVAIL_REVERSE = {
  Available: "AVAILABLE",
  Unavailable: "UNAVAILABLE",
  Busy: "BUSY",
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

function mapTask(t) {
  return {
    id: t.id,
    type: t.need_type,
    urgency: t.urgency,
    description: t.description,
    location: t.location,
    submittedAt: formatDate(t.created_at),
    contact_name: t.contact_name,
    contact_phone: t.contact_phone,
    status: t.status,
  };
}

export function VolunteerPage({ userName }) {
  const { user, updateUser } = useAuth();
  const [avail, setAvail] = useState(AVAIL_MAP[user?.availability] || "Available");
  const [openTasks, setOpenTasks] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(new Set());
  const [urgFilter, setUrgFilter] = useState("All");
  const [catFilter, setCatFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("open");

  const fetchOpenTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (urgFilter !== "All") params.urgency = urgFilter.toUpperCase();
      if (search) params.location = search;
      const tasks = await volunteerService.listOpenTasks(params);
      setOpenTasks(tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [urgFilter, search]);

  const fetchMyTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const tasks = await volunteerService.listMyTasks();
      setMyTasks(tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === "open") {
      fetchOpenTasks();
    } else {
      fetchMyTasks();
    }
  }, [tab, fetchOpenTasks, fetchMyTasks]);

  const handleAccept = async (id) => {
    setProcessing(prev => new Set(prev).add(id));
    try {
      await volunteerService.acceptTask(id);
      if (tab === "open") {
        setOpenTasks(prev => prev.filter(t => t.id !== id));
      }
      fetchMyTasks();
    } catch (err) {
      setError(err.message);
      fetchOpenTasks();
    } finally {
      setProcessing(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleComplete = async (id) => {
    setProcessing(prev => new Set(prev).add(id));
    try {
      await volunteerService.completeTask(id);
      setMyTasks(prev => prev.filter(t => t.id !== id));
      if (tab === "open") fetchOpenTasks();
    } catch (err) {
      setError(err.message);
      fetchMyTasks();
    } finally {
      setProcessing(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleAvailability = async (newAvail) => {
    setAvail(newAvail);
    try {
      const updated = await volunteerService.updateAvailability(AVAIL_REVERSE[newAvail]);
      updateUser({ availability: updated.availability });
    } catch (err) {
      setAvail(AVAIL_MAP[user?.availability] || "Available");
      setError(err.message);
    }
  };

  const displayTasks = tab === "open" ? openTasks : myTasks;
  const categoryOptions = ["All", ...new Set(displayTasks.map(t => t.need_type))];
  const filtered = displayTasks.filter(t => {
    if (catFilter !== "All" && t.need_type !== catFilter) return false;
    return true;
  });

  return (
    <div className="flex-1 overflow-y-auto bg-background text-foreground transition-colors">
      <div className="border-b border-border px-4 md:px-6 py-4 bg-card/60">
        <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.15em] mb-1 text-muted-foreground font-semibold">
              Volunteer Dashboard
            </p>
            <h2 className="font-['Outfit'] font-bold text-xl text-foreground">{userName || user?.name || "Volunteer"}</h2>
          </div>
          <div className="flex items-center gap-1 rounded-xl p-1 border border-border bg-muted/40 shadow-inner">
            {["Available", "Busy", "Unavailable"].map(a => {
              const isActive = avail === a;
              const styles = {
                Available: {
                  active: "bg-emerald-500/15 text-emerald-400 border-emerald-500/40 ring-1 ring-emerald-500/30 shadow-xs font-bold",
                  dot: "bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.6)]"
                },
                Busy: {
                  active: "bg-amber-500/15 text-amber-400 border-amber-500/40 ring-1 ring-amber-500/30 shadow-xs font-bold",
                  dot: "bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.6)]"
                },
                Unavailable: {
                  active: "bg-rose-500/15 text-rose-400 border-rose-500/40 ring-1 ring-rose-500/30 shadow-xs font-bold",
                  dot: "bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.6)]"
                }
              }[a];

              return (
                <button key={a} onClick={() => handleAvailability(a)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    isActive
                      ? styles.active
                      : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/40"
                  }`}>
                  <span className={`size-2 rounded-full transition-all ${styles.dot} ${!isActive ? "opacity-60" : ""}`} />
                  {a}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6">
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { label: "Open Tasks",   v: openTasks.length, c: "text-sky-400" },
            { label: "My Active",    v: myTasks.length, c: "text-amber-400" },
            { label: "Completed",    v: 0, c: "text-emerald-400" },
          ].map(s => (
            <div key={s.label} className="rounded-xl p-4 text-center border border-border bg-card shadow-xs">
              <p className={`font-mono font-black text-2xl ${s.c}`}>{s.v}</p>
              <p className="text-xs mt-0.5 text-muted-foreground font-medium">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-1 rounded-xl p-1 mb-4 w-fit border border-border bg-card">
          {[
            { key: "open", label: `Open Tasks` },
            { key: "mine", label: `My Tasks (${myTasks.length})` },
          ].map(({ key, label }) => (
            <button key={key} onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                tab === key
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}>
              {label}
            </button>
          ))}
        </div>

        {tab === "open" && (
          <div className="flex flex-wrap gap-2 mb-4">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="text" placeholder="Search location..." value={search} onChange={e => setSearch(e.target.value)}
                className="border border-border bg-card text-foreground rounded-xl pl-9 pr-4 py-2 text-xs outline-none focus:border-primary w-52 font-['Inter']" />
            </div>
            {[
              { val: urgFilter, set: setUrgFilter, opts: ["All", ...URGENCY_LEVELS], label: "Urgency" },
              { val: catFilter, set: setCatFilter, opts: categoryOptions, label: "Category" },
            ].map(sel => (
              <select key={sel.label} value={sel.val} onChange={e => sel.set(e.target.value)}
                className="border border-border bg-card text-foreground rounded-xl px-3 py-2 text-xs outline-none font-['Inter'] font-medium cursor-pointer">
                {sel.opts.map(o => <option key={o} value={o} className="bg-card text-foreground">{o === "All" ? `All ${sel.label}` : o}</option>)}
              </select>
            ))}
            <button onClick={() => { if (tab === "open") fetchOpenTasks(); else fetchMyTasks(); }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-border bg-card text-muted-foreground hover:text-foreground transition-all cursor-pointer">
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 mb-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
            <AlertCircle size={14} />
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-auto text-rose-400/70 hover:text-rose-400 cursor-pointer">Dismiss</button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <div className="size-5 border-2 border-primary border-t-transparent rounded-full animate-spin mr-3" />
            <span className="text-sm">Loading tasks...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <CheckCircle size={30} className="mx-auto mb-3 text-emerald-500/50" />
            <p className="text-sm">{tab === "mine" ? "No active tasks assigned." : "No matching tasks."}</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {filtered.map(task => (
              <VolTaskCard key={task.id} task={mapTask(task)}
                isAccepted={tab === "mine"}
                onAccept={() => handleAccept(task.id)}
                onComplete={() => handleComplete(task.id)}
                disabled={processing.has(task.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
