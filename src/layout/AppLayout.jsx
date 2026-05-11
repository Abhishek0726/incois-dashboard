import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import Sidebar from "../components/sidebar/Sidebar";
import Header from "../components/header/Header";
import Dashboard from "../pages/Dashboard";
import MapExplorer from "../pages/MapExplorer";
import Analytics from "../pages/Analytics";
import AlertsPanel from "../components/alerts/AlertsPanel";
import PlaceholderPage from "../pages/PlaceholderPage";
import { useDashboardStore } from "../utils/store";

export default function AppLayout({ records, loading, error, backendStatus, onReload }) {
  const { activePage } = useDashboardStore();

  const pageVariants = {
    initial: { opacity: 0, x: 6 },
    animate: { opacity: 1, x: 0 },
    exit:    { opacity: 0, x: -6 },
  };

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":  return <Dashboard records={records} loading={loading} error={error} />;
      case "map":        return <MapExplorer records={records} />;
      case "analytics":  return <Analytics records={records} />;
      case "alerts":     return <AlertsPanel />;
      default:           return <PlaceholderPage page={activePage} />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: "linear-gradient(135deg,#020817 0%,#031226 40%,#071f3a 80%,#020c1b 100%)" }}>
      {/* Sidebar */}
      <Sidebar />

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          backendStatus={backendStatus}
          onReload={onReload}
          recordCount={records.length}
        />

        {/* Page content */}
        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="h-full"
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
