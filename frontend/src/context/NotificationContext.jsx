import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const [notice, setNotice] = useState(null);
  const [noticeVisible, setNoticeVisible] = useState(false);
  const hideTimer = useRef(null);
  const clearTimer = useRef(null);

  const clearTimers = useCallback(() => {
    window.clearTimeout(hideTimer.current);
    window.clearTimeout(clearTimer.current);
  }, []);

  const dismiss = useCallback(() => {
    setNoticeVisible(false);
    window.clearTimeout(hideTimer.current);
    window.clearTimeout(clearTimer.current);
    clearTimer.current = window.setTimeout(() => setNotice(null), 500);
  }, []);

  const notify = useCallback((message, type = "success") => {
    clearTimers();
    setNotice({ message, type });
    setNoticeVisible(true);

    // Match the Super Admin notification timing exactly.
    hideTimer.current = window.setTimeout(() => setNoticeVisible(false), 2600);
    clearTimer.current = window.setTimeout(() => setNotice(null), 3100);
  }, [clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  return (
    <NotificationContext.Provider value={{ notify, dismiss }}>
      {children}

      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          aria-live={notice.type === "error" ? "assertive" : "polite"}
          className={`fixed left-1/2 top-8 z-[300] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl border bg-white p-4 shadow-xl transition-all duration-500 ease-in-out ${
            noticeVisible ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
          } ${
            notice.type === "success"
              ? "border-emerald-200 text-emerald-800"
              : "border-rose-200 text-rose-800"
          }`}
        >
          {notice.type === "success" ? (
            <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-500" />
          ) : (
            <AlertCircle size={20} className="mt-0.5 shrink-0 text-rose-500" />
          )}
          <p className="flex-1 text-sm font-medium">{notice.message}</p>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss notification"
            className="text-slate-400 transition hover:text-slate-700"
          >
            <X size={17} />
          </button>
        </div>
      )}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error("useNotification must be used within a NotificationProvider");
  }

  return context;
};
