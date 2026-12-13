import { useAuth } from "../../../context/AuthContext";
import { Menu } from "lucide-react";

const SuperAdminHeader = ({ onMenuClick }) => {
  const { user } = useAuth();

  const initials = (user?.name || "Super Admin")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  return (
    <header className="sticky top-0 z-30 flex h-[76px] shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:justify-end lg:px-10">
      <button type="button" onClick={onMenuClick} aria-label="Open navigation menu" className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"><Menu size={21} /></button>
      <div className="flex items-center gap-3">
        <div className="mx-1 hidden h-8 w-px bg-slate-200 sm:block" />
        <div className="flex items-center gap-3 rounded-xl px-2 py-1.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-sm font-bold text-white shadow-sm">
            {initials || "SA"}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-sm font-bold text-slate-800">{user?.name || "Super Admin"}</p>
            <p className="mt-0.5 text-xs text-slate-500">
              {user?.role ? user.role.replaceAll("_", " ") : "Administrator"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default SuperAdminHeader;
