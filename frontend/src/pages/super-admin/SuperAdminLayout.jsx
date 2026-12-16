import { useState } from "react";

import SuperAdminSidebar from "./components/SuperAdminSidebar";
import SuperAdminHeader from "./components/SuperAdminHeader";
import PageTransition from "../../components/PageTransition";

const SuperAdminLayout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="h-dvh overflow-hidden bg-slate-50">
      <SuperAdminSidebar
        mobileOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((previous) => !previous)}
      />

      {mobileSidebarOpen && <button type="button" aria-label="Close navigation menu" onClick={() => setMobileSidebarOpen(false)} className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden" />}

      <div data-super-admin-scroll-container="true"
        className={`h-dvh min-w-0 overflow-y-auto overflow-x-hidden transition-all duration-300 ${sidebarCollapsed ? "lg:ml-[80px]" : "lg:ml-[260px]"}`}>
        <SuperAdminHeader onMenuClick={() => setMobileSidebarOpen(true)} />
        <main className="min-w-0">
          <PageTransition />
        </main>
      </div>
    </div>
  );
};

export default SuperAdminLayout;
