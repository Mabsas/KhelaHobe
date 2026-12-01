
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import VenueDetails from "./pages/customer/VenueDetails";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Venues from "./pages/customer/Venues";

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
      <Route path="/" element={<Home />} />
      <Route path="/venues" element={<Venues />} />
      <Route path="/venues/:venueId" element={<VenueDetails />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
