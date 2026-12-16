
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  Phone,
  MapPin,
  Building2,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";
import khelahobeEmblem from "../../assets/khelahobe-emblem.png";

function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useAuth();

  const [role, setRole] = useState("CUSTOMER");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    presentAddress: "",
    permanentAddress: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const isOwner = role === "OWNER";

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const {
      name,
      email,
      phone,
      presentAddress,
      permanentAddress,
      password,
      confirmPassword,
    } = formData;

    if (
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (!/^01[3-9]\d{8}$/.test(phone.trim())) {
      setError("Please enter a valid Bangladeshi mobile number.");
      return;
    }

    if (isOwner && (!presentAddress.trim() || !permanentAddress.trim())) {
      setError("Please provide both present and permanent addresses.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role,
        presentAddress: isOwner ? presentAddress.trim() : undefined,
        permanentAddress: isOwner ? permanentAddress.trim() : undefined,
      });

      setShowSuccess(true);
    } catch (err) {
      const validationErrors = err.response?.data?.errors;

      setError(
        err.response?.data?.message ||
        (validationErrors
          ? Object.values(validationErrors)[0]
          : "Registration failed. Please try again.")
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
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 text-slate-900">
      <Navbar />

      {/* Decorative background lighting */}
      <div className="pointer-events-none absolute -left-32 top-32 h-80 w-80 rounded-full bg-blue-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 top-64 h-96 w-96 rounded-full bg-violet-300/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-cyan-200/30 blur-3xl" />

      <main className="relative flex min-h-[calc(100vh-76px)] items-center justify-center px-4 py-12 sm:px-6 lg:py-16">
        <div className="w-full max-w-xl">

          {/* Heading */}
          <div className="mb-8 text-center">
            <div className="mx-auto flex items-center justify-center gap-4">
              <img src={khelahobeEmblem} alt="Khela Hobe emblem" className="h-24 w-24 shrink-0 object-contain drop-shadow-xl" />
              <div className="text-left">
                <p className="text-2xl font-extrabold tracking-tight text-slate-900">Khela Hobe</p>
                <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">Play Beyond Limits</p>
              </div>
            </div>

            <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Join <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">KhelaHobe</span>
            </h1>

            <p className="mt-3 text-sm text-slate-500 sm:text-base">
              Your next game starts with the right account.
            </p>
          </div>

          {/* Registration card */}
          <div className="flex max-h-[calc(100dvh-110px)] flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/65 p-6 shadow-2xl shadow-slate-900/10 backdrop-blur-2xl transition duration-300 hover:shadow-blue-900/10 sm:p-9">

            {/* Account type selector */}
            <div className="mb-7">
              <label className="mb-3 block text-sm font-bold text-slate-800">
                Choose your account type
              </label>

              <div className="grid grid-cols-2 gap-3">

                <button
                  type="button"
                  onClick={() => handleRoleChange("CUSTOMER")}
                  className={`group relative rounded-2xl border p-4 text-left transition-all duration-300 hover:-translate-y-1 ${role === "CUSTOMER"
                    ? "border-blue-500 bg-blue-50/90 shadow-lg shadow-blue-500/10"
                    : "border-white bg-white/60 hover:border-blue-200 hover:bg-white/90"
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${role === "CUSTOMER"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-500 group-hover:bg-blue-100 group-hover:text-blue-600"
                      }`}>
                      <UserRound size={20} />
                    </div>

                    {role === "CUSTOMER" && (
                      <CheckCircle2 size={19} className="text-blue-600" />
                    )}
                  </div>

                  <p className="mt-3 text-sm font-bold text-slate-800">
                    Customer
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Find and book sports venues.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleChange("OWNER")}
                  className={`group relative rounded-2xl border p-4 text-left transition-all duration-300 hover:-translate-y-1 ${role === "OWNER"
                    ? "border-violet-500 bg-violet-50/90 shadow-lg shadow-violet-500/10"
                    : "border-white bg-white/60 hover:border-violet-200 hover:bg-white/90"
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${role === "OWNER"
                      ? "bg-violet-600 text-white"
                      : "bg-slate-100 text-slate-500 group-hover:bg-violet-100 group-hover:text-violet-600"
                      }`}>
                      <Building2 size={20} />
                    </div>

                    {role === "OWNER" && (
                      <CheckCircle2 size={19} className="text-violet-600" />
                    )}
                  </div>

                  <p className="mt-3 text-sm font-bold text-slate-800">
                    Venue Owner
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Manage and grow your venue.
                  </p>
                </button>

              </div>
            </div>

            {/* Role description */}
            <div className={`mb-6 flex items-start gap-3 rounded-xl border p-3 transition-all duration-300 ${isOwner
              ? "border-violet-100 bg-violet-50/70"
              : "border-blue-100 bg-blue-50/70"
              }`}>
              <ShieldCheck
                size={19}
                className={`mt-0.5 shrink-0 ${isOwner ? "text-violet-600" : "text-blue-600"
                  }`}
              />
              <p className="text-xs leading-relaxed text-slate-600">
                {isOwner
                  ? "Create your owner account and access the Owner Portal immediately. Individual venues will still require Super Admin approval."
                  : "Create your customer account to explore sports venues, check availability, and book your playing sessions."}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="min-h-0 overflow-y-auto overscroll-contain pr-1">

              {error && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {/* Personal information */}
              <div className="mb-5">
                <h2 className="mb-4 text-sm font-bold text-slate-800">
                  Personal information
                </h2>

                <div>
                  <label htmlFor="name" className={labelClass}>
                    Full name
                  </label>

                  <div className={inputWrapperClass}>
                    <UserRound size={18} className="shrink-0 text-slate-400" />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="mt-4">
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

                <div className="mt-4">
                  <label htmlFor="phone" className={labelClass}>
                    Phone number
                  </label>

                  <div className={inputWrapperClass}>
                    <Phone size={18} className="shrink-0 text-slate-400" />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="numeric"
                      maxLength={11}
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="01XXXXXXXXX"
                      className={inputClass}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400">
                    Enter your 11-digit Bangladeshi mobile number.
                  </p>
                </div>
              </div>

              {/* Owner addresses */}
              {isOwner && (
                <div className="mb-6 animate-[fadeIn_0.3s_ease-out]">
                  <div className="mb-4 border-t border-slate-200/70 pt-5">
                    <h2 className="text-sm font-bold text-slate-800">
                      Address information
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Required for venue owner accounts.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="presentAddress" className={labelClass}>
                      Present address
                    </label>

                    <div className={inputWrapperClass}>
                      <MapPin size={18} className="shrink-0 text-slate-400" />
                      <input
                        id="presentAddress"
                        name="presentAddress"
                        type="text"
                        autoComplete="street-address"
                        required
                        value={formData.presentAddress}
                        onChange={handleChange}
                        placeholder="Enter your current address"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label htmlFor="permanentAddress" className={labelClass}>
                      Permanent address
                    </label>

                    <div className={inputWrapperClass}>
                      <MapPin size={18} className="shrink-0 text-slate-400" />
                      <input
                        id="permanentAddress"
                        name="permanentAddress"
                        type="text"
                        required
                        value={formData.permanentAddress}
                        onChange={handleChange}
                        placeholder="Enter your permanent address"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Password information */}
              <div className="border-t border-slate-200/70 pt-5">
                <h2 className="mb-4 text-sm font-bold text-slate-800">
                  Account security
                </h2>

                <div>
                  <label htmlFor="password" className={labelClass}>
                    Password
                  </label>

                  <div className={inputWrapperClass}>
                    <LockKeyhole size={18} className="shrink-0 text-slate-400" />

                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="At least 8 characters"
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="shrink-0 text-slate-400 transition hover:scale-110 hover:text-blue-600"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="confirmPassword" className={labelClass}>
                    Confirm password
                  </label>

                  <div className={inputWrapperClass}>
                    <LockKeyhole size={18} className="shrink-0 text-slate-400" />

                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter your password"
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="shrink-0 text-slate-400 transition hover:scale-110 hover:text-blue-600"
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className={`sticky bottom-0 z-10 group mt-7 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-4 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${isOwner
                  ? "bg-gradient-to-r from-violet-600 to-indigo-600 shadow-violet-500/20 hover:from-violet-700 hover:to-indigo-700"
                  : "bg-gradient-to-r from-blue-600 to-indigo-600 shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700"
                  }`}
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create {isOwner ? "owner" : "customer"} account
                    <ArrowRight
                      size={18}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>

              <p className="mt-6 text-center text-sm text-slate-500">
                Already have an account?{" "}
                <Link
                  to="/login"
                  state={{ from: location.state?.from }}
                  className="font-bold text-blue-600 transition hover:text-violet-600"
                >
                  Log in
                </Link>
              </p>

            </form>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            By creating an account, you agree to use KhelaHobe responsibly.
          </p>
        </div>

      </main>

      {/* Registration Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 px-4 backdrop-blur-md animate-[fadeIn_0.2s_ease-out]">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="registration-success-title"
            className="w-full max-w-md rounded-3xl border border-white/80 bg-white/90 p-8 text-center shadow-2xl shadow-slate-950/20 backdrop-blur-2xl animate-[fadeIn_0.3s_ease-out]"
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 shadow-inner">
              <CheckCircle2
                size={42}
                className="text-emerald-500"
                strokeWidth={2}
              />
            </div>

            <h2
              id="registration-success-title"
              className="mt-6 text-2xl font-extrabold tracking-tight text-slate-900"
            >
              Registration Successful!
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-slate-600">
              Your {isOwner ? "venue owner" : "customer"} account has been
              created successfully. Please log in to access your profile.
            </p>

            <button
              type="button"
              onClick={() =>
                navigate("/login", {
                  state: {
                    message: "Registration successful! Please log in.",
                    email: formData.email.trim(),
                    from: location.state?.from,
                  },
                })
              }
              className="group mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/30"
            >
              Login to your account
              <ArrowRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </button>

            <p className="mt-4 text-xs text-slate-400">
              Welcome to KhelaHobe. Play beyond limits!
            </p>
          </div>
        </div>
      )}
    </div>

  );
}

export default Register;
