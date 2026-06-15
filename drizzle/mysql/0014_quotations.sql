CREATE TABLE `quotations` (
  `id` varchar(36) NOT NULL,
  `agency_id` varchar(36) NOT NULL,
  `lead_id` varchar(36) NOT NULL,
  `created_by_id` varchar(36),
  `quotation_number` varchar(80) NOT NULL,
  `revision_number` int NOT NULL DEFAULT 1,
  `status` enum('DRAFT','SENT','REVISED','ACCEPTED','REJECTED','EXPIRED') NOT NULL DEFAULT 'DRAFT',
  `customer_snapshot` json NOT NULL,
  `trip_snapshot` json NOT NULL,
  `package_snapshot` json,
  `line_items` json NOT NULL,
  `package_estimate` decimal(12,2) NOT NULL DEFAULT '0',
  `hotel_estimate` decimal(12,2) NOT NULL DEFAULT '0',
  `transport_estimate` decimal(12,2) NOT NULL DEFAULT '0',
  `activity_estimate` decimal(12,2) NOT NULL DEFAULT '0',
  `subtotal` decimal(12,2) NOT NULL DEFAULT '0',
  `tax_rate` decimal(5,2) NOT NULL DEFAULT '0',
  `tax_amount` decimal(12,2) NOT NULL DEFAULT '0',
  `discount` decimal(12,2) NOT NULL DEFAULT '0',
  `markup` decimal(12,2) NOT NULL DEFAULT '0',
  `final_price` decimal(12,2) NOT NULL DEFAULT '0',
  `sent_via` varchar(40),
  `sent_at` timestamp,
  `expires_at` timestamp,
  `notes` longtext,
  `created_at` timestamp NOT NULL DEFAULT (now()),
  `updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp,
  CONSTRAINT `quotations_id` PRIMARY KEY(`id`),
  CONSTRAINT `quotations_agency_number_unique` UNIQUE(`agency_id`,`quotation_number`)
);
--> statement-breakpoint
ALTER TABLE `quotations` ADD CONSTRAINT `quotations_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE `quotations` ADD CONSTRAINT `quotations_lead_id_leads_id_fk` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE `quotations` ADD CONSTRAINT `quotations_created_by_id_users_id_fk` FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX `quotations_agency_idx` ON `quotations` (`agency_id`);
--> statement-breakpoint
CREATE INDEX `quotations_lead_idx` ON `quotations` (`lead_id`);
--> statement-breakpoint
CREATE INDEX `quotations_status_idx` ON `quotations` (`status`);
--> statement-breakpoint
CREATE INDEX `quotations_created_at_idx` ON `quotations` (`created_at`);
