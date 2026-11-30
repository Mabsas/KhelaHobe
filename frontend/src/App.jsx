
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import VenueDetails from "./pages/customer/VenueDetails";

function Login() {
  return <h1 className="p-10 text-3xl font-bold">Login Page</h1>;
}

function Register() {
  return <h1 className="p-10 text-3xl font-bold">Registration Page</h1>;
}

function NotFound() {
  return <h1 className="p-10 text-3xl font-bold">404 - Page Not Found</h1>;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/venues/:venueId" element={<VenueDetails />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
