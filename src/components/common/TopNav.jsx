import { Siren, Bell, LogOut } from "lucide-react";

export function TopNav({ screen, onLogout, userName }) {
  const labels = {
    auth: "",
    requester: "Requester Portal",
    volunteer: "Volunteer Dashboard",
    admin: "Admin Command Center",
  };

  return (
    <header className="border-b border-border px-4 md:px-6 h-14 flex items-center justify-between shrink-0 z-30 bg-card text-foreground transition-colors">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg flex items-center justify-center bg-primary text-primary-foreground shadow-xs">
            <Siren size={18} />
          </div>
          <span className="font-['Outfit'] font-black text-lg tracking-tight text-foreground">
            Aid<span className="text-primary">Sync</span>
          </span>
        </div>
        {screen !== "auth" && (
          <>
            <div className="w-px h-4 bg-border" />
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-[0.15em] hidden sm:inline">
              {labels[screen]}
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        {screen !== "auth" && (
          <>
            <button className="relative p-2 rounded-lg hover:bg-muted/60 transition-colors text-muted-foreground hover:text-foreground cursor-pointer" title="Notifications">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 size-1.5 bg-destructive rounded-full" />
            </button>
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-muted/60 cursor-pointer transition-colors border border-transparent hover:border-border">
              <div className="size-7 rounded-full flex items-center justify-center bg-primary/20 border border-primary/40 text-primary">
                <span className="text-xs font-bold">
                  {userName ? userName[0].toUpperCase() : "U"}
                </span>
              </div>
              <span className="text-sm font-medium hidden md:block text-foreground">
                {userName}
              </span>
            </div>
            <button
              onClick={onLogout}
              className="p-2 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive cursor-pointer"
              title="Sign Out"
            >
              <LogOut size={18} />
            </button>
          </>
        )}
      </div>
    </header>
  );
}
