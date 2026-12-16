export type NotificationSeverity = 'info' | 'success' | 'warning' | 'critical';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  severity: NotificationSeverity;
  category: string;
  timestamp: string;
  read: boolean;
  targetPath?: string;
}
