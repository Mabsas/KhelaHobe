
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Activities from "./pages/Activities";
import ActivityResources from "./pages/ActivityResources";
import VenueDetails from "./pages/customer/VenueDetails";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Venues from "./pages/customer/Venues";
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";
import PageTransition from "./components/PageTransition";
import ScrollToTop from "./components/ScrollToTop";
import LogoutTransition from "./components/LogoutTransition";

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
import CustomerSettings from "./pages/customer/CustomerSettings";
import CustomerChangePassword from "./pages/customer/CustomerChangePassword";
import SuperAdminLayout from "./pages/super-admin/SuperAdminLayout";
import SuperAdminDashboard from "./pages/super-admin/SuperAdminDashboard";
import SuperAdminUsers from "./pages/super-admin/SuperAdminUsers";
import SuperAdminVenues from "./pages/super-admin/SuperAdminVenues";
import SuperAdminActivities from "./pages/super-admin/SuperAdminActivities";
import SuperAdminAreas from "./pages/super-admin/SuperAdminAreas";
import SuperAdminAreaRequests from "./pages/super-admin/SuperAdminAreaRequests";
import SuperAdminActivityRequests from "./pages/super-admin/SuperAdminActivityRequests";
import SuperAdminReviews from "./pages/super-admin/SuperAdminReviews";
import SuperAdminSettings from "./pages/super-admin/SuperAdminSettings";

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
  return (
    <div className="min-w-0">
      <LogoutTransition />
      <ScrollToTop />
      <Routes>
        {/* Apply the same page transition to public and authenticated routes. */}
        <Route element={<PageTransition />}>
          {/* Guest-only public marketplace and authentication routes */}
          <Route element={<GuestRoute />}>
            <Route path="/" element={<Home />} />
            <Route path="/activities" element={<Activities />} />
            <Route path="/activities/:activityId" element={<ActivityResources />} />
            <Route path="/venues" element={<Venues />} />
            <Route path="/venues/:venueId" element={<VenueDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Protected owner routes */}
        <Route element={<ProtectedRoute allowedRoles={["OWNER"]} />}>
          <Route path="/owner" element={<OwnerLayout />}>
            <Route path="dashboard" element={<OwnerDashboard />} />

            <Route path="venues" element={<OwnerVenues />} />

            <Route
              path="venues/:venueId"
              element={<OwnerVenueDetails />}
            />

            <Route path="bookings" element={<OwnerBookings />} />

            <Route path="schedule" element={<OwnerSchedule />} />

            <Route path="resources" element={<OwnerResources />} />

            <Route path="games" element={<OwnerGames />} />

            <Route
              path="activity-requests"
              element={<OwnerActivityRequests />}
            />

            <Route
              path="area-requests"
              element={<OwnerAreaRequests />}
            />

            <Route path="settings" element={<OwnerSettings />} />

            <Route
              path="change-password"
              element={<OwnerChangePassword />}
            />

            <Route path="reviews" element={<OwnerReviews />} />
          </Route>
        </Route>

        {/* Protected Super Admin routes */}
        <Route element={<ProtectedRoute allowedRoles={["SUPER_ADMIN"]} />}>
          <Route path="/super-admin" element={<SuperAdminLayout />}>
            <Route path="dashboard" element={<SuperAdminDashboard />} />
            <Route path="users" element={<SuperAdminUsers />} />
            <Route path="venues" element={<SuperAdminVenues />} />
            <Route path="activities" element={<SuperAdminActivities />} />
            <Route path="areas" element={<SuperAdminAreas />} />
            <Route path="area-requests" element={<SuperAdminAreaRequests />} />
            <Route path="activity-requests" element={<SuperAdminActivityRequests />} />
            <Route path="reviews" element={<SuperAdminReviews />} />
            <Route path="settings" element={<SuperAdminSettings />} />
          </Route>
        </Route>

        {/* Protected customer routes */}
        <Route element={<ProtectedRoute allowedRoles={["CUSTOMER"]} />}>
          <Route path="/customer" element={<CustomerLayout />}>
            <Route path="dashboard" element={<CustomerDashboard />} />

            <Route path="venues" element={<Venues portalMode />} />

            <Route
              path="venues/:venueId"
              element={<VenueDetails portalMode />}
            />

            <Route path="bookings" element={<CustomerBookings />} />

            <Route
              path="bookings/:bookingId"
              element={<CustomerBookingDetails />}
            />

            <Route path="reviews" element={<CustomerReviews />} />
            <Route path="settings" element={<CustomerSettings />} />

            <Route
              path="change-password"
              element={<CustomerChangePassword />}
            />
          </Route>
        </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App;
