
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import OwnerSidebar from "./components/OwnerSidebar";
import OwnerHeader from "./components/OwnerHeader";
import PageTransition from "../../components/PageTransition";

const pageDetails = {
  "/owner/dashboard": {
    title: "Dashboard",
    description: "Manage your sports venues and bookings.",
  },
  "/owner/venues": {
    title: "My Venues",
    description: "Manage your venues and monitor their performance.",
  },
  "/owner/bookings": {
    title: "Bookings",
    description: "Manage reservations and verify customer payments.",
  },
  "/owner/resources": {
    title: "Resources",
    description:
      "Manage the courts, fields, tables and gaming stations at your venues.",
  },
  "/owner/activity-requests": {
    title: "Activity Requests",
    description: "Track your requested activities.",
  },
  "/owner/area-requests": {
    title: "Area Requests",
    description: "Track your requested locations.",
  },
  "/owner/reviews": {
    title: "Customer Reviews",
    description: "See what customers think about your venues.",
  },
};

const OwnerLayout = () => {
  const location = useLocation();
  const { user } = useAuth();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const currentPage = pageDetails[location.pathname] || {
    title: "Owner Portal",
    description: "Manage your sports venues and business.",
  };

  const toggleSidebar = () => {
    setSidebarCollapsed((previous) => !previous);
  };

  return (
    <div className="h-dvh overflow-hidden bg-slate-50">
      {/* Fixed Sidebar */}
      <OwnerSidebar
        mobileOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggle={toggleSidebar}
      />

      {mobileSidebarOpen && <button type="button" aria-label="Close navigation menu" onClick={() => setMobileSidebarOpen(false)} className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden" />}

      {/* Main Content */}
      <div className={`flex h-dvh min-w-0 flex-col overflow-hidden transition-[margin] duration-300 ease-in-out ${sidebarCollapsed ? "lg:ml-[80px]" : "lg:ml-[260px]"}`}>

        <OwnerHeader
          title={currentPage.title}
          description={currentPage.description}
          userName={user?.name || "Owner"}
          onMenuClick={() => setMobileSidebarOpen(true)}
        />

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
          <PageTransition />
        </main>
      </div>
    </div>
  );
};

export default OwnerLayout;
