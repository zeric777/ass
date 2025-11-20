import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";

const NotificationsContext = createContext(null);
export const useNotifications = () => useContext(NotificationsContext);
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const keyFor = (email) => `airbrb_notifications_${email || "anon"}`;
function NotificationsProvider({ children, token, email }) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [notifications, setNotifications] = useState(() => {
    try {
      const raw = localStorage.getItem(keyFor(email));
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const lastBookingsRef = useRef({}); 
  const hostListingIdsRef = useRef(new Set()); 
  const pollingRef = useRef(null);
  const startedRef  = useRef(false);   
  const seenIdsRef  = useRef(new Set()); 
  const STORAGE_SEEN = (email) => `airbrb_seen_${email || 'anon'}`;

  const unreadCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications]);
  useEffect(() => {
    localStorage.setItem(keyFor(email), JSON.stringify(notifications));
  }, [notifications, email]);
  const pushNotification = (n) => {
    setNotifications(prev => [{ ...n, id: uid(), read: false, createdAt: new Date().toISOString() }, ...prev]);
  };

  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  const clearAll = () => setNotifications([]);
  const refreshHostListingIds = async () => {
    try {
      const res = await axios.get("http://localhost:5005/listings");
      const all = res.data?.listings || [];
      const mine = all.filter(x => x.owner === email).map(x => String(x.id));
      hostListingIdsRef.current = new Set(mine);
    } catch (e) {
    }
  };
  const pollOnce = async () => {
    if (!token || !email) return;
    await refreshHostListingIds();
    let bookings = [];
    try {
      const res = await axios.get("http://localhost:5005/bookings", {
        headers: { Authorization: `Bearer ${token}` },
      });
      bookings = res.data?.bookings || [];
    } catch (e) {
      return;
    }
    const current = {};
    for (const b of bookings) {
      current[String(b.id)] = { status: b.status, listingId: String(b.listingId), owner: b.owner, dateRange: b.dateRange, totalPrice: b.totalPrice };
    }
    const last = lastBookingsRef.current;
    const hostIds = hostListingIdsRef.current;
    for (const [bid, cur] of Object.entries(current)) {
      const prev = last[bid];
      const isHost = hostIds.has(String(cur.listingId));
      if (isHost) {
        if (!prev && cur.status === "pending") {
          pushNotification({
            role: "host",
            type: "booking.new_request",
            title: "New booking request",
            text: `A new request on your listing (ID: ${cur.listingId}).`,
            link: `/Host_listings/${cur.listingId}/bookstatus`,
          });
        }
      }
    }
    for (const [bid, cur] of Object.entries(current)) {
      const prev = last[bid];
      if (cur.owner === email) {
        const becameAccepted = prev?.status === "pending" && cur.status === "accepted";
        const becameDeclined = prev?.status === "pending" && cur.status === "declined";
        if (becameAccepted) {
          pushNotification({
            role: "guest",
            type: "booking.accepted",
            title: "Booking accepted 🎉",
            text: `Your booking has been accepted (listing ${cur.listingId}).`,
            link: `/${cur.listingId}`,
          });
        }
        if (becameDeclined) {
          pushNotification({
            role: "guest",
            type: "booking.declined",
            title: "Booking declined",
            text: `Your booking was declined (listing ${cur.listingId}).`,
            link: `/${cur.listingId}`,
          });
        }
      }
    }
    lastBookingsRef.current = current;
  };
  useEffect(() => {
    lastBookingsRef.current = {};
    hostListingIdsRef.current = new Set();
    startedRef.current = false;
    seenIdsRef.current = new Set();
    try {
      const raw = localStorage.getItem(STORAGE_SEEN(email));
      if (raw) JSON.parse(raw)?.forEach?.(id => seenIdsRef.current.add(String(id)));
    } catch {}
    if (!token || !email) return;
    if (pollingRef.current) clearInterval(pollingRef.current);
    pollOnce();                      
    pollingRef.current = setInterval(pollOnce, 2000);
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
      pollingRef.current = null;
    };
  }, [token, email]);
  const value = {
    notifications,
    unreadCount,
    panelOpen,
    setPanelOpen,
    markAllRead,
    clearAll,
  };
  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}
export { NotificationsProvider}