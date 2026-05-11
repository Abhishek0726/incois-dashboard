import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Map, LineChart, Waves, Anchor, Bell,
  FileText, UploadCloud, Settings, Users, ChevronLeft,
  ChevronRight, Eye, EyeOff, Layers,
} from "lucide-react";
import { useDashboardStore } from "../../utils/store";
import { NAV_ITEMS, LAYERS } from "../../data/mockData";

const ICON_MAP = {
  "layout-dashboard": LayoutDashboard,
  map: Map,
  "line-chart": LineChart,
  waves: Waves,
  anchor: Anchor,
  bell: Bell,
  "file-text": FileText,
  "upload-cloud": UploadCloud,
  settings: Settings,
  users: Users,
};

export default function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, activePage, setActivePage, layers, toggleLayer } =
    useDashboardStore();

  const w = sidebarCollapsed ? 64 : 250;

  return (
    <motion.aside
      animate={{ width: w }}
      transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
      className="flex-shrink-0 h-full flex flex-col relative z-50"
      style={{
        background: "linear-gradient(180deg, #031a38 0%, #020f22 100%)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        overflow: "hidden",
      }}
    >
      {/* ── Brand ── */}
      <div
        className="flex items-center gap-3 px-4 py-5"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", minHeight: 72 }}
      >
        {/* Logo */}
        <div
          className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #0369a1, #0ea5e9)", boxShadow: "0 0 16px rgba(14,165,233,0.35)" }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" opacity="0.3"/>
            <path d="M7 13c1.5-2.5 4-3 7-1.5s5 .5 6-2" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
            <circle cx="9.5" cy="10.5" r="1.5" fill="white"/>
          </svg>
        </div>

        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
              className="min-w-0"
            >
              <div className="text-base font-bold text-sky-50 tracking-wide">INCOIS</div>
              <div className="text-[9.5px] text-slate-400 leading-tight mt-0.5" style={{ maxWidth: 155 }}>
                Indian National Centre for Ocean Information Services
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 overflow-y-auto py-3 px-2" style={{ scrollbarWidth: "none" }}>
        {!sidebarCollapsed && (
          <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-2 mb-2">
            Main Menu
          </div>
        )}
        {NAV_ITEMS.map((item) => {
          const Icon = ICON_MAP[item.icon];
          const active = activePage === item.id;
          return (
            <motion.button
              key={item.id}
              whileHover={{ x: sidebarCollapsed ? 0 : 2 }}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center gap-2.5 rounded-lg mb-0.5 transition-all duration-150 relative ${
                sidebarCollapsed ? "justify-center px-0 py-2.5" : "px-3 py-2.5"
              } ${active ? "nav-active" : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"}`}
            >
              {Icon && (
                <Icon
                  size={17}
                  className={`flex-shrink-0 ${active ? "text-blue-400" : ""}`}
                />
              )}
              <AnimatePresence>
                {!sidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-[13px] font-medium whitespace-nowrap flex-1 text-left"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {!sidebarCollapsed && item.badge && (
                <span className="text-[10px] font-bold bg-red-500 text-white px-1.5 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </motion.button>
          );
        })}

        {/* ── Layers Section ── */}
        <div className="mt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 12 }}>
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2 px-2 mb-2">
              <Layers size={14} className="text-slate-500" />
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Layers</span>
            </div>
          )}
          {LAYERS.map((layer) => (
            <div
              key={layer.id}
              className={`flex items-center gap-2 rounded-lg mb-0.5 ${
                sidebarCollapsed ? "justify-center px-0 py-2" : "px-2 py-2"
              }`}
            >
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: layer.color }}
              />
              <AnimatePresence>
                {!sidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-[12.5px] text-slate-400 flex-1"
                  >
                    {layer.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {!sidebarCollapsed && (
                <button
                  onClick={() => toggleLayer(layer.id)}
                  className="text-slate-500 hover:text-slate-300 transition-colors p-0.5"
                >
                  {layers[layer.id] ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              )}
            </div>
          ))}
        </div>
      </nav>

      {/* ── Collapse button ── */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "10px 12px" }}>
        <button
          onClick={toggleSidebar}
          className={`w-full flex items-center gap-2 py-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] transition-all ${
            sidebarCollapsed ? "justify-center" : "px-2"
          }`}
        >
          {sidebarCollapsed ? (
            <ChevronRight size={16} />
          ) : (
            <>
              <ChevronLeft size={16} />
              <span className="text-[12.5px] font-medium">Collapse</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
