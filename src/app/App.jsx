import { TopNav } from "../components/common/TopNav.jsx";
import { LandingPage } from "../pages/LandingPage.jsx";
import { RequesterPage } from "../pages/RequesterPage.jsx";
import { VolunteerPage } from "../pages/VolunteerPage.jsx";
import { AdminPage } from "../pages/AdminPage.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function Dashboard({ user, onLogout }) {
  const page = user.role === "ADMIN" ? "admin" : user.role === "VOLUNTEER" ? "volunteer" : "requester";
  return (
    <>
      <TopNav screen={page} onLogout={onLogout} userName={user.name} />
      <div className="flex-1 overflow-hidden flex flex-col bg-background text-foreground">
        {page === "requester" && <RequesterPage userName={user.name} />}
        {page === "volunteer" && <VolunteerPage userName={user.name} />}
        {page === "admin" && <AdminPage />}
      </div>
    </>
  );
}

export default function App() {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="size-full flex items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-2">
          <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-muted-foreground">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="size-full flex flex-col overflow-hidden font-['Inter'] bg-background text-foreground transition-colors">
      {user ? <Dashboard user={user} onLogout={logout} /> : <LandingPage />}
    </div>
  );
}
