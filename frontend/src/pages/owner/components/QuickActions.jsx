
import {
  Plus,
  Building2,
  CalendarDays,
  Layers3,
  ClipboardList,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";

const actions = [
  {
    title: "Add New Venue",
    description: "Register another sports venue.",
    path: "/owner/venues",
    icon: Building2,
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    title: "Manage Bookings",
    description: "Review and manage customer bookings.",
    path: "/owner/bookings",
    icon: CalendarDays,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Manage Resources",
    description: "Add courts, tables and gaming stations.",
    path: "/owner/resources",
    icon: Layers3,
    color: "bg-violet-50 text-violet-600",
  },
  {
    title: "Activity Requests",
    description: "Track your requested activities.",
    path: "/owner/activity-requests",
    icon: ClipboardList,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Area Requests",
    description: "Track your requested locations.",
    path: "/owner/area-requests",
    icon: MapPin,
    color: "bg-emerald-50 text-emerald-600",
  },
];

const QuickActions = () => {
  return (
    <section>
      <div className="mb-5">
        <h3 className="text-base font-bold text-slate-900">
          Quick Actions
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Jump directly to the tasks you perform most often.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.title}
              to={action.path}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${action.color}`}
              >
                <Icon size={20} strokeWidth={1.9} />
              </div>

              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-slate-800 transition group-hover:text-indigo-600">
                  {action.title}
                </h4>

                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  {action.description}
                </p>
              </div>

              <ArrowUpRight
                size={17}
                className="shrink-0 text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-500"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default QuickActions;
