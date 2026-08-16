import { Utensils, HeartPulse, Tent, Siren } from "lucide-react";

export const URGENCY_LEVELS = ["Low", "Medium", "High", "Critical"];
export const NEED_TYPES = ["Food & Water", "Medical Supplies", "Emergency Shelter", "Rescue Assistance"];

export const URGENCY_CONFIG = {
  Critical: { color: "text-red-400",    bg: "bg-red-500/15",    ring: "ring-red-500/40",    dot: "bg-red-500" },
  High:     { color: "text-amber-400",  bg: "bg-amber-500/15",  ring: "ring-amber-500/40",  dot: "bg-amber-400"  },
  Medium:   { color: "text-sky-400",    bg: "bg-sky-500/15",    ring: "ring-sky-500/40",    dot: "bg-sky-400"    },
  Low:      { color: "text-teal-400",   bg: "bg-teal-500/15",   ring: "ring-teal-500/40",   dot: "bg-teal-400"   },
};

export const NEED_ICONS = {
  "Food & Water":       <Utensils size={16} />,
  "Medical Supplies":   <HeartPulse size={16} />,
  "Emergency Shelter":  <Tent size={16} />,
  "Rescue Assistance":  <Siren size={16} />,
};

export const NEED_COLORS = {
  "Food & Water":       "text-teal-400",
  "Medical Supplies":   "text-sky-400",
  "Emergency Shelter":  "text-amber-400",
  "Rescue Assistance":  "text-red-400",
};

export const STATUS_STEPS = ["Pending", "Verified", "In Progress", "Completed"];

