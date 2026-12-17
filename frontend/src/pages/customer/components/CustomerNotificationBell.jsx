import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCircle2, XCircle, RefreshCw, X } from "lucide-react";
import api from "../../../services/api";

const formatDate = (value) => {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka"
  }).format(new Date(value));
};

const CustomerNotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/notifications");
      const items = response.data.data || [];
      const bookingUpdates = items.filter((item) =>
        item.type === "BOOKING_CONFIRMED" || item.type === "BOOKING_REJECTED"
      );
      setNotifications(bookingUpdates);
      setUnreadCount(bookingUpdates.filter((item) => !item.isRead).length);
    } catch (error) {
      console.error("Failed to load customer notifications:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark notifications as read:", error);
    }
  };

  const handleClick = async (notification) => {
    if (!notification.isRead) {
      try {
        await api.patch(`/notifications/${notification.id}/read`);
        setNotifications((current) => current.map((item) =>
          item.id === notification.id ? { ...item, isRead: true } : item
        ));
        setUnreadCount((count) => Math.max(0, count - 1));
      } catch (error) {
        console.error("Failed to mark notification as read:", error);
      }
    }
    setIsOpen(false);
    navigate(`/customer/bookings?bookingId=${notification.relatedEntityId}`);
  };

  const visibleUnread = useMemo(() =>
    notifications.filter((item) => !item.isRead).length, [notifications]
  );

  return (
    <div className="relative">
      <button type="button" onClick={() => { setIsOpen((open) => !open); if (!isOpen) fetchNotifications(); }}
        aria-label="Notifications" className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-indigo-600">
        <Bell size={19} />
        {unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">{unreadCount > 99 ? "99+" : unreadCount}</span>}
      </button>
      {isOpen && (
        <>
          <button type="button" aria-label="Close notifications" onClick={() => setIsOpen(false)} className="fixed inset-0 z-40 cursor-default" />
          <section className="fixed left-3 right-3 top-[88px] z-50 mx-auto w-auto max-w-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-3 sm:w-[380px] sm:max-w-[calc(100vw-24px)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div><h3 className="text-sm font-bold text-slate-800">Notifications</h3><p className="mt-0.5 text-xs text-slate-500">{visibleUnread ? `${visibleUnread} unread notifications` : "You are all caught up"}</p></div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={fetchNotifications} disabled={loading} aria-label="Refresh notifications" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /></button>
                <button type="button" onClick={() => setIsOpen(false)} aria-label="Close" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={17} /></button>
              </div>
            </div>
            {visibleUnread > 0 && <div className="flex justify-end border-b border-slate-100 px-5 py-2"><button type="button" onClick={markAllAsRead} className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">Mark all as read</button></div>}
            <div className="max-h-[420px] overflow-y-auto">
              {loading && notifications.length === 0 ? <p className="px-5 py-12 text-center text-sm text-slate-500">Loading notifications...</p> : notifications.length === 0 ?
                <div className="px-5 py-12 text-center"><Bell size={22} className="mx-auto text-slate-300" /><p className="mt-3 text-sm font-semibold text-slate-700">No notifications yet</p><p className="mt-1 text-xs text-slate-400">Booking updates from venue owners will appear here.</p></div> :
                notifications.map((item) => {
                  const confirmed = item.type === "BOOKING_CONFIRMED";
                  const StatusIcon = confirmed ? CheckCircle2 : XCircle;
                  return <button key={item.id} type="button" onClick={() => handleClick(item)} className={`flex w-full gap-3 border-b border-slate-50 px-5 py-4 text-left transition hover:bg-slate-50 ${item.isRead ? "bg-white" : "bg-indigo-50/40"}`}>
                    <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${confirmed ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}><StatusIcon size={18} /></span>
                    <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="text-sm font-semibold text-slate-800">{item.title}</span>{!item.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-600" />}</span><span className="mt-1 block text-sm text-slate-600">{item.message}</span><span className="mt-2 block text-[11px] text-slate-400">{formatDate(item.createdAt)}</span></span>
                  </button>;
                })}
            </div>
            <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3"><p className="text-center text-[11px] text-slate-400">Booking confirmation and payment updates</p></div>
          </section>
        </>
      )}
    </div>
  );
};

export default CustomerNotificationBell;
