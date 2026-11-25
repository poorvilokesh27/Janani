import express, { type Router } from 'express';
import type { PrismaClient } from '@prisma/client';
import { requireAuth } from '../../middleware/auth';

const validDate = (value: unknown): value is string => typeof value === 'string' && !Number.isNaN(Date.parse(value));
const validTimeZone = (value: unknown): value is string => {
  if (typeof value !== 'string' || value.length > 64) return false;
  try { new Intl.DateTimeFormat('en', { timeZone: value }); return true; } catch { return false; }
};

export function createRemindersRouter(prisma: PrismaClient): Router {
  const router = express.Router();

  router.get('/', requireAuth, async (req, res, next) => {
    try {
      const reminders = await prisma.reminder.findMany({
        where: { userId: res.locals.userId, status: { not: 'CANCELLED' } },
        orderBy: { dueAt: 'asc' },
        select: { id: true, kind: true, title: true, hospitalName: true, dueAt: true, notifyAt: true, timeZone: true, status: true },
      });
      res.json({ reminders });
    } catch (error) { next(error); }
  });

  router.post('/', requireAuth, async (req, res, next) => {
    try {
      const { title, hospitalName, kind, dueAt, notifyAt, timeZone } = req.body;
      if (typeof title !== 'string' || !title.trim() || title.trim().length > 150
        || typeof hospitalName !== 'string' || !hospitalName.trim() || hospitalName.trim().length > 191
        || !['vaccination', 'checkup'].includes(kind)
        || !validDate(dueAt) || !validDate(notifyAt) || !validTimeZone(timeZone)) {
        res.status(400).json({ message: 'Enter a name, hospital, appointment date and time, alert time, and valid time zone.' });
        return;
      }
      const appointment = new Date(dueAt);
      const alert = new Date(notifyAt);
      const now = Date.now();
      if (appointment.getTime() <= now || alert.getTime() <= now || alert.getTime() >= appointment.getTime()) {
        res.status(400).json({ message: 'Choose a future appointment and an alert time before it.' });
        return;
      }
      const reminder = await prisma.reminder.create({
        data: { userId: res.locals.userId, kind, title: title.trim(), hospitalName: hospitalName.trim(), dueAt: appointment, notifyAt: alert, timeZone },
        select: { id: true, kind: true, title: true, hospitalName: true, dueAt: true, notifyAt: true, timeZone: true, status: true },
      });
      res.status(201).json({ reminder });
    } catch (error) { next(error); }
  });

  router.delete('/:id', requireAuth, async (req, res, next) => {
    try {
      const result = await prisma.reminder.updateMany({
        where: { id: req.params.id, userId: res.locals.userId, status: { not: 'CANCELLED' } },
        data: { status: 'CANCELLED' },
      });
      if (!result.count) { res.status(404).json({ message: 'Reminder not found' }); return; }
      res.status(204).send();
    } catch (error) { next(error); }
  });

  return router;
}
