const OVERPASS_ENDPOINTS = [
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];
const SEARCH_RADIUS_METRES = 10000;
const SEARCH_TIMEOUT_MS = 15000;
const ANGANWADI_NAME = /anganwadi|anganvadi|angawadi|angwadi/i;

const locationErrorMessage = (error) => {
  if (error?.code === 1) return 'Location permission was denied. Allow location access in your browser settings and try again.';
  if (error?.code === 2) return 'Your location is unavailable. Check your device location settings and try again.';
  if (error?.code === 3) return 'Getting your location timed out. Please try again.';
  return error?.message || 'Could not get your location. Check permission and try again.';
};

const toLocation = (position) => ({
  latitude: position.coords.latitude,
  longitude: position.coords.longitude,
  accuracy: position.coords.accuracy,
  recordedAt: new Date().toISOString(),
});

export const getCurrentLocation = () => new Promise((resolve, reject) => {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    reject(new Error('GPS is not supported by this browser.'));
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => resolve(toLocation(position)),
    (error) => reject(new Error(locationErrorMessage(error))),
    { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 }
  );
});

export const watchLiveLocation = (onUpdate, onError) => {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    onError('GPS is not supported by this browser.');
    return null;
  }

  return navigator.geolocation.watchPosition(
    (position) => onUpdate(toLocation(position)),
    (error) => onError(locationErrorMessage(error)),
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
  );
};

export const stopLiveLocation = (watchId) => {
  if (watchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
    navigator.geolocation.clearWatch(watchId);
  }
};

export const distanceBetweenKm = (first, second) => {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(second.latitude - first.latitude);
  const longitudeDelta = radians(second.longitude - first.longitude);
  const firstLatitude = radians(first.latitude);
  const secondLatitude = radians(second.latitude);
  const haversine = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(firstLatitude) * Math.cos(secondLatitude) * Math.sin(longitudeDelta / 2) ** 2;
  const boundedHaversine = Math.min(1, haversine);

  return 6371 * 2 * Math.atan2(Math.sqrt(boundedHaversine), Math.sqrt(1 - boundedHaversine));
};

export const parseNearbyFacilities = (elements, origin) => {
  const uniqueFacilities = new Map();

  for (const element of elements) {
    const tags = element.tags || {};
    const isHospital = tags.amenity === 'hospital' || tags.healthcare === 'hospital';
    const isAnganwadi = ANGANWADI_NAME.test(tags.name || '');
    if (!isHospital && !isAnganwadi) continue;

    const latitude = Number(element.lat ?? element.center?.lat);
    const longitude = Number(element.lon ?? element.center?.lon);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;

    const name = tags.name || (isHospital ? 'Hospital' : 'Anganwadi');
    const type = isHospital ? 'hospital' : 'anganwadi';
    const distanceKm = distanceBetweenKm(origin, { latitude, longitude });
    const facility = {
      id: `${element.type}-${element.id}`,
      name,
      type,
      address: [
        [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' '),
        tags['addr:suburb'] || tags['addr:neighbourhood'],
        tags['addr:city'] || tags['addr:town'] || tags['addr:village'],
      ].filter(Boolean).join(', '),
      phone: tags.phone || tags['contact:phone'] || '',
      latitude,
      longitude,
      distanceKm,
    };
    const key = `${type}:${name.toLowerCase()}:${latitude.toFixed(5)},${longitude.toFixed(5)}`;
    if (!uniqueFacilities.has(key)) uniqueFacilities.set(key, facility);
  }

  return [...uniqueFacilities.values()].sort((first, second) => first.distanceKm - second.distanceKm);
};

export const findNearestAnganwadiContact = (facilities) => facilities.find((facility) => (
  facility.type === 'anganwadi'
  && typeof facility.phone === 'string'
  && /^\+?[\d\s()-]+$/.test(facility.phone)
  && /\d/.test(facility.phone)
));

const requestOverpass = async (endpoint, query, signal) => {
  const url = new URL(endpoint);
  url.searchParams.set('data', query);
  const requestController = new AbortController();
  const timeout = setTimeout(() => requestController.abort(), SEARCH_TIMEOUT_MS);
  const abortRequest = () => requestController.abort();
  signal?.addEventListener('abort', abortRequest, { once: true });
  if (signal?.aborted) requestController.abort();

  let response;
  let data;
  try {
    response = await fetch(url, { signal: requestController.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) {
      throw new Error(`Nearby-place search is temporarily unavailable (${response.status}). Please try again.`);
    }
    data = await response.json();
  } catch (error) {
    if (signal?.aborted) throw error;
    if (requestController.signal.aborted) {
      throw new Error('Nearby-place search timed out. Please try again.');
    }
    if (response && !response.ok) throw error;
    if (response) {
      throw new Error('The nearby-place service returned an unreadable response. Please try again.');
    }
    throw new Error('Could not connect to the nearby-place service. Check your internet connection and try again.');
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', abortRequest);
  }

  if (!Array.isArray(data.elements)) {
    throw new Error('The nearby-place service returned an invalid response. Please try again.');
  }
  return data.elements;
};

export const findNearbyFacilities = async (location, { signal } = {}) => {
  const { latitude, longitude } = location || {};
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
    || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    throw new Error('A valid current location is required to search nearby places.');
  }

  const query = `[out:json][timeout:12];(nwr(around:${SEARCH_RADIUS_METRES},${latitude},${longitude})["amenity"="hospital"];nwr(around:${SEARCH_RADIUS_METRES},${latitude},${longitude})["healthcare"="hospital"];nwr(around:${SEARCH_RADIUS_METRES},${latitude},${longitude})["name"~"anganwadi|anganvadi|angawadi|angwadi",i];);out center tags;`;
  const failures = [];
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const elements = await requestOverpass(endpoint, query, signal);
      return parseNearbyFacilities(elements, { latitude, longitude });
    } catch (error) {
      if (signal?.aborted) throw error;
      failures.push(error.message);
    }
  }

  throw new Error(`Could not load nearby places from OpenStreetMap. ${failures.join(' ')} Use the Google Maps search link or try again later.`);
};
