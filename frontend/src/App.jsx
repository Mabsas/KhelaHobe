import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";

function Login() {
  return <h1 className="text-3xl font-bold p-10">Login Page</h1>;
}

function Register() {
  return <h1 className="text-3xl font-bold p-10">Registration Page</h1>;
}

function NotFound() {
  return <h1 className="text-3xl font-bold p-10">404 - Page Not Found</h1>;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;