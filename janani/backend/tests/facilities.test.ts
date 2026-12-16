import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import type { PrismaClient } from '@prisma/client';
import { createFacilitiesRouter } from '../src/modules/facilities/routes';

const accessSecret = 'a'.repeat(32);

function createTestApp(rows: Array<Record<string, unknown>>) {
  const findMany = jest.fn().mockResolvedValue(rows);
  const prisma = { anganwadi: { findMany } } as unknown as PrismaClient;
  const app = express();
  app.use('/api/facilities', createFacilitiesRouter(prisma));
  const token = jwt.sign({ sub: 'user-id' }, accessSecret);
  return { app, findMany, token };
}

beforeEach(() => {
  process.env.JWT_ACCESS_SECRET = accessSecret;
  process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
  process.env.OTP_HMAC_SECRET = 'c'.repeat(16);
  process.env.ENCRYPTION_KEY = 'd'.repeat(32);
  process.env.DATABASE_URL = 'mysql://janani:janani@localhost:3306/janani_db';
});

test('returns the closest registered Anganwadi phone within 10 km', async () => {
  const { app, token } = createTestApp([
    {
      id: 'farther',
      name: 'Farther Centre',
      phone: '+91 98765 43211',
      latitude: 12.98,
      longitude: 77.5946,
    },
    {
      id: 'nearest',
      name: 'Nearest Centre',
      phone: '+91 98765 43210',
      latitude: 12.972,
      longitude: 77.5946,
    },
    {
      id: 'no-phone',
      name: 'No Phone Centre',
      phone: null,
      latitude: 12.9717,
      longitude: 77.5946,
    },
  ]);

  const response = await request(app)
    .get('/api/facilities/nearest-anganwadi?latitude=12.9716&longitude=77.5946')
    .set('Authorization', `Bearer ${token}`);

  expect(response.status).toBe(200);
  expect(response.body.contact).toMatchObject({
    id: 'nearest',
    name: 'Nearest Centre',
    phone: '+91 98765 43210',
  });
  expect(response.body.contact.distanceKm).toBeLessThan(1);
});

test('rejects invalid coordinates before querying the directory', async () => {
  const { app, findMany, token } = createTestApp([]);

  const response = await request(app)
    .get('/api/facilities/nearest-anganwadi?latitude=91&longitude=77.5946')
    .set('Authorization', `Bearer ${token}`);

  expect(response.status).toBe(400);
  expect(findMany).not.toHaveBeenCalled();
});

test('requires authentication before reading Anganwadi contact data', async () => {
  const { app, findMany } = createTestApp([]);

  const response = await request(app)
    .get('/api/facilities/nearest-anganwadi?latitude=12.9716&longitude=77.5946');

  expect(response.status).toBe(401);
  expect(findMany).not.toHaveBeenCalled();
});

test('returns no contact when the directory has no valid nearby phone', async () => {
  const { app, token } = createTestApp([
    {
      id: 'far-away',
      name: 'Far Away Centre',
      phone: '+91 98765 43210',
      latitude: 13.2,
      longitude: 77.5946,
    },
    {
      id: 'invalid-phone',
      name: 'Invalid Phone Centre',
      phone: 'not a phone number',
      latitude: 12.9717,
      longitude: 77.5946,
    },
  ]);

  const response = await request(app)
    .get('/api/facilities/nearest-anganwadi?latitude=12.9716&longitude=77.5946')
    .set('Authorization', `Bearer ${token}`);

  expect(response.status).toBe(200);
  expect(response.body.contact).toBeNull();
});
