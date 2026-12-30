declare global {
  interface Window {
    FUTBOL_SCOUT_CONFIG?: { apiUrl?: string };
  }
}

const configuredUrl = typeof window !== 'undefined'
  ? window.FUTBOL_SCOUT_CONFIG?.apiUrl
  : undefined;

export const API_BASE_URL = (configuredUrl || 'http://localhost:3000/api').replace(/\/$/, '');
