import type { UserPreferences, UserProfile } from '@/src/types';

export const MOCK_USER_PROFILE: UserProfile = {
  id: 'usr-001',
  name: 'Marcus Vance',
  email: 'm.vance@datatrust.enterprise',
  role: 'Principal Data Platform Architect',
  department: 'Enterprise Data Reliability',
  organization: 'Data Trust Operations',
  location: 'San Francisco, US-West',
  avatarUrl: '/src/assets/images/avatar_platform_lead_1797445718453.jpg',
  initials: 'MV',
  timezone: 'UTC-08:00 (America/Los_Angeles)',
  lastSignIn: '2026-12-16T08:15:00Z',
};

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  theme: 'dark',
  sidebarCollapsed: false,
  compactDensity: false,
  emailDigestEnabled: true,
};
