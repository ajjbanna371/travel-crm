ALTER TABLE `leads` ADD COLUMN `trip_end_date` timestamp NULL;
ALTER TABLE `proforma_invoices` MODIFY COLUMN `customer_id` varchar(36) NULL;
ALTER TABLE `proforma_invoices` ADD COLUMN `lead_id` varchar(36) NULL AFTER `customer_id`;
CREATE INDEX `proforma_invoices_lead_idx` ON `proforma_invoices` (`lead_id`);
ALTER TABLE `proforma_invoices` ADD CONSTRAINT `proforma_invoices_lead_id_leads_id_fk` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE SET NULL;
