import { useCallback, useEffect } from "react";
import { fetchNearbySessions } from "../services/session.service";
import { useNearbySessionStore } from "../store/nearbySessionStore";
import { getCurrentCoordinates } from "../utils/locationPermission";

const SCAN_INTERVAL_MS = 2500;

/** Looks for people playing music nearby, again and again while enabled. */
export function useNearbyDiscovery(enabled: boolean) {
  const scanRadiusMeters = useNearbySessionStore((s) => s.scanRadiusMeters);

  const scanOnce = useCallback(async () => {
    const { setNearbySessions, setIsScanning } = useNearbySessionStore.getState();
    const coords = await getCurrentCoordinates();
    if (!coords) {
      setNearbySessions([]);
      return;
    }

    setIsScanning(true);
    try {
      const { sessions } = await fetchNearbySessions({
        lat: coords.latitude,
        lng: coords.longitude,
        radius: scanRadiusMeters,
      });
      setNearbySessions(sessions);
    } catch {
      setNearbySessions([]);
    } finally {
      setIsScanning(false);
    }
  }, [scanRadiusMeters]);

  useEffect(() => {
    if (!enabled) return;
    void scanOnce();
    const timer = setInterval(() => void scanOnce(), SCAN_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [enabled, scanOnce]);

  return { scanOnce };
}
