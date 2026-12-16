import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { SessionLoadingScreen } from "../components/LoadingState";

function GuestRoute() {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  const dashboardPath = {
    CUSTOMER: "/customer/dashboard",
    OWNER: "/owner/dashboard",
    SUPER_ADMIN: "/super-admin/dashboard",
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Checking your session...
          </p>
        </div>
      </div>
    );
  }

  const currentPath = location.pathname;

  // Authenticated users may continue browsing public marketplace pages.
  // Only authentication pages should redirect an existing session to its dashboard.
  if (user && (currentPath === "/login" || currentPath === "/register")) {
    return (
      <Navigate
        to={dashboardPath[user.role] || "/"}
        replace
      />
    );
  }

  return <Outlet />;
}

export default GuestRoute;