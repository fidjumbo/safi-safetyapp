import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("safi-token");

  if (!config.headers.Authorization && token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isOnboardingRequest = error.config?.url?.includes(
      "/profiles/onboarding",
    );

    if (error.response?.status === 401 && !isOnboardingRequest) {
      localStorage.removeItem("safi-token");
      localStorage.removeItem("safi-user");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  },
);

// Dedicated API client for the shared Entrance Kiosk.
// It never reads or modifies the normal SAFI login token.
export const kioskApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 15000,
});

kioskApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("safi-kiosk-token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
