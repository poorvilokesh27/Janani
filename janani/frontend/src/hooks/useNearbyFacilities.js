import { useCallback, useEffect, useRef, useState } from 'react';
import { distanceBetweenKm, findNearbyFacilities } from '../services/locationService';

const MIN_SEARCH_INTERVAL_MS = 15000;
const MIN_MOVEMENT_KM = 0.1;

const movedEnough = (first, second) => distanceBetweenKm(first, second) >= MIN_MOVEMENT_KM;

export default function useNearbyFacilities(location, searchNearby = findNearbyFacilities) {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const latestLocationRef = useRef(null);
  const timerRef = useRef(null);
  const controllerRef = useRef(null);
  const lastSearchAtRef = useRef(0);
  const lastSearchedLocationRef = useRef(null);
  const forceSearchRef = useRef(false);

  const refresh = useCallback(() => {
    forceSearchRef.current = true;
    setRefreshVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    latestLocationRef.current = location;
    if (!location) {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
      controllerRef.current?.abort();
      controllerRef.current = null;
      lastSearchedLocationRef.current = null;
      setFacilities([]);
      setError('');
      setHasSearched(false);
      setLoading(false);
      return;
    }

    const lastSearchedLocation = lastSearchedLocationRef.current;
    if (!forceSearchRef.current && lastSearchedLocation
      && !movedEnough(lastSearchedLocation, location)) return;
    if (timerRef.current !== null || controllerRef.current) return;

    setLoading(true);
    setError('');
    setHasSearched(false);
    setFacilities([]);
    const delay = Math.max(700, MIN_SEARCH_INTERVAL_MS - (Date.now() - lastSearchAtRef.current));
    timerRef.current = window.setTimeout(async () => {
      timerRef.current = null;
      const requestedLocation = latestLocationRef.current;
      if (!requestedLocation) {
        setLoading(false);
        return;
      }

      const controller = new AbortController();
      controllerRef.current = controller;
      forceSearchRef.current = false;
      lastSearchAtRef.current = Date.now();
      lastSearchedLocationRef.current = requestedLocation;

      try {
        const nearbyFacilities = await searchNearby(requestedLocation, { signal: controller.signal });
        if (!controller.signal.aborted
          && !movedEnough(requestedLocation, latestLocationRef.current || requestedLocation)) {
          setFacilities(nearbyFacilities);
          setHasSearched(true);
        }
      } catch (searchError) {
        if (searchError.name !== 'AbortError' && !controller.signal.aborted
          && !movedEnough(requestedLocation, latestLocationRef.current || requestedLocation)) {
          setError(searchError.message);
          setHasSearched(true);
        }
      } finally {
        if (controllerRef.current === controller) controllerRef.current = null;
        if (!controller.signal.aborted) {
          setLoading(false);
          const currentLocation = latestLocationRef.current;
          if (currentLocation && (forceSearchRef.current
            || movedEnough(requestedLocation, currentLocation))) {
            setRefreshVersion((version) => version + 1);
          }
        }
      }
    }, delay);
  }, [location?.latitude, location?.longitude, refreshVersion, searchNearby]);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    controllerRef.current?.abort();
  }, []);

  return { facilities, loading, error, hasSearched, refresh };
}
