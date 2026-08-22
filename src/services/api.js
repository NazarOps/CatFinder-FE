import axios from "axios";
import { useAuthStore } from "../store/authStore";

const devApiTarget = import.meta.env.VITE_DEV_API_TARGET || "http://localhost:5051";
const devApiUrl = "/api";
const apiBaseUrl = import.meta.env.DEV
  ? devApiUrl
  : (import.meta.env.VITE_API_URL || devApiTarget);

export function resolveBackendAssetUrl(assetUrl) {
  if (!assetUrl) return null;
  if (/^(blob:|data:)/i.test(assetUrl)) return assetUrl;

  if (import.meta.env.DEV) {
    const backendOrigin = new URL(devApiTarget, window.location.origin).origin;

    if (/^https?:/i.test(assetUrl)) {
      const parsedUrl = new URL(assetUrl);
      if (parsedUrl.origin === backendOrigin) {
        return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
      }
      return assetUrl;
    }

    if (assetUrl.startsWith("/")) {
      return assetUrl;
    }

    const parsedUrl = new URL(assetUrl, backendOrigin);
    return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
  }

  if (/^https?:/i.test(assetUrl)) return assetUrl;

  const apiOrigin = new URL(apiBaseUrl, window.location.origin).origin;
  return new URL(assetUrl, apiOrigin).href;
}

export const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

const refreshApi = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

let refreshPromise = null;

function shouldBypassRefresh(url = "") {
  return [
    "/auth/login",
    "/auth/register",
    "/auth/forgot-password",
    "/auth/reset-password",
    "/auth/refresh-token",
  ].some((path) => url.includes(path));
}

export async function refreshSession() {
  const { data } = await refreshApi.post("/auth/refresh-token");
  useAuthStore.getState().setAuthFromResponse(data.data);
  return data.data;
}



api.interceptors.request.use((config) => {
  const { token } = useAuthStore.getState();

  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;

    if (
      error?.response?.status === 401
      && originalRequest
      && !originalRequest._retry
      && !shouldBypassRefresh(originalRequest.url)
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = refreshSession().finally(() => {
            refreshPromise = null;
          });
        }

        await refreshPromise;
        return api(originalRequest);
      } catch (refreshError) {
        useAuthStore.getState().clearAuth();
        return Promise.reject(refreshError);
      }
    }

    if (error?.response?.status === 401) {
      useAuthStore.getState().clearAuth();
    }

    return Promise.reject(error);
  }
);
