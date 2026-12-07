
import { Routes, Route, useLocation } from "react-router-dom";

import Home from "./pages/Home";
import VenueDetails from "./pages/customer/VenueDetails";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Venues from "./pages/customer/Venues";
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import OwnerVenues from "./pages/owner/pages/OwnerVenues";
import OwnerBookings from "./pages/owner/pages/OwnerBookings";
import OwnerResources from "./pages/owner/pages/OwnerResources";
import OwnerActivityRequests from "./pages/owner/pages/OwnerActivityRequests";
import OwnerAreaRequests from "./pages/owner/pages/OwnerAreaRequests";
import OwnerLayout from "./pages/owner/OwnerLayout";
import OwnerVenueDetails from "./pages/owner/pages/OwnerVenueDetails";
import OwnerGames from "./pages/owner/pages/OwnerGames";
import OwnerSchedule from "./pages/owner/pages/OwnerSchedule";
import OwnerSettings from "./pages/owner/pages/OwnerSettings";
import OwnerChangePassword from "./pages/owner/pages/OwnerChangePassword";
import OwnerReviews from "./pages/owner/pages/OwnerReviews";
import CustomerLayout from "./pages/customer/CustomerLayout";
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import CustomerBookings from "./pages/customer/CustomerBookings";
import CustomerBookingDetails from "./pages/customer/CustomerBookingDetails";
import CustomerReviews from "./pages/customer/CustomerReviews";
import MarketplaceRoute from "./routes/MarketplaceRoute";

function CustomerDashboardTest() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Customer Route Protected
        </h1>
        <p className="mt-3 text-slate-500">
          You can see this page because you are authenticated as a CUSTOMER.
        </p>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <h1 className="text-3xl font-bold text-slate-800">
        404 - Page Not Found
      </h1>
    </div>
  );
}

function App() {
  const location = useLocation();

  return (
    <div key={location.pathname} className="kh-page-transition">
      <Routes>
        {/* Public homepage — guests only */}
        <Route element={<GuestRoute />}>
          <Route path="/" element={<Home />} />
        </Route>

        {/* Public homepage — guests only */}
        <Route element={<GuestRoute />}>
          <Route path="/" element={<Home />} />
        </Route>

        {/* Marketplace — guests and customers only */}
        <Route element={<MarketplaceRoute />}>
          <Route path="/venues" element={<Venues />} />
          <Route path="/venues/:venueId" element={<VenueDetails />} />
        </Route>
        {/* Guest-only authentication routes */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Protected owner routes */}
        <Route element={<ProtectedRoute allowedRoles={["OWNER"]} />}>
          <Route path="/owner" element={<OwnerLayout />}>
            <Route
              path="dashboard"
              element={<OwnerDashboard />}
            />

            <Route
              path="venues"
              element={<OwnerVenues />}
            />
            <Route
              path="venues/:venueId"
              element={<OwnerVenueDetails />}
            />

            <Route
              path="bookings"
              element={<OwnerBookings />}
            />

            <Route
              path="schedule"
              element={<OwnerSchedule />}
            />

            <Route
              path="resources"
              element={<OwnerResources />}
            />

            <Route
              path="games"
              element={<OwnerGames />}
            />

            <Route
              path="activity-requests"
              element={<OwnerActivityRequests />}
            />

            <Route
              path="area-requests"
              element={<OwnerAreaRequests />}
            />

            <Route
              path="settings"
              element={<OwnerSettings />}
            />
            <Route
              path="change-password"
              element={<OwnerChangePassword />}
            />

            <Route
              path="reviews"
              element={<OwnerReviews />}
            />
          </Route>
        </Route>

        {/* Protected customer routes */}
        <Route element={<ProtectedRoute allowedRoles={["CUSTOMER"]} />}>

          <Route path="/customer" element={<CustomerLayout />}>

            <Route path="dashboard" element={<CustomerDashboard />}
            />

            <Route path="bookings" element={<CustomerBookings />}
            />

            <Route
              path="bookings/:bookingId"
              element={<CustomerBookingDetails />}
            />

            <Route
              path="reviews"
              element={<CustomerReviews />}
            />


          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
