ALTER TABLE `Reminder`
  ADD COLUMN `kind` VARCHAR(32) NOT NULL DEFAULT 'vaccination',
  ADD COLUMN `title` VARCHAR(150) NOT NULL DEFAULT '',
  ADD COLUMN `hospitalName` VARCHAR(191) NOT NULL DEFAULT '',
  ADD COLUMN `notifyAt` DATETIME(3) NULL,
  ADD COLUMN `timeZone` VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
  ADD COLUMN `emailSentAt` DATETIME(3) NULL,
  ADD COLUMN `smsSentAt` DATETIME(3) NULL,
  ADD COLUMN `webNotifiedAt` DATETIME(3) NULL,
  ADD COLUMN `lastAttemptAt` DATETIME(3) NULL,
  ADD INDEX `Reminder_status_notifyAt_idx` (`status`, `notifyAt`);

ALTER TABLE `Notification`
  ADD COLUMN `readAt` DATETIME(3) NULL;
