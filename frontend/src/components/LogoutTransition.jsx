import { AnimatePresence, motion } from "motion/react";
import { Trophy } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const AuthTransition = () => {
  const { isLoggingOut, isLoggingIn } = useAuth();
  const isVisible = isLoggingOut || isLoggingIn;

  const title = isLoggingIn ? "Welcome to KhelaHobe!" : "See you soon!";
  const message = isLoggingIn
    ? "Getting your experience ready..."
    : "Signing you out securely...";

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/35 px-4 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: "easeOut" }}
          aria-live="polite"
          aria-label={isLoggingIn ? "Logging in" : "Signing out"}
        >
          <motion.div
            className="flex min-w-[220px] flex-col items-center rounded-3xl border border-white/70 bg-white/90 px-9 py-8 text-center shadow-2xl shadow-slate-950/20"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/25"
              animate={{ rotate: [0, -7, 7, 0], scale: [1, 1.04, 1] }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
            >
              <Trophy size={27} strokeWidth={2} />
            </motion.div>
            <p className="mt-5 text-base font-extrabold tracking-tight text-slate-900">
              {title}
            </p>
            <p className="mt-1 text-sm text-slate-500">{message}</p>
            <div className="mt-5 h-1 w-32 overflow-hidden rounded-full bg-blue-100">
              <motion.div
                key={isLoggingIn ? "login-progress" : "logout-progress"}
                className="h-full rounded-full bg-blue-600"
                initial={{ width: "8%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 0.38, ease: "easeInOut" }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AuthTransition;
