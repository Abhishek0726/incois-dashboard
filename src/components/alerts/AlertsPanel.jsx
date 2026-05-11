import React, { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Info, Bell, Filter, CheckCircle } from "lucide-react";

const ALL_ALERTS = [
  { id: 1, title: "High Wave Alert",         location: "Andaman Sea Region",   time: "2 hrs ago",   severity: "critical", read: false },
  { id: 2, title: "Unusual SST Variation",   location: "North East Coast",     time: "5 hrs ago",   severity: "warning",  read: false },
  { id: 3, title: "Vessel Outside Zone",     location: "Vessel IND-KL-09",     time: "1 day ago",   severity: "caution",  read: false },
  { id: 4, title: "Low Chlorophyll Area",    location: "West Coast Region",    time: "1 day ago",   severity: "info",     read: true  },
  { id: 5, title: "Fleet Concentration",     location: "Gulf of Mannar",       time: "2 days ago",  severity: "warning",  read: true  },
  { id: 6, title: "Storm Warning",           location: "Bay of Bengal North",  time: "3 days ago",  severity: "critical", read: true  },
  { id: 7, title: "Low Catch Volume Zone",   location: "Lakshadweep Sea",      time: "3 days ago",  severity: "info",     read: true  },
  { id: 8, title: "Vessel Signal Lost",      location: "Vessel IND-MH-44",     time: "4 days ago",  severity: "caution",  read: true  },
];

const SEVERITY_CONFIG = {
  critical: { color: "#f43f5e", bg: "rgba(244,63,94,0.12)", Icon: AlertTriangle, label: "Critical" },
  warning:  { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", Icon: AlertTriangle, label: "Warning"  },
  caution:  { color: "#fbbf24", bg: "rgba(251,191,36,0.12)", Icon: AlertTriangle, label: "Caution"  },
  info:     { color: "#3b82f6", bg: "rgba(59,130,246,0.12)", Icon: Info,          label: "Info"     },
};

export default function AlertsPanel() {
  const [filter, setFilter] = useState("all");
  const [alerts, setAlerts] = useState(ALL_ALERTS);

  const filtered = filter === "all" ? alerts : alerts.filter((a) => a.severity === filter);
  const unreadCount = alerts.filter((a) => !a.read).length;

  const markRead = (id) =>
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));

  const markAllRead = () => setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(244,63,94,0.15)" }}
            >
              <Bell size={20} style={{ color: "#f43f5e" }} />
            </div>
            <div>
              <h2 className="text-[18px] font-bold text-white">Alerts & Notifications</h2>
              <p className="text-[12px] text-slate-400">{unreadCount} unread alerts</p>
            </div>
          </div>
          <button
            onClick={markAllRead}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-[12.5px] text-slate-300 hover:text-white transition-all"
            style={{ background: "rgba(12,25,45,0.8)", border: "1px solid rgba(255,255,255,0.1)" }}
          >
            <CheckCircle size={14} />
            Mark all read
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 mb-4">
          <Filter size={14} className="text-slate-500" />
          {["all", "critical", "warning", "caution", "info"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-lg text-[11.5px] font-medium capitalize transition-all"
              style={{
                background: filter === f ? "rgba(59,130,246,0.2)" : "rgba(12,25,45,0.6)",
                border: `1px solid ${filter === f ? "rgba(59,130,246,0.4)" : "rgba(255,255,255,0.08)"}`,
                color: filter === f ? "#93c5fd" : "#64748b",
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Alert list */}
        <div className="flex flex-col gap-2">
          {filtered.map((alert, i) => {
            const cfg = SEVERITY_CONFIG[alert.severity];
            const Icon = cfg.Icon;
            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.25 }}
                className="glass-card p-4 flex items-start gap-3 cursor-pointer group hover:border-blue-500/20 transition-all"
                onClick={() => markRead(alert.id)}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: cfg.bg }}
                >
                  <Icon size={17} style={{ color: cfg.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[13px] font-semibold text-white">{alert.title}</span>
                    {!alert.read && (
                      <span
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: cfg.color }}
                      />
                    )}
                    <span
                      className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full capitalize ml-auto"
                      style={{ background: cfg.bg, color: cfg.color }}
                    >
                      {cfg.label}
                    </span>
                  </div>
                  <div className="text-[12px] text-slate-400">{alert.location}</div>
                </div>
                <span className="text-[11px] text-slate-500 flex-shrink-0">{alert.time}</span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
