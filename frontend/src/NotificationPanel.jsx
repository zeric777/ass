import React, { useEffect } from "react";
import { useNotifications } from "./NotificationsProvider";
import styles from "./App.module.css";
import { useNavigate } from "react-router-dom";

function NotificationPanel() {
  const { notifications, panelOpen, setPanelOpen, markAllRead, clearAll } = useNotifications();
  const navigate = useNavigate();
  useEffect(() => { if (panelOpen) markAllRead(); }, [panelOpen]); 
  if (!panelOpen) return null;
  return (
    <aside className={styles.notiPanel} role="dialog" aria-label="Notifications">
      <header className={styles.notiPanelHeader}>
        <div>Notifications</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className={`${styles.notiBtn} ${styles.notiBtnPrimary}`} onClick={markAllRead}>Mark all read</button>
          <button className={styles.notiBtn} onClick={clearAll}>Clear</button>
          <button className={styles.notiBtn} onClick={() => setPanelOpen(false)}>Close</button>
        </div>
      </header>

      <div className={styles.notiList}>
        {notifications.length === 0 ? (
          <div className={styles.notiItem}>
            <div>ℹ️</div>
            <div>
              <div className={styles.notiTitle}>No notifications</div>
              <div className={styles.notiText}>You're all caught up!</div>
            </div>
          </div>
        ) : (
          notifications.map(n => (
            <div key={n.id} className={`${styles.notiItem} ${!n.read ? styles.notiUnread : ""}`}>
              <div>{n.role === "host" ? "🛎️" : "📬"}</div>
              <div>
                <div className={styles.notiTitle}>{n.title}</div>
                <div className={styles.notiText}>{n.text}</div>
                <div className={styles.notiTime}>{new Date(n.createdAt).toLocaleString()}</div>
                {n.link && (
                  <div className={styles.notiActions}>
                    <button
                      className={`${styles.notiBtn} ${styles.notiBtnPrimary}`}
                      onClick={() => { navigate(n.link); setPanelOpen(false); }}
                    >
                      View
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
export { NotificationPanel}