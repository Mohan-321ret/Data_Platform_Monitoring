/**
 * Clean service abstraction prepared for future FastAPI integration.
 * During Phase 1, service modules resolve against simulated local data.
 */

export interface ApiClientConfig {
  baseUrl: string;
  timeoutMs: number;
}

export const API_CONFIG: ApiClientConfig = {
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  timeoutMs: 15000,
};

export async function simulateMockLatency<T>(payload: T, delayMs = 0): Promise<T> {
  if (delayMs <= 0) {
    return payload;
  }
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  return payload;
}
