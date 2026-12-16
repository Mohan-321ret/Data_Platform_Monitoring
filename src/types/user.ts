export type ThemeMode = 'dark' | 'light';

export interface UserPreferences {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  compactDensity: boolean;
  emailDigestEnabled: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  organization: string;
  location: string;
  avatarUrl: string;
  initials: string;
  timezone: string;
  lastSignIn: string;
}
