import { useState, useEffect } from "react";
import { Siren, AlertCircle, RefreshCw } from "lucide-react";
import * as requestService from "../services/requestService.js";
import { RequestCard } from "../components/requester/RequestCard.jsx";
import { NewRequestModal } from "../components/requester/NewRequestModal.jsx";

const STATUS_MAP = {
  'PENDING': 'Pending',
  'VERIFIED': 'Verified',
  'IN_PROGRESS': 'In Progress',
  'COMPLETED': 'Completed',
  'CANCELLED': 'Cancelled',
};

const URGENCY_MAP = {
  'LOW': 'Low',
  'MEDIUM': 'Medium',
  'HIGH': 'High',
  'CRITICAL': 'Critical',
};

function normalizeRequest(r) {
  return {
    ...r,
    type: r.need_type,
    urgency: URGENCY_MAP[r.urgency] || r.urgency,
    status: STATUS_MAP[r.status] || r.status,
    updates: [],
    submittedAt: r.created_at,
  };
}

export function RequesterPage({ userName }) {
  const [showModal, setShowModal] = useState(false);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRequests = () => {
    setLoading(true);
    setError(null);
    requestService.listMyRequests()
      .then(data => setRequests(data.map(normalizeRequest)))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  const fetchAudit = (id) => requestService.getRequest(id).then(detail => detail.auditLogs || []);

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAddRequest = async (form) => {
    try {
      const newReq = await requestService.createRequest({
        need_type: form.type,
        description: form.description,
        location: form.location,
        urgency: form.urgency.toUpperCase(),
        contact_name: form.contact,
        contact_phone: form.phone,
      });
      setRequests([normalizeRequest(newReq), ...requests]);
      setShowModal(false);
    } catch (err) {
      alert(err.message);
    }
  };

  const active = requests.filter(r => r.status !== "Completed" && r.status !== "Cancelled").length;

  if (error) {
    return (
      <div className="flex-1 overflow-y-auto bg-background text-foreground">
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-12">
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center space-y-3">
            <AlertCircle className="mx-auto text-destructive" size={32} />
            <p className="text-sm text-foreground/90">{error}</p>
            <button onClick={fetchRequests}
              className="inline-flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-all cursor-pointer">
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background text-foreground transition-colors">
      <div className="border-b border-border px-4 md:px-6 py-4 bg-card/60">
        <div className="max-w-4xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.15em] mb-1 text-muted-foreground font-semibold">
              Requester Portal
            </p>
            <h2 className="font-['Outfit'] font-bold text-xl text-foreground">Welcome, {userName || "Requester"}</h2>
          </div>
          <div className="flex gap-5">
            {[
              { v: active,   label: "Active",   color: "text-amber-500" },
              { v: requests.filter(r => r.status === "Completed").length, label: "Resolved", color: "text-emerald-500" },
              { v: requests.length, label: "Total", color: "text-foreground" },
            ].map((s, i, arr) => (
              <div key={s.label} className="flex items-center gap-4">
                <div className="text-center">
                  <p className={`font-mono font-black text-2xl ${s.color}`}>{s.v}</p>
                  <p className="text-xs text-muted-foreground font-medium">{s.label}</p>
                </div>
                {i < arr.length - 1 && <div className="h-8 w-px bg-border" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 space-y-5">
        <button onClick={() => setShowModal(true)}
          className="w-full rounded-2xl p-5 flex items-center justify-between group transition-all hover:opacity-95 active:scale-[0.995] bg-primary text-primary-foreground border border-primary/40 shadow-lg cursor-pointer">
          <div className="text-left">
            <p className="font-['Outfit'] font-bold text-xl">Submit Relief Request</p>
            <p className="text-sm mt-0.5 opacity-90">
              Report your situation and request emergency assistance
            </p>
          </div>
          <div className="size-11 rounded-xl flex items-center justify-center bg-white/20 border border-white/30 backdrop-blur-xs">
            <Siren size={22} className="text-primary-foreground" />
          </div>
        </button>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-['Outfit'] font-semibold text-lg text-foreground">My Requests</h3>
            <span className="text-xs font-mono text-muted-foreground font-medium">
              {loading ? "Loading..." : `${requests.length} total`}
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="size-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : requests.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center">
              <p className="text-sm text-muted-foreground font-medium">No relief requests yet</p>
              <p className="text-xs text-muted-foreground mt-1">Click above to submit your first request</p>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map(req => <RequestCard key={req.id} req={req} fetchAudit={fetchAudit} />)}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <NewRequestModal onClose={() => setShowModal(false)} onSubmit={handleAddRequest} />
      )}
    </div>
  );
}
