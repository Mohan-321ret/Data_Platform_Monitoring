import { MOCK_NOTIFICATIONS } from '@/src/mock-data/notifications';
import type { NotificationItem, NotificationSeverity } from '@/src/types';
import { simulateMockLatency } from './apiClient';

const ADDITIONAL_INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-106',
    title: 'New critical incident INC-1024 created',
    message: 'Customer Silver Transformation memory pressure exceeded 88% affecting Gold Customer 360 SLA.',
    severity: 'critical',
    category: 'Incident Management',
    timestamp: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    read: false,
    targetPath: '/incidents?incident=INC-1024',
  },
  {
    id: 'notif-107',
    title: 'Recovery approval required (APR-401)',
    message: 'Human approval requested before executing simulated batch size reduction on Customer Silver.',
    severity: 'warning',
    category: 'Recovery & Self-Healing',
    timestamp: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
    read: false,
    targetPath: '/recovery?incident=INC-1024',
  },
  {
    id: 'notif-108',
    title: 'ML prediction: High failure probability (91%)',
    message: 'XGBoost Pipeline Failure Predictor flagged Customer Silver Transformation within next 6h window.',
    severity: 'critical',
    category: 'AI Intelligence',
    timestamp: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    read: false,
    targetPath: '/ai-intelligence',
  },
  {
    id: 'notif-109',
    title: 'CPU usage exceeded warning threshold (85%)',
    message: 'Silver Transformation service reached 88% CPU utilization on compute cluster.',
    severity: 'warning',
    category: 'Resource Intelligence',
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    read: false,
    targetPath: '/resource-intelligence',
  },
];

const INITIAL_FEED: NotificationItem[] = [
  ...ADDITIONAL_INITIAL_NOTIFICATIONS,
  ...MOCK_NOTIFICATIONS,
];

class NotificationService {
  private items: NotificationItem[] = INITIAL_FEED.map((n) => ({ ...n }));
  private listeners = new Set<() => void>();

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  getItemsSync(): NotificationItem[] {
    return [...this.items];
  }

  pushNotification(input: {
    title: string;
    message: string;
    severity: NotificationSeverity;
    category: string;
    targetPath?: string;
  }): NotificationItem {
    const item: NotificationItem = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: input.title,
      message: input.message,
      severity: input.severity,
      category: input.category,
      timestamp: new Date().toISOString(),
      read: false,
      targetPath: input.targetPath,
    };
    this.items = [item, ...this.items];
    this.emit();
    return item;
  }

  async getNotifications(): Promise<NotificationItem[]> {
    return simulateMockLatency([...this.items], 40);
  }

  async markAsRead(id: string): Promise<{ id: string; read: boolean }> {
    this.items = this.items.map((item) =>
      item.id === id ? { ...item, read: true } : item
    );
    this.emit();
    return simulateMockLatency({ id, read: true }, 30);
  }

  async markAllAsRead(): Promise<{ success: boolean }> {
    this.items = this.items.map((item) => ({ ...item, read: true }));
    this.emit();
    return simulateMockLatency({ success: true }, 30);
  }

  dismissNotification(id: string): void {
    this.items = this.items.filter((item) => item.id !== id);
    this.emit();
  }

  clearAllNotifications(): void {
    this.items = [];
    this.emit();
  }

  resetNotifications(): void {
    this.items = INITIAL_FEED.map((n) => ({ ...n }));
    this.emit();
  }
}

export const notificationService = new NotificationService();
