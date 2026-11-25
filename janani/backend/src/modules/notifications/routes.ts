import express, { type Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { requireAuth } from '../../middleware/auth';

export function createNotificationsRouter(prisma: PrismaClient): Router {
  const router = express.Router();

  router.get('/', requireAuth, async (req, res, next) => {
    try {
      const notifications = await prisma.notification.findMany({
        where: { userId: res.locals.userId },
        orderBy: { createdAt: 'desc' },
        take: 40,
        select: { id: true, type: true, payload: true, readAt: true, createdAt: true },
      });
      res.json({ notifications: notifications.map((item) => ({ ...item, payload: JSON.parse(item.payload) })) });
    } catch (error) { next(error); }
  });

  router.patch('/:id/read', requireAuth, async (req, res, next) => {
    try {
      const result = await prisma.notification.updateMany({
        where: { id: req.params.id, userId: res.locals.userId },
        data: { readAt: new Date() },
      });
      if (!result.count) { res.status(404).json({ message: 'Notification not found' }); return; }
      res.json({ ok: true });
    } catch (error) { next(error); }
  });

  return router;
}
