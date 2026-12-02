
import OverviewStats from "./components/OverviewStats";
import RecentBookings from "./components/RecentBookings";
import VenueOverview from "./components/VenueOverview";
import QuickActions from "./components/QuickActions";

const OwnerDashboard = () => {
  const userName = "Venue Owner";

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8 lg:px-10">
      {/* Welcome section */}
      <section className="mb-8">
        <p className="text-sm font-medium text-indigo-600">
          OWNER OVERVIEW
        </p>

        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Welcome back, {userName}!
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

      {/* Quick actions */}
      <div className="mt-8">
        <QuickActions />
      </div>
    </main>
  );
};

export default OwnerDashboard;
