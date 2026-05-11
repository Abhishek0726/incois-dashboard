import React, { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Share2, Bell, ChevronDown, Calendar, RefreshCw, Wifi, WifiOff } from "lucide-react";
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/flatpickr.css";
import { useDashboardStore } from "../../utils/store";
import { ALERTS } from "../../data/mockData";

export default function Header({ backendStatus, onReload, recordCount }) {
  const { notifOpen, profileOpen, toggleNotif, toggleProfile, closeAll, dateRange, setDateRange } =
    useDashboardStore();

  const panelRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handle = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) closeAll();
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [closeAll]);

  const handleShare = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(window.location.href);
    alert("Dashboard link copied to clipboard!");
  };

  const StatusDot = () => {
    if (backendStatus === "online")
      return <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" style={{ boxShadow: "0 0 6px #10b981" }} />;
    if (backendStatus === "offline")
      return <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />;
    return <span className="w-2 h-2 rounded-full bg-amber-400 inline-block animate-pulse" />;
  };

  return (
    <header
      className="flex-shrink-0 flex items-center justify-between px-5"
      style={{
        height: 72,
        background: "rgba(3,18,38,0.97)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        backdropFilter: "blur(12px)",
        position: "relative",
        zIndex: 40,
      }}
    >
      {/* ── Left ── */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-[19px] font-bold text-sky-50 tracking-tight">
            Fisheries Intelligence Platform
          </h1>
          <div className="flex items-center gap-1.5 ml-2">
            <StatusDot />
            <span className="text-[11px] text-slate-500">
              {backendStatus === "online"
                ? `${recordCount ?? 0} records`
                : backendStatus === "connecting"
                ? "Connecting…"
                : "Offline"}
            </span>
          </div>
        </div>
        <p className="text-[12px] text-slate-400 mt-0.5">
          Advanced geospatial insights for sustainable fisheries and ocean resource management
        </p>
      </div>

      {/* ── Right controls ── */}
      <div className="flex items-center gap-2" ref={panelRef}>

        {/* Date range picker */}
        <Flatpickr
          options={{
            mode: "range",
            dateFormat: "M d, Y",
            defaultDate: ["May 01, 2024", "May 31, 2024"],
            onClose: (dates, str) => { if (dates.length === 2) setDateRange(str); },
          }}
          render={({ defaultValue, value, ...props }, ref) => (
            <button
              {...props}
              ref={ref}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-[12.5px] font-medium text-slate-300 hover:text-white transition-all"
              style={{
                background: "rgba(12,25,45,0.8)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <Calendar size={14} className="text-blue-400" />
              {dateRange}
              <ChevronDown size={13} className="text-slate-500 ml-1" />
            </button>
          )}
        />

        {/* Share */}
        <button
          onClick={handleShare}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-[12.5px] font-medium text-slate-300 hover:text-white transition-all"
          style={{ background: "rgba(12,25,45,0.8)", border: "1px solid rgba(255,255,255,0.1)" }}
        >
          <Share2 size={14} />
          Share
        </button>

        {/* Refresh */}
        <button
          onClick={onReload}
          title="Reload data"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white transition-all"
          style={{ background: "rgba(12,25,45,0.8)", border: "1px solid rgba(255,255,255,0.1)" }}
        >
          <RefreshCw size={15} />
        </button>

        {/* Notification bell */}
        <div className="relative">
          <button
            onClick={toggleNotif}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white transition-all relative"
            style={{ background: "rgba(12,25,45,0.8)", border: "1px solid rgba(255,255,255,0.1)" }}
          >
            <Bell size={16} />
            <span
              className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full pulse-ring"
              style={{ border: "1.5px solid #031226" }}
            />
          </button>

          {/* Notification Panel */}
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="notif-panel glass-card"
                style={{ top: 48, right: 0, position: "absolute" }}
              >
                <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                  <span className="font-semibold text-[13.5px] text-white">Recent Alerts</span>
                  <button className="text-[11px] text-blue-400 hover:text-blue-300">View All</button>
                </div>
                {ALERTS.map((a) => (
                  <div key={a.id} className="flex gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors cursor-pointer" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 text-sm" style={{ background: a.bgColor, color: a.color }}>⚠</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[12.5px] font-semibold text-white">{a.title}</div>
                      <div className="text-[11px] text-slate-400">{a.location}</div>
                    </div>
                    <span className="text-[10.5px] text-slate-500 flex-shrink-0">{a.time}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Avatar */}
        <div className="relative">
          <button
            onClick={toggleProfile}
            className="flex items-center gap-1.5"
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold text-white"
              style={{ background: "linear-gradient(135deg, #2563eb, #7c3aed)", border: "2px solid rgba(99,102,241,0.4)" }}
            >
              AD
            </div>
            <ChevronDown size={13} className="text-slate-500" />
          </button>

          {/* Profile dropdown */}
          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="profile-dropdown glass-card p-2"
                style={{ top: 48, right: 0, position: "absolute", minWidth: 180 }}
              >
                <div className="px-3 py-2 border-b border-white/5 mb-1">
                  <div className="text-[13px] font-semibold text-white">Admin Dasari</div>
                  <div className="text-[11px] text-slate-400">admin@incois.gov.in</div>
                </div>
                {["Profile Settings", "Preferences", "API Keys", "Help & Support"].map((item) => (
                  <button key={item} className="w-full text-left px-3 py-2 text-[12.5px] text-slate-300 hover:text-white hover:bg-white/[0.05] rounded-lg transition-colors">
                    {item}
                  </button>
                ))}
                <div className="border-t border-white/5 mt-1 pt-1">
                  <button onClick={() => { sessionStorage.clear(); window.location.reload(); }} className="w-full text-left px-3 py-2 text-[12.5px] text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors">
                    Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
