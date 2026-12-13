import { useAuth } from "../../../context/AuthContext";

const SuperAdminDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-8 lg:px-10">
      <section className="mb-8">
        <p className="text-xs font-bold tracking-[0.15em] text-indigo-600">
          SUPER ADMIN OVERVIEW
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Welcome back, {user?.name?.split(" ")[0] || "Administrator"}!
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Monitor and manage the KhelaHobe platform from one place.
        </p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">
          Your administration dashboard is being connected to the backend statistics.
        </p>
      </section>
    </div>
  );
};

export default SuperAdminDashboard;
