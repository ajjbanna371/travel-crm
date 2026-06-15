ALTER TABLE `leads`
  ADD COLUMN `pickup_location` varchar(255) NULL AFTER `destination`,
  ADD COLUMN `drop_location` varchar(255) NULL AFTER `pickup_location`,
  ADD COLUMN `vehicle_type` varchar(255) NULL AFTER `trip_end_date`,
  MODIFY COLUMN `source` enum('WEBSITE','CUSTOMER','GOOGLE_ADS','REFERRAL','WHATSAPP','INSTAGRAM','FACEBOOK','WALK_IN','PHONE_CALL','OTHER') NOT NULL DEFAULT 'OTHER',
  MODIFY COLUMN `status` enum('PENDING','QUOTATION_SENT','SUCCESS','NEW','CONTACTED','FOLLOW_UP','CONVERTED','LOST') NOT NULL DEFAULT 'PENDING',
  MODIFY COLUMN `notes` longtext NULL;
