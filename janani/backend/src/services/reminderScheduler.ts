import type { PrismaClient, Reminder } from '@prisma/client';
import { logger } from '../lib/logger';
import { sendReminderEmail, sendReminderSms } from './emailService';

const pollIntervalMs = 30_000;
const retryIntervalMs = 5 * 60_000;

function notificationMessage(reminder: Reminder): string {
  const appointment = new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: reminder.timeZone,
  }).format(reminder.dueAt);
  const label = reminder.kind === 'checkup' ? 'check-up' : 'vaccination';
  return `Tomorrow: ${reminder.title} (${label}) at ${reminder.hospitalName}, ${appointment}.`;
}

async function deliverDueReminder(prisma: PrismaClient, reminder: Reminder): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: reminder.userId },
    select: { email: true, mobile: true },
  });
  const message = notificationMessage(reminder);
  let webNotifiedAt = reminder.webNotifiedAt;
  let emailSentAt = reminder.emailSentAt;
  let smsSentAt = reminder.smsSentAt;
  if (!webNotifiedAt) {
    await prisma.notification.create({
      data: {
        userId: reminder.userId,
        type: 'CARE_REMINDER',
        payload: JSON.stringify({ title: 'Your appointment is tomorrow', message, reminderId: reminder.id }),
      },
    });
    webNotifiedAt = new Date();
    await prisma.reminder.update({ where: { id: reminder.id }, data: { webNotifiedAt } });
  }

  if (!emailSentAt) {
    try {
      if (user?.email) {
        await sendReminderEmail(user.email, {
          kind: reminder.kind,
          title: reminder.title,
          hospitalName: reminder.hospitalName,
          appointmentAt: reminder.dueAt,
          timeZone: reminder.timeZone,
        });
        logger.info({ reminderId: reminder.id }, 'Reminder email sent');
      } else {
        logger.info({ reminderId: reminder.id }, 'Reminder email skipped because this account has no email address');
      }
      emailSentAt = new Date();
      await prisma.reminder.update({ where: { id: reminder.id }, data: { emailSentAt } });
    } catch (error) {
      logger.error({ reminderId: reminder.id, error }, 'Reminder email delivery failed; it will be retried');
    }
  }

  if (!smsSentAt) {
    try {
      if (user?.mobile) {
        await sendReminderSms(user.mobile, {
          kind: reminder.kind,
          title: reminder.title,
          hospitalName: reminder.hospitalName,
          appointmentAt: reminder.dueAt,
          timeZone: reminder.timeZone,
        });
        logger.info({ reminderId: reminder.id }, 'Reminder SMS sent');
      } else {
        logger.info({ reminderId: reminder.id }, 'Reminder SMS skipped because this account has no mobile number');
      }
      smsSentAt = new Date();
      await prisma.reminder.update({ where: { id: reminder.id }, data: { smsSentAt } });
    } catch (error) {
      logger.error({ reminderId: reminder.id, error }, 'Reminder SMS delivery failed; it will be retried');
    }
  }

  await prisma.reminder.update({
    where: { id: reminder.id },
    data: { lastAttemptAt: new Date(), ...(webNotifiedAt && emailSentAt && smsSentAt ? { status: 'SENT' } : {}) },
  });
}

export function startReminderScheduler(prisma: PrismaClient): () => void {
  let running = false;
  const processDue = async () => {
    if (running) return;
    running = true;
    try {
      const now = new Date();
      const retryBefore = new Date(now.getTime() - retryIntervalMs);
      const reminders = await prisma.reminder.findMany({
        where: {
          status: 'PENDING',
          notifyAt: { lte: now },
          OR: [{ lastAttemptAt: null }, { lastAttemptAt: { lt: retryBefore } }],
        },
        take: 100,
      });
      for (const reminder of reminders) {
        try {
          await deliverDueReminder(prisma, reminder);
        } catch (error) {
          await prisma.reminder.update({ where: { id: reminder.id }, data: { lastAttemptAt: new Date() } }).catch(() => undefined);
          logger.error({ reminderId: reminder.id, error }, 'Reminder delivery failed; it will be retried');
        }
      }
    } catch (error) {
      logger.error({ error }, 'Reminder scheduler could not check due reminders');
    } finally {
      running = false;
    }
  };
  const timer = setInterval(() => void processDue(), pollIntervalMs);
  timer.unref();
  void processDue();
  return () => clearInterval(timer);
}
