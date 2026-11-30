import { Link, Routes, Route } from "react-router-dom";

function Home() {
  return (
    <div>
      <h1 className="text-4xl font-bold text-blue-600">
        Welcome to KhelaHobe
      </h1>
      <p className="mt-3 text-gray-600">
        Your Game. Your Venue. Your Time.
      </p>
    </div>
  );
}

function Login() {
  return <h1 className="text-3xl font-bold">Login Page</h1>;
}

function Register() {
  return <h1 className="text-3xl font-bold">Registration Page</h1>;
}

function NotFound() {
  return <h1 className="text-3xl font-bold">404 - Page Not Found</h1>;
}

function App() {
  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <nav className="mb-10 flex gap-6">
        <Link to="/" className="text-blue-600 hover:underline">
          Home
        </Link>

        <Link to="/login" className="text-blue-600 hover:underline">
          Login
        </Link>

        <Link to="/register" className="text-blue-600 hover:underline">
          Register
        </Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;