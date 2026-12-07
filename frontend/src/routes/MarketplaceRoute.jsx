
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function MarketplaceRoute() {
  const { user, authLoading } = useAuth();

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

  if (user?.role === "OWNER") {
    return <Navigate to="/owner/dashboard" replace />;
  }

  return <Outlet />;
}

export default MarketplaceRoute;
