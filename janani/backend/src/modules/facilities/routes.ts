import express, { type Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { requireAuth } from '../../middleware/auth';
import { distanceBetweenKm } from './utils';

const SEARCH_RADIUS_KM = 10;

function parseCoordinate(value: unknown, minimum: number, maximum: number): number | null {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const coordinate = Number(value);
  return Number.isFinite(coordinate) && coordinate >= minimum && coordinate <= maximum
    ? coordinate
    : null;
}

function isValidPhone(phone: string | null): phone is string {
  if (!phone || !/^\+?[\d\s()-]+$/.test(phone)) return false;
  const digitCount = phone.replace(/\D/g, '').length;
  return digitCount >= 7 && digitCount <= 15;
}

export function createFacilitiesRouter(prisma: PrismaClient): Router {
  const router = express.Router();

  router.get('/nearest-anganwadi', requireAuth, async (req, res, next) => {
    const latitude = parseCoordinate(req.query.latitude, -90, 90);
    const longitude = parseCoordinate(req.query.longitude, -180, 180);
    if (latitude === null || longitude === null) {
      res.status(400).json({ message: 'A valid latitude and longitude are required' });
      return;
    }

    try {
      const latitudeDelta = SEARCH_RADIUS_KM / 111.32;
      const longitudeDelta = Math.min(
        180,
        SEARCH_RADIUS_KM / (111.32 * Math.max(Math.cos((latitude * Math.PI) / 180), 0.01)),
      );
      const candidates = await prisma.anganwadi.findMany({
        where: {
          phone: { not: null },
          latitude: {
            gte: Math.max(-90, latitude - latitudeDelta),
            lte: Math.min(90, latitude + latitudeDelta),
          },
          longitude: {
            gte: Math.max(-180, longitude - longitudeDelta),
            lte: Math.min(180, longitude + longitudeDelta),
          },
        },
        select: {
          id: true,
          name: true,
          phone: true,
          latitude: true,
          longitude: true,
        },
      });

      const contact = candidates
        .filter((candidate) => isValidPhone(candidate.phone))
        .map((candidate) => {
          const place = {
            latitude: Number(candidate.latitude),
            longitude: Number(candidate.longitude),
          };
          return {
            id: candidate.id,
            name: candidate.name,
            phone: candidate.phone,
            ...place,
            distanceKm: distanceBetweenKm({ latitude, longitude }, place),
          };
        })
        .filter((candidate) => candidate.distanceKm <= SEARCH_RADIUS_KM)
        .sort((first, second) => first.distanceKm - second.distanceKm)[0] ?? null;

      res.json({ contact });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
