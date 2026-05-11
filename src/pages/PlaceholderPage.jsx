import React from "react";
import { motion } from "framer-motion";
import { Construction } from "lucide-react";

const PAGE_LABELS = {
  ocean:    "Weather & Ocean",
  vessels:  "Vessel Monitoring",
  reports:  "Reports",
  upload:   "Data Upload",
  settings: "Settings",
  users:    "User Management",
};

export default function PlaceholderPage({ page }) {
  const label = PAGE_LABELS[page] || page;
  return (
    <div className="h-full flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.2)" }}
        >
          <Construction size={28} style={{ color: "#60a5fa" }} />
        </div>
        <h2 className="text-[18px] font-bold text-white mb-2">{label}</h2>
        <p className="text-[13px] text-slate-400 max-w-xs">
          This module is under development and will be available in the next release.
        </p>
        <div
          className="mt-6 px-4 py-2 rounded-lg text-[12px] text-blue-400 inline-block"
          style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.15)" }}
        >
          Coming Soon
        </div>
      </motion.div>
    </div>
  );
}
