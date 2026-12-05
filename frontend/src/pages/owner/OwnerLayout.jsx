
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import OwnerSidebar from "./components/OwnerSidebar";
import OwnerHeader from "./components/OwnerHeader";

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

  const currentPage = pageDetails[location.pathname] || {
    title: "Owner Portal",
    description: "Manage your sports venues and business.",
  };

  return (
    <div className="h-screen overflow-hidden bg-slate-50">
      {/* Fixed Sidebar */}
      <OwnerSidebar />

      {/* Independently Scrollable Main Content */}
      <div className="ml-[260px] flex h-full min-w-0 flex-col overflow-y-auto overflow-x-hidden">
        <OwnerHeader
          title={currentPage.title}
          description={currentPage.description}
          userName={user?.name || "Owner"}
        />

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default OwnerLayout;
