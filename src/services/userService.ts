import { DEFAULT_USER_PREFERENCES, MOCK_USER_PROFILE } from '@/src/mock-data/user';
import type { UserPreferences, UserProfile } from '@/src/types';
import { simulateMockLatency } from './apiClient';

const PREFERENCES_STORAGE_KEY = 'datatrust-preferences';

export const userService = {
  async getCurrentUser(): Promise<UserProfile> {
    return simulateMockLatency(MOCK_USER_PROFILE);
  },

  getStoredPreferences(): UserPreferences {
    try {
      const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
      if (!raw) {
        return DEFAULT_USER_PREFERENCES;
      }
      return { ...DEFAULT_USER_PREFERENCES, ...JSON.parse(raw) };
    } catch {
      return DEFAULT_USER_PREFERENCES;
    }
  },

  savePreferences(next: Partial<UserPreferences>): UserPreferences {
    const updated = { ...this.getStoredPreferences(), ...next };
    try {
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
    return updated;
  },
};
