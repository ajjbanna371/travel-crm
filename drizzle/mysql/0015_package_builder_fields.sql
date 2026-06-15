ALTER TABLE `packages`
  ADD COLUMN `start_location` varchar(255) NULL AFTER `destination`,
  ADD COLUMN `end_location` varchar(255) NULL AFTER `start_location`;
--> statement-breakpoint
ALTER TABLE `package_days`
  ADD COLUMN `route` varchar(500) NULL AFTER `location`;
