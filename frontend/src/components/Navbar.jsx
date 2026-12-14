
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "../context/AuthContext";
import khelahobeLogo from "../assets/khelahobe-logo.png";

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Explore Venues", path: "/venues" },
  ];

  const dashboardPath = {
    CUSTOMER: "/customer/dashboard",
    OWNER: "/owner/dashboard",
    SUPER_ADMIN: "/super-admin/dashboard",
  };

  const userDashboard = dashboardPath[user?.role] || "/";
  const isOwner = user?.role === "OWNER";
  const showMarketplaceNav = !isAuthenticated;

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors duration-200 ${isActive
      ? "text-blue-600"
      : "text-slate-600 hover:text-blue-600"
    }`;

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/70 kh-glass-header">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">

        {/* Brand */}
        <Link
          to={isAuthenticated ? userDashboard : "/"}
          className="group flex items-center gap-2.5"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
            <Trophy size={22} strokeWidth={2.2} />
          </div>

          <div className="flex flex-col">
            <span className="text-[21px] font-extrabold tracking-tight text-slate-950">
              Khela<span className="text-blue-600">Hobe</span>
            </span>
            <span className="-mt-1 text-[9px] font-bold uppercase tracking-[2px] text-slate-400">
              Play beyond limits
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        {/* Desktop Navigation */}
        {showMarketplaceNav && (
          <div className="hidden items-center gap-9 md:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                className={linkClass}
              >
                {link.name}
              </NavLink>
            ))}

            <Link
              to="/activities"
              className="text-sm font-semibold text-slate-600 transition-colors hover:text-blue-600"
            >
              Activities
            </Link>
          </div>
        )}

        {/* Desktop Actions */}
        <AnimatePresence mode="wait" initial={false}>
          {!isAuthenticated ? (
            <motion.div
              key="guest-actions"
              className="hidden items-center gap-3 md:flex"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              <Link
                to="/login"
                className="text-sm font-semibold text-slate-600 transition-colors hover:text-blue-600"
              >
                Log in
              </Link>

              <Link
                to="/register"
                className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-blue-700"
              >
                Get Started
              </Link>
            </motion.div>
          ) : (
            <motion.div
              key="user-actions"
              className="hidden items-center gap-4 md:flex"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              {/* Dashboard */}
              <Link
                to={userDashboard}
                className="flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:text-blue-600"
              >
                <LayoutDashboard size={16} />
                Dashboard
              </Link>

              {/* User Profile */}
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white shadow-sm">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div className="flex flex-col">
                  <span className="max-w-[130px] truncate text-sm font-bold text-slate-800">
                    {user?.name || "User"}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {user?.role?.replace("_", " ")}
                  </span>
                </div>
              </div>

              {/* Logout */}
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-red-600"
              >
                <LogOut size={16} />
                Logout
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-slate-100 md:hidden"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-100 bg-white px-5 py-5 shadow-xl md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-5">
            {showMarketplaceNav && (
              <>
                {navLinks.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    end={link.path === "/"}
                    onClick={() => setMobileMenuOpen(false)}
                    className={linkClass}
                  >
                    {link.name}
                  </NavLink>
                ))}

                <Link
                  to="/activities"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-semibold text-slate-600"
                >
                  Activities
                </Link>
              </>
            )}

            <div className="border-t border-slate-100 pt-4">
              {isAuthenticated ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                      {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-800">
                        {user?.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {user?.role?.replace("_", " ")}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={userDashboard}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-700"
                  >
                    <LayoutDashboard size={17} />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 rounded-xl bg-red-50 py-3 text-sm font-bold text-red-600"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex gap-3">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 rounded-xl border border-slate-200 py-3 text-center text-sm font-bold text-slate-700"
                  >
                    Log in
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 rounded-xl bg-blue-600 py-3 text-center text-sm font-bold text-white"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
