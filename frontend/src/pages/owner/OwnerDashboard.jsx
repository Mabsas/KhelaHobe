
import OverviewStats from "./components/OverviewStats";
import RecentBookings from "./components/RecentBookings";
import VenueOverview from "./components/VenueOverview";
import { useAuth } from "../../context/AuthContext";

const OwnerDashboard = () => {
  const { user } = useAuth();

  return (
    <main className="min-h-screen min-w-0 bg-slate-50 px-4 py-5 sm:px-6 sm:py-8 lg:px-10">
      {/* Welcome section */}
      <section className="mb-8">
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Welcome back, {user?.name?.split(" ")[0] || "Owner"}!
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Here's what's happening with your venues today.
        </p>
      </section>

      {/* Dashboard statistics */}
      <div className="mt-8">
        <OverviewStats />
      </div>

      {/* Venue overview */}
      <div className="mt-8">
        <VenueOverview />
      </div>

      {/* Recent bookings */}
      <div className="mt-8">
        <RecentBookings />
      </div>
    </main>
  );
};

export default OwnerDashboard;
