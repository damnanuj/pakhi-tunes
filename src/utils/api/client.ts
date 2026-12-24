import axios from "axios";
import { ENV } from "src/utils/constants/env";
import {
  clearAuthSession,
  getAuthToken,
} from "src/features/auth/store/authStore";
import { appToast } from "src/components/toast/appToastHelpers";
import { getGuestDeviceId } from "src/features/guest/store/guestStore";
import {
  getRateLimitMessage,
  isRateLimitError,
} from "src/utils/network/isRateLimitError";

const apiClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Background calls that fire on a timer or on playback events. A 429 here must
 * never show a toast over the player; the next normal call will recover.
 */
const SILENT_RATE_LIMIT_PATHS: (string | RegExp)[] = [
  "/presence/",
  "/listening/report",
  "/recents/sync",
  "/guests/ping",
  "/sessions/nearby",
  /\/recap\/\d+\/events\b/,
];

const RATE_LIMIT_TOAST_COOLDOWN_MS = 4_000;
let lastRateLimitToastAt = 0;

function isSilentRateLimitUrl(url: string) {
  return SILENT_RATE_LIMIT_PATHS.some((path) =>
    typeof path === "string" ? url.includes(path) : path.test(url)
  );
}

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // → lets the server personalise for guests too (taste setup, Up Next, mixes)
  const deviceId = getGuestDeviceId();
  if (deviceId) {
    config.headers["X-Device-Id"] = deviceId;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = String(error?.config?.url ?? "");
    const isAuthRequest =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register");

    // → only when the current login was refused, not one that has been replaced since
    const token = getAuthToken();
    const isCurrentLogin =
      Boolean(token) && error?.config?.headers?.Authorization === `Bearer ${token}`;
    if (status === 401 && !isAuthRequest && isCurrentLogin) {
      clearAuthSession();
      appToast.error("Your login has expired. Please sign in again.");
    }

    if (isRateLimitError(error) && !isSilentRateLimitUrl(requestUrl)) {
      const now = Date.now();
      if (now - lastRateLimitToastAt >= RATE_LIMIT_TOAST_COOLDOWN_MS) {
        lastRateLimitToastAt = now;
        appToast.error(getRateLimitMessage(error));
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
