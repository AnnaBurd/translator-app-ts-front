import { useEffect } from "react";
import { API_BASE_URL } from "../config";

// Do not ping the API more than once per this period (e.g. when navigating between signin/signup pages)
const WARM_UP_INTERVAL_MS = 60 * 1000;
let lastWarmUpAt = 0;

/**
 * Fire-and-forget request to the API health endpoint on component mount.
 * The API is hosted on a free tier that sleeps when idle and needs 30-60s to start, so it is woken up while the user is still typing.
 */
const useWarmUpApi = () => {
  useEffect(() => {
    const now = Date.now();
    if (now - lastWarmUpAt < WARM_UP_INTERVAL_MS) return;
    lastWarmUpAt = now;

    fetch(`${API_BASE_URL}/health`, {
      method: "GET",
      credentials: "omit",
      cache: "no-store",
    }).catch(() => {
      // Ignore errors - this request only wakes up the server
    });
  }, []);
};

export default useWarmUpApi;
