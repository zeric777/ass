import React from "react";
import { useNotifications } from "./NotificationsProvider";
import styles from "./App.module.css";

function NotificationBell() {
  const { unreadCount, setPanelOpen } = useNotifications();

  return (
    <button
      type="button"
      className={styles.notiBell}
      aria-label="Notifications"
      onClick={() => setPanelOpen(open => !open)}
    >
      🔔
      {unreadCount > 0 && <span className={styles.notiBadge}>{unreadCount}</span>}
    </button>
  );
}
export { NotificationBell}