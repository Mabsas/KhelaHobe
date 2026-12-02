
import { Bell, ChevronDown, Search } from "lucide-react";

const OwnerHeader = ({ userName = "Venue Owner" }) => {
    const initials = userName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("");

    return (
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-end border-b border-slate-200 bg-white/95 px-6 backdrop-blur-xl lg:px-10">
            <div className="flex items-center gap-3">
                {/* Search */}
                <button
                    type="button"
                    aria-label="Search"
                    className="hidden h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 sm:flex"
                >
                    <Search size={21} />
                </button>

                {/* Notifications */}
                <button
                    type="button"
                    aria-label="Notifications"
                    className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                >
                    <Bell size={21} />
                    <span className="absolute right-2.5 top-2 h-2 w-2 rounded-full border-2 border-white bg-indigo-600" />
                </button>

                <div className="mx-1 hidden h-8 w-px bg-slate-200 sm:block" />

                
                {/* Owner profile */}
                <button
                    type="button"
                    className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-slate-50"
                >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-sm font-bold text-white shadow-sm">
                        {initials || "VO"}
                    </div>

                    <div className="hidden text-left sm:block">
                        <p className="text-sm font-bold text-slate-800">
                            {userName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Venue Owner
                        </p>
                    </div>

                    <ChevronDown
                        size={17}
                        className="hidden text-slate-400 sm:block"
                    />
                </button>
            </div>
        </header>
    );
};

export default OwnerHeader;
