import { useState } from "react";
import { X, MapPin, Phone } from "lucide-react";
import { URGENCY_CONFIG, NEED_ICONS, NEED_COLORS, NEED_TYPES, URGENCY_LEVELS } from "../../constants/themeConstants.jsx";

export function NewRequestModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    type: "Food & Water",
    urgency: "Medium",
    location: "",
    description: "",
    contact: "",
    phone: "",
  });

  const inputCls = `w-full border border-border bg-input-background text-foreground rounded-xl px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary placeholder:text-muted-foreground font-['Inter']`;

  const handleSubmit = () => {
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-background/80 backdrop-blur-md">
      <div className="w-full md:max-w-xl max-h-[92vh] overflow-y-auto rounded-t-2xl md:rounded-2xl border border-border bg-card shadow-2xl text-foreground">
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 z-10 bg-card">
          <div>
            <h3 className="font-['Outfit'] font-semibold text-lg text-foreground">New Relief Request</h3>
            <p className="text-xs mt-0.5 text-muted-foreground font-medium">All fields required</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-5">
          {/* Need type */}
          <div>
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.15em] mb-2 text-muted-foreground">Need Type</p>
            <div className="grid grid-cols-2 gap-2">
              {NEED_TYPES.map(t => (
                <button key={t} onClick={() => setForm({ ...form, type: t })}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-semibold transition-all text-left cursor-pointer ${
                    form.type === t
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}>
                  <span className={NEED_COLORS[t]}>
                    {NEED_ICONS[t]}
                  </span>
                  {t}
                </button>
              ))}
            </div>
          </div>
          {/* Urgency */}
          <div>
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.15em] mb-2 text-muted-foreground">Urgency Level</p>
            <div className="flex gap-2">
              {URGENCY_LEVELS.map(u => {
                const c = URGENCY_CONFIG[u];
                return (
                  <button key={u} onClick={() => setForm({ ...form, urgency: u })}
                    className={`flex-1 py-2 rounded-xl text-xs font-mono font-semibold border transition-all cursor-pointer ${
                      form.urgency === u ? `${c.bg} ${c.color} ring-1 ${c.ring} border-transparent` : "border-border text-muted-foreground bg-background"
                    }`}>
                    {u}
                  </button>
                );
              })}
            </div>
          </div>
          {/* Location */}
          <div>
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.15em] mb-2 text-muted-foreground">Location</p>
            <div className="relative">
              <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="text" placeholder="Street address, landmark, or GPS coordinates"
                value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}
                className={inputCls + " pl-9"} />
            </div>
          </div>
          {/* Description */}
          <div>
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.15em] mb-2 text-muted-foreground">Situation</p>
            <textarea placeholder="Describe your situation, number of people affected, immediate needs..."
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              rows={3} className={inputCls + " resize-none"} />
          </div>
          {/* Contact */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-mono font-semibold uppercase tracking-[0.15em] mb-2 text-muted-foreground">Contact Name</p>
              <input type="text" placeholder="Full name" value={form.contact}
                onChange={e => setForm({ ...form, contact: e.target.value })}
                className={inputCls} />
            </div>
            <div>
              <p className="text-xs font-mono font-semibold uppercase tracking-[0.15em] mb-2 text-muted-foreground">Phone</p>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input type="tel" placeholder="+880 1XXX XXXXXX" value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  className={inputCls + " pl-9"} />
              </div>
            </div>
          </div>
          <button onClick={handleSubmit}
            className="w-full font-bold py-3 rounded-xl text-sm transition-all hover:opacity-90 bg-primary text-primary-foreground shadow-md cursor-pointer">
            Submit Emergency Request
          </button>
        </div>
      </div>
    </div>
  );
}
