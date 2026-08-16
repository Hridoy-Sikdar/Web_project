import { useState, useEffect, useCallback } from "react";
import { RefreshCw, BarChart3, Activity, AlertTriangle, Package, Users } from "lucide-react";
import * as adminService from "../services/adminService.js";
import * as resourceService from "../services/resourceService.js";
import * as requestService from "../services/requestService.js";
import { AdminOverview } from "../components/admin/AdminOverview.jsx";
import { VerificationQueue } from "../components/admin/VerificationQueue.jsx";
import { ResourceInventory } from "../components/admin/ResourceInventory.jsx";
import { VolunteerRoster } from "../components/admin/VolunteerRoster.jsx";
import { RequestDetailDrawer } from "../components/admin/RequestDetailDrawer.jsx";

export function AdminPage() {
  const [metrics, setMetrics] = useState(null);
  const [queue, setQueue] = useState([]);
  const [resources, setResources] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [detailReq, setDetailReq] = useState(null);
  const [adminTab, setAdminTab] = useState("overview");
  const [isSyncing, setIsSyncing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [metricsData, queueData, resourcesData, volunteersData] = await Promise.all([
        adminService.getMetrics(),
        requestService.listMyRequests(),
        resourceService.listResources(),
        adminService.getVolunteers(),
      ]);
      setMetrics(metricsData);
      setQueue(queueData);
      setResources(resourcesData);
      setVolunteers(volunteersData);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleSync = async () => {
    setIsSyncing(true);
    await fetchAll();
    setIsSyncing(false);
  };

  const handleVerify = async (id) => {
    try {
      await requestService.patchStatus(id, 'VERIFIED', 'Verified by admin');
      await fetchAll();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleReject = async (id) => {
    try {
      await requestService.patchStatus(id, 'CANCELLED', 'Rejected by admin');
      await fetchAll();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleAllocate = async (data) => {
    await resourceService.allocateResource(data);
    await fetchAll();
  };

  const handleCreateResource = async (data) => {
    await resourceService.createResource(data);
    await fetchAll();
  };

  const handleUpdateResource = async (id, data) => {
    await resourceService.updateResource(id, data);
    await fetchAll();
  };

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," +
      ["ID,Type,Urgency,Location,Status", ...queue.map(r => `${r.id},"${r.need_type}",${r.urgency},"${r.location}",${r.status}`)].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "aidsync_requests.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const pending  = Array.isArray(queue) ? queue.filter(r => r.status === "PENDING").length : 0;
  const avail    = Array.isArray(volunteers) ? volunteers.filter(v => v.status === "AVAILABLE").length : 0;
  const lowStock = Array.isArray(resources) ? resources.filter(r => r.quantity <= r.low_stock_threshold).length : 0;

  const tabs = [
    { key: "overview",   label: "Overview",                         icon: <Activity size={16} /> },
    { key: "queue",      label: `Verify Queue (${pending})`,        icon: <AlertTriangle size={16} /> },
    { key: "resources",  label: "Resources",                        icon: <Package size={16} /> },
    { key: "volunteers", label: "Volunteers",                       icon: <Users size={16} /> },
  ];

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw size={20} className="animate-spin" />
          <span className="text-sm font-medium">Loading admin panel...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <AlertTriangle size={32} className="mx-auto text-destructive" />
          <p className="text-sm text-muted-foreground">Failed to load: {error}</p>
          <button onClick={handleSync}
            className="text-xs font-semibold px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-all cursor-pointer">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background text-foreground transition-colors">
      <div className="border-b border-border px-4 md:px-6 py-4 bg-card/60">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.15em] mb-1 text-muted-foreground font-semibold">
              Admin Command Center
            </p>
            <h2 className="font-['Outfit'] font-bold text-xl flex items-center gap-2 text-foreground">
              District 7 Flood Response
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full animate-pulse bg-destructive/15 text-destructive border border-destructive/30">
                LIVE
              </span>
            </h2>
          </div>
          <div className="flex gap-2">
            <button onClick={handleSync} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 transition-all cursor-pointer">
              <RefreshCw size={15} className={isSyncing ? "animate-spin" : ""} /> {isSyncing ? "Syncing..." : "Sync"}
            </button>
            <button onClick={handleExport} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground transition-all cursor-pointer">
              <BarChart3 size={15} /> Export
            </button>
          </div>
        </div>
      </div>

      <div className="border-b border-border px-4 md:px-6 bg-card/30">
        <div className="max-w-7xl mx-auto flex">
          {tabs.map(({ key, label, icon }) => (
            <button key={key} onClick={() => setAdminTab(key)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                adminTab === key
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}>
              {icon}{label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        {adminTab === "overview" && metrics && (
          <AdminOverview
            metrics={metrics}
            queue={queue}
            volunteers={volunteers}
            pending={metrics.pending}
            verified={metrics.verified}
            inProgress={metrics.inProgress}
            completed={metrics.completed}
            totalRequests={metrics.totalRequests}
            avail={avail}
            lowStock={lowStock}
            totalVolunteers={metrics.totalVolunteers}
          />
        )}
        {adminTab === "queue" && (
          <VerificationQueue
            queue={queue}
            pending={pending}
            onVerify={handleVerify}
            onReject={handleReject}
            onViewDetail={(req) => setDetailReq(req)}
          />
        )}
        {adminTab === "resources" && (
          <ResourceInventory
            resources={resources}
            lowStock={lowStock}
            onAllocate={handleAllocate}
            onCreateResource={handleCreateResource}
            onUpdateResource={handleUpdateResource}
            requestOptions={queue.filter(r => r.status !== 'CANCELLED' && r.status !== 'COMPLETED')}
          />
        )}
        {adminTab === "volunteers" && (
          <VolunteerRoster
            volunteers={volunteers}
          />
        )}
      </div>

      {detailReq && (
        <RequestDetailDrawer
          detailReq={detailReq}
          onClose={() => setDetailReq(null)}
          onVerify={handleVerify}
          onReject={handleReject}
        />
      )}
    </div>
  );
}
