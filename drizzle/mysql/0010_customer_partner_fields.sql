ALTER TABLE `customers`
  ADD COLUMN `business_name` varchar(255) NULL AFTER `id_proof_url`,
  ADD COLUMN `partner_type` enum('TRAVEL_PARTNER','AGENCY_OWNER','BROKER','MILEAGE_PARTNER','CORPORATE_CONTACT','OTHER') NOT NULL DEFAULT 'OTHER' AFTER `business_name`,
  ADD COLUMN `preferred_communication` enum('WHATSAPP','EMAIL','BOTH','PHONE','OTHER') NOT NULL DEFAULT 'WHATSAPP' AFTER `partner_type`,
  ADD COLUMN `preferred_vehicle_type` varchar(255) NULL AFTER `preferred_communication`,
  MODIFY COLUMN `notes` longtext NULL;
