ALTER TABLE `quotations`
  ADD COLUMN `booking_id` varchar(36) NULL AFTER `lead_id`,
  ADD INDEX `quotations_booking_idx` (`booking_id`);
