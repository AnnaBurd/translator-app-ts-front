import { useEffect, useState } from "react";

/**
 * Returns true when `isPending` stays true longer than `delayMs`.
 * Used to explain slow first requests while the API server is waking up (free hosting tier, 30-60s cold start).
 */
const useIsTakingLong = (isPending: boolean, delayMs = 5000) => {
  const [isTakingLong, setIsTakingLong] = useState(false);

  useEffect(() => {
    if (!isPending) {
      setIsTakingLong(false);
      return;
    }

    const timeoutId = setTimeout(() => setIsTakingLong(true), delayMs);
    return () => clearTimeout(timeoutId);
  }, [isPending, delayMs]);

  return isTakingLong;
};

export default useIsTakingLong;
