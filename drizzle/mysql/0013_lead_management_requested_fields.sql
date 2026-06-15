ALTER TABLE `leads`
  ADD COLUMN `adults` int NOT NULL DEFAULT 1 AFTER `persons`,
  ADD COLUMN `children` int NOT NULL DEFAULT 0 AFTER `adults`,
  MODIFY COLUMN `status` enum('PENDING','QUOTATION_SENT','SUCCESS','NEW','CONTACTED','FOLLOW_UP','QUOTATION_CREATED','WON','CONVERTED','LOST') NOT NULL DEFAULT 'NEW';

UPDATE `leads`
SET
  `adults` = GREATEST(COALESCE(`persons`, 1), 1),
  `children` = 0,
  `status` = CASE
    WHEN `status` = 'PENDING' THEN 'NEW'
    WHEN `status` = 'QUOTATION_SENT' THEN 'QUOTATION_CREATED'
    WHEN `status` IN ('SUCCESS', 'CONVERTED') THEN 'WON'
    ELSE `status`
  END;
