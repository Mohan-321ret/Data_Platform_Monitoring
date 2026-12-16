import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { notificationService } from '@/src/services/notificationService';
import type { NotificationItem } from '@/src/types';

export interface NotificationContextValue {
  notifications: NotificationItem[];
  unreadCount: number;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  dismissNotification: (id: string) => void;
  clearAllNotifications: () => void;
  resetNotifications: () => void;
}

export const NotificationContext = createContext<
  NotificationContextValue | undefined
>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    notificationService.getItemsSync()
  );

  useEffect(() => {
    const sync = () => {
      setNotifications(notificationService.getItemsSync());
    };
    const unsubscribe = notificationService.subscribe(sync);
    return unsubscribe;
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  const markAsRead = useCallback(async (id: string) => {
    await notificationService.markAsRead(id);
  }, []);

  const markAllAsRead = useCallback(async () => {
    await notificationService.markAllAsRead();
  }, []);

  const dismissNotification = useCallback((id: string) => {
    notificationService.dismissNotification(id);
  }, []);

  const clearAllNotifications = useCallback(() => {
    notificationService.clearAllNotifications();
  }, []);

  const resetNotifications = useCallback(() => {
    notificationService.resetNotifications();
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        dismissNotification,
        clearAllNotifications,
        resetNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
