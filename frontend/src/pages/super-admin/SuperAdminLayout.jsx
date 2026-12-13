import { useState } from "react";
import { Outlet } from "react-router-dom";
import SuperAdminSidebar from "./components/SuperAdminSidebar";
import SuperAdminHeader from "./components/SuperAdminHeader";

const SuperAdminLayout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="h-screen overflow-hidden bg-slate-50">
      <SuperAdminSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((previous) => !previous)}
      />

      <div
        className={`h-screen overflow-y-auto overflow-x-hidden transition-all duration-300 ${
          sidebarCollapsed ? "ml-[80px]" : "ml-[260px]"
        }`}
      >
        <SuperAdminHeader />
        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default SuperAdminLayout;
