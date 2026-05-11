import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Ship, Fish, Target, Bell, Thermometer, Leaf,
  TrendingUp, TrendingDown,
} from "lucide-react";
import { KPI_DATA } from "../../data/mockData";
import { animateCount } from "../../utils/helpers";

const ICON_MAP = {
  ship: Ship, fish: Fish, target: Target,
  bell: Bell, thermometer: Thermometer, leaf: Leaf,
};

function KPICard({ item, realValue, index }) {
  const valRef = useRef(null);
  const Icon = ICON_MAP[item.icon];

  useEffect(() => {
    const target = realValue != null ? realValue : item.value;
    const decimals = target % 1 !== 0 ? (String(target).split(".")[1]?.length || 1) : 0;
    const delay = setTimeout(() => {
      animateCount(valRef.current, target, 1000, decimals);
    }, index * 100);
    return () => clearTimeout(delay);
  }, [realValue, item.value, index]);

  const delta = item.delta;
  const isPositive = item.positive;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="glass-card p-4 flex items-center gap-3 flex-1 min-w-0 group hover:border-blue-500/20 transition-all duration-200"
      style={{ cursor: "default" }}
    >
      {/* Icon */}
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform"
        style={{ background: item.glowColor, boxShadow: `0 0 16px ${item.glowColor}` }}
      >
        {Icon && <Icon size={20} style={{ color: item.color }} />}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-medium text-slate-400 mb-1 whitespace-nowrap overflow-hidden text-ellipsis">
          {item.label}
        </div>
        <div
          ref={valRef}
          className="text-[22px] font-bold text-white leading-none font-mono"
          style={{ fontFamily: "'DM Mono', monospace" }}
        >
          {item.display}
        </div>
        <div className={`flex items-center gap-1 mt-1.5 text-[11px] font-semibold ${isPositive ? "text-emerald-400" : "text-red-400"}`}>
          {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {delta} {item.deltaLabel}
        </div>
      </div>
    </motion.div>
  );
}

export default function KPICards({ stats }) {
  // Override catch from real data if available
  const overrides = {};
  if (stats) {
    if (stats.total)      overrides.vessels = stats.total;
    if (stats.totalCatch) overrides.catch   = stats.totalCatch;
  }

  return (
    <div
      className="flex-shrink-0 flex"
      style={{
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        background: "rgba(3,12,28,0.6)",
      }}
    >
      {KPI_DATA.map((item, i) => (
        <React.Fragment key={item.id}>
          <KPICard
            item={item}
            realValue={overrides[item.id]}
            index={i}
          />
          {i < KPI_DATA.length - 1 && (
            <div style={{ width: 1, background: "rgba(255,255,255,0.06)", flexShrink: 0 }} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
