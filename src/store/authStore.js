import { create } from "zustand";
import { queryClient } from "../queryClient";

let logoutTimerId = null;
const legacyAuthStorageKeys = [
  "catfinder_token",
  "catfinder_user",
  "catfinder_expires_at",
];

function clearLegacyAuthStorage() {
  legacyAuthStorageKeys.forEach((key) => localStorage.removeItem(key));
}

function clearLogoutTimer() {
  if (logoutTimerId) {
    window.clearTimeout(logoutTimerId);
    logoutTimerId = null;
  }
}

function parseExpiresAt(value) {
  if (!value) return null;

  const expiresAt = new Date(value);
  if (Number.isNaN(expiresAt.getTime())) {
    return null;
  }

  return expiresAt.toISOString();
}

function isExpired(expiresAt) {
  if (!expiresAt) return true;
  return new Date(expiresAt).getTime() <= Date.now();
}

function emptySession() {
  return {
    token: null,
    user: null,
    expiresAt: null,
    isAuthenticated: false,
    isAuthResolved: false,
  };
}

function scheduleLogout(expiresAt, logout) {
  clearLogoutTimer();

  if (!expiresAt) {
    logout();
    return;
  }

  const msUntilExpiry = new Date(expiresAt).getTime() - Date.now();

  if (msUntilExpiry <= 0) {
    logout();
    return;
  }

  logoutTimerId = window.setTimeout(() => {
    logout();
  }, msUntilExpiry);
}

// useAuthStore - Zustand state for authentication and session expiry
export const useAuthStore = create((set, get) => ({
  ...emptySession(),

  initializeAuth: () => {
    clearLegacyAuthStorage();
    const { isAuthenticated, expiresAt } = get();

    if (isAuthenticated && expiresAt && !isExpired(expiresAt)) {
      scheduleLogout(expiresAt, get().clearAuth);
    } else {
      get().clearAuth();
    }
  },

  setAuth: ({ token, user, expiresAt }) => {
    const normalizedExpiresAt = parseExpiresAt(expiresAt);

    if (!token || !user || !normalizedExpiresAt || isExpired(normalizedExpiresAt)) {
      get().clearAuth();
      return;
    }

    clearLegacyAuthStorage();
    clearLogoutTimer();
    queryClient.clear();

    set({
      token,
      user,
      expiresAt: normalizedExpiresAt,
      isAuthenticated: true,
      isAuthResolved: true,
    });

    scheduleLogout(normalizedExpiresAt, get().clearAuth);
  },

  setAuthFromResponse: (authData) => {
    get().setAuth({
      token: authData.token,
      expiresAt: authData.expiresAt,
      user: {
        accountId: authData.accountId,
        username: authData.username,
        email: authData.email,
        role: authData.role,
      },
    });
  },

  clearAuth: () => {
    clearLegacyAuthStorage();
    clearLogoutTimer();
    queryClient.clear();
    set({
      ...emptySession(),
      isAuthResolved: true,
    });
  },

  logout: () => get().clearAuth(),
}));
