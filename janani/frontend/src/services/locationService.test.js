import test from 'node:test';
import assert from 'node:assert/strict';
import {
  distanceBetweenKm,
  findNearestAnganwadiContact,
  findNearbyFacilities,
  parseNearbyFacilities,
} from './locationService.js';

test('nearby place parser classifies facilities and sorts them by distance', () => {
  const origin = { latitude: 12.9716, longitude: 77.5946 };
  const results = parseNearbyFacilities([
    {
      type: 'way',
      id: 2,
      center: { lat: 12.981, lon: 77.5946 },
      tags: { amenity: 'hospital', name: 'City Hospital', 'addr:city': 'Bengaluru' },
    },
    {
      type: 'node',
      id: 3,
      lat: 12.972,
      lon: 77.5946,
      tags: { name: 'Anganwadi Centre 12', phone: '+91 12345 67890' },
    },
    { type: 'node', id: 4, lat: 12.973, lon: 77.5946, tags: { amenity: 'clinic', name: 'Clinic' } },
    { type: 'node', id: 5, tags: { amenity: 'hospital', name: 'Missing coordinates' } },
  ], origin);

  assert.deepEqual(results.map(({ name }) => name), ['Anganwadi Centre 12', 'City Hospital']);
  assert.equal(results[0].type, 'anganwadi');
  assert.equal(results[1].type, 'hospital');
  assert.equal(results[1].address, 'Bengaluru');
  assert.ok(results[0].distanceKm < results[1].distanceKm);
});

test('distance calculation returns zero for identical coordinates', () => {
  const place = { latitude: 12.9716, longitude: 77.5946 };
  assert.equal(distanceBetweenKm(place, place), 0);
});

test('emergency contact selects the nearest Anganwadi with a valid public phone', () => {
  const nearestWithPhone = { type: 'anganwadi', phone: '+91 98765 43210', distanceKm: 2 };
  assert.equal(findNearestAnganwadiContact([
    { type: 'anganwadi', phone: '', distanceKm: 1 },
    { type: 'hospital', phone: '+91 12345 67890', distanceKm: 1.5 },
    nearestWithPhone,
    { type: 'anganwadi', phone: '+91 11111 11111', distanceKm: 3 },
  ]), nearestWithPhone);
});

test('nearby search reports a useful error when the map service cannot be reached', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new TypeError('network unavailable');
  };

  try {
    await assert.rejects(
      findNearbyFacilities({ latitude: 12.9716, longitude: 77.5946 }),
      /Could not load nearby places from OpenStreetMap/
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('nearby search retries the alternate Overpass server after a server error', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    if (calls.length === 1) return { ok: false, status: 502 };
    return {
      ok: true,
      json: async () => ({
        elements: [{ type: 'node', id: 8, lat: 12.972, lon: 77.5946, tags: { name: 'Anganwadi Centre' } }],
      }),
    };
  };

  try {
    const results = await findNearbyFacilities({ latitude: 12.9716, longitude: 77.5946 });
    assert.equal(calls.length, 2);
    assert.equal(results[0].name, 'Anganwadi Centre');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
