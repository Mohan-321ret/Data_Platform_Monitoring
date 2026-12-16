import type { LucideIcon } from 'lucide-react';

export type NavSectionId = 'main' | 'intelligence' | 'operations' | 'system';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  section: NavSectionId;
  description: string;
  plannedPhase: string;
  capabilities: string[];
}

export interface NavSection {
  id: NavSectionId;
  label: string;
  items: NavItem[];
}

export interface BreadcrumbItem {
  label: string;
  path?: string;
}
