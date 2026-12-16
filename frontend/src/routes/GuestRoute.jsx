import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function GuestRoute() {
  const { user, authLoading } = useAuth();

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

  // Public marketplace and authentication pages are guest-only.
  // Authenticated users are redirected to their role-specific portal.
  if (user) {
    return <Navigate to={dashboardPath[user.role] || "/"} replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
