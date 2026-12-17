
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ArrowRight,
  ShieldCheck,
  Trophy,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";
import khelahobeEmblem from "../../assets/khelahobe-emblem.png";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: location.state?.email || "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const successMessage = location.state?.message;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const loggedInUser = await login(
        formData.email.trim(),
        formData.password
      );

      const redirectLocation = location.state?.from;
      const redirectTo = redirectLocation
        ? `${redirectLocation.pathname || "/"}${redirectLocation.search || ""}${redirectLocation.hash || ""}`
        : "";

      if (redirectTo) {
        navigate(redirectTo, { replace: true, viewTransition: true });
      } else if (loggedInUser.role === "OWNER") {
        navigate("/owner/dashboard", { replace: true, viewTransition: true });
      } else if (loggedInUser.role === "CUSTOMER") {
        navigate("/customer/dashboard", { replace: true, viewTransition: true });
      } else if (loggedInUser.role === "SUPER_ADMIN") {
        navigate("/super-admin/dashboard", { replace: true, viewTransition: true });
      } else {
        navigate("/", { replace: true, viewTransition: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your credentials and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full bg-transparent py-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400";

  const inputWrapperClass =
    "flex items-center gap-3 rounded-xl border border-white/80 bg-white/70 px-4 shadow-sm backdrop-blur-md transition-all duration-300 hover:border-blue-200 hover:bg-white/90 focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100/70";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="relative min-h-screen overflow-x-clip bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 text-slate-900">
      <Navbar />

      {/* Decorative background lighting */}
      <div className="pointer-events-none absolute -left-32 top-32 h-80 w-80 rounded-full bg-blue-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 top-64 h-96 w-96 rounded-full bg-violet-300/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-cyan-200/30 blur-3xl" />

      <main className="relative flex min-h-[calc(100vh-76px)] items-center justify-center px-4 py-12 sm:px-6 lg:py-16">
        <div className="w-full max-w-md">

          {/* Heading */}
          <div className="mb-8 text-center">
            <div className="mx-auto flex items-center justify-center gap-4">
              <img src={khelahobeEmblem} alt="Khela Hobe emblem" className="h-16 w-16 shrink-0 object-contain drop-shadow-xl sm:h-24 sm:w-24" />
              <div className="text-left">
                <p className="text-2xl font-extrabold tracking-tight text-slate-900">Khela Hobe</p>
                <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">Play Beyond Limits</p>
              </div>
            </div>

            <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Welcome <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">Back!</span>
            </h1>

            <p className="mt-3 text-sm text-slate-500 sm:text-base">
              Log in to your KhelaHobe account and get back in the game.
            </p>
          </div>

          {/* Login Card */}
          <div className="rounded-3xl border border-white/80 bg-white/65 p-5 shadow-2xl sm:p-9 shadow-slate-900/10 backdrop-blur-2xl transition duration-300 hover:shadow-blue-900/10 sm:p-9">

            {/* Login description */}
            <div className="mb-7 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3">
              <ShieldCheck
                size={19}
                className="mt-0.5 shrink-0 text-blue-600"
              />
              <p className="text-xs leading-relaxed text-slate-600">
                Access your account to explore venues, manage bookings, and
                continue your KhelaHobe experience.
              </p>
            </div>

            <form onSubmit={handleSubmit}>

              {/* Registration Success Message */}
              {successMessage && (
                <div
                  role="status"
                  className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-700 animate-[fadeIn_0.3s_ease-out]"
                >
                  <Trophy size={18} className="mt-0.5 shrink-0" />
                  <p>{successMessage}</p>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-700 animate-[fadeIn_0.3s_ease-out]"
                >
                  {error}
                </div>
              )}

              {/* Email */}
              <div>
                <label htmlFor="email" className={labelClass}>
                  Email address
                </label>

                <div className={inputWrapperClass}>
                  <Mail size={18} className="shrink-0 text-slate-400" />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="mt-5">
                <label htmlFor="password" className={labelClass}>
                  Password
                </label>

                <div className={inputWrapperClass}>
                  <LockKeyhole
                    size={18}
                    className="shrink-0 text-slate-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="shrink-0 text-slate-400 transition hover:scale-110 hover:text-blue-600"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:-translate-y-1 hover:from-blue-700 hover:to-violet-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Logging in...
                  </>
                ) : (
                  <>
                    Log in to your account
                    <ArrowRight
                      size={18}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>

              {/* Registration Link */}
              <p className="mt-6 text-center text-sm text-slate-500">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  state={{ from: location.state?.from }}
                  className="font-bold text-blue-600 transition hover:text-violet-600"
                >
                  Create an account
                </Link>
              </p>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            By logging in, you agree to use KhelaHobe responsibly.
          </p>
        </div>
      </main>
    </div>
  );
}

export default Login;
