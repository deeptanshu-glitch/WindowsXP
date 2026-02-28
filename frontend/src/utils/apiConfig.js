// Dynamically determine API base URL based on environment
const getAPIBaseURL = () => {
  // Priority 1: Explicit env var (set in deployment platform)
  if (import.meta.env.VITE_BACKEND_URL) {
    return import.meta.env.VITE_BACKEND_URL;
  }

  // Priority 2: Local development with backend on same host
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    return 'http://localhost:8000';
  }

  // Priority 3: Production but no env var set (this will fail - user must set VITE_BACKEND_URL)
  console.warn('VITE_BACKEND_URL not set. Using window.location.hostname as fallback.');
  return `${window.location.protocol}//${window.location.hostname}`;
};

const API_BASE_URL = getAPIBaseURL();

export default API_BASE_URL;
