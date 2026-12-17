import { Trophy } from "lucide-react";

export function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-gradient-to-r from-slate-100 via-slate-200/80 to-slate-100 ${className}`}
    />
  );
}

export function SessionLoadingScreen({ message = "Preparing your experience..." }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,_rgba(219,234,254,0.7),_transparent_55%),linear-gradient(135deg,#ffffff,#f8fbff)] px-6"
    >
      <div className="relative w-full max-w-sm text-center">
        <div className="absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-100/70 blur-3xl" />
        <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-xl shadow-blue-200/70">
          <Trophy size={29} strokeWidth={1.8} />
        </div>
        <div className="relative mx-auto mt-6 h-1.5 w-40 overflow-hidden rounded-full bg-blue-100">
          <div className="h-full w-2/5 animate-[kh-loading-progress_1.35s_ease-in-out_infinite] motion-reduce:animate-none rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
        </div>
        <p className="relative mt-5 text-sm font-semibold text-slate-700">{message}</p>
        <p className="relative mt-1 text-xs text-slate-400">KhelaHobe</p>
      </div>
    </div>
  );
}

export function DashboardCardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-20 sm:w-28" />
            <Skeleton className="h-9 w-9 rounded-xl sm:h-10 sm:w-10" />
          </div>
          <Skeleton className="mt-6 h-8 w-20" />
          <Skeleton className="mt-3 h-3 w-32" />
        </div>
      ))}
    </div>
  );
}
