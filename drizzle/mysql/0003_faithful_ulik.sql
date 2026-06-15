ALTER TABLE `fastag_accounts` DROP INDEX `fastag_accounts_vehicle_unique`;--> statement-breakpoint
ALTER TABLE `booking_assignments` MODIFY COLUMN `status` enum('ASSIGNED','ACCEPTED','REJECTED','CHANGED','CANCELLED','COMPLETED') NOT NULL DEFAULT 'ASSIGNED';--> statement-breakpoint
ALTER TABLE `agencies` ADD `website_url` varchar(255);--> statement-breakpoint
ALTER TABLE `agencies` ADD `whatsapp_number` varchar(255);--> statement-breakpoint
ALTER TABLE `agencies` ADD `gst_number` varchar(255);--> statement-breakpoint
ALTER TABLE `agencies` ADD `pan_number` varchar(255);