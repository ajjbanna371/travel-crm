CREATE TABLE `password_reset_otps` (
  `id` varchar(36) NOT NULL,
  `user_id` varchar(36) NOT NULL,
  `agency_id` varchar(36),
  `email` varchar(255) NOT NULL,
  `otp_hash` varchar(255) NOT NULL,
  `expires_at` timestamp NOT NULL,
  `used_at` timestamp,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `password_reset_otps_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `password_reset_otps` ADD CONSTRAINT `password_reset_otps_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE `password_reset_otps` ADD CONSTRAINT `password_reset_otps_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX `password_reset_otps_user_idx` ON `password_reset_otps` (`user_id`);
--> statement-breakpoint
CREATE INDEX `password_reset_otps_agency_idx` ON `password_reset_otps` (`agency_id`);
--> statement-breakpoint
CREATE INDEX `password_reset_otps_email_idx` ON `password_reset_otps` (`email`);
--> statement-breakpoint
CREATE INDEX `password_reset_otps_expires_at_idx` ON `password_reset_otps` (`expires_at`);
