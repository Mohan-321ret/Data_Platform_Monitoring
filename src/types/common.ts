import type { ReactNode } from 'react';

export type StatusVariant = 'healthy' | 'warning' | 'critical' | 'neutral' | 'info';

export type SortDirection = 'asc' | 'desc';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'center' | 'right';
  width?: string;
  sortable?: boolean;
  sortAccessor?: (row: T) => string | number;
  render: (row: T) => ReactNode;
}

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface StatTrend {
  value: string;
  direction: 'up' | 'down' | 'neutral';
  label?: string;
}
