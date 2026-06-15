ALTER TABLE `agencies`
  ADD COLUMN `bank_name` varchar(255) NULL AFTER `pan_number`,
  ADD COLUMN `bank_account_number` varchar(255) NULL AFTER `bank_name`,
  ADD COLUMN `bank_ifsc_code` varchar(255) NULL AFTER `bank_account_number`,
  ADD COLUMN `bank_branch_location` varchar(255) NULL AFTER `bank_ifsc_code`;
