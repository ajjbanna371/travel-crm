CREATE TABLE IF NOT EXISTS `agency_bank_accounts` (
  `id` varchar(36) NOT NULL,
  `agency_id` varchar(36) NOT NULL,
  `bank_name` varchar(255) NOT NULL,
  `account_number` varchar(255) NOT NULL,
  `ifsc_code` varchar(255) NOT NULL,
  `branch_location` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL,
  PRIMARY KEY (`id`),
  KEY `agency_bank_accounts_agency_idx` (`agency_id`),
  KEY `agency_bank_accounts_created_at_idx` (`created_at`),
  CONSTRAINT `agency_bank_accounts_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies` (`id`) ON DELETE CASCADE
);
