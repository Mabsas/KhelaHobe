
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import VenueDetails from "./pages/customer/VenueDetails";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Venues from "./pages/customer/Venues";
import ProtectedRoute from "./routes/ProtectedRoute";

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
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/venues" element={<Venues />} />
      <Route path="/venues/:venueId" element={<VenueDetails />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected customer routes */}
      <Route element={<ProtectedRoute allowedRoles={["CUSTOMER"]} />}>
        <Route
          path="/customer/dashboard"
          element={<CustomerDashboardTest />}
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
