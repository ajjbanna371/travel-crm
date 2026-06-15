SET @website_page_exists = (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'leads'
    AND COLUMN_NAME = 'website_page'
);
SET @website_page_sql = IF(
  @website_page_exists = 0,
  'ALTER TABLE `leads` ADD COLUMN `website_page` varchar(255) NULL AFTER `source`',
  'SELECT 1'
);
PREPARE website_page_stmt FROM @website_page_sql;
EXECUTE website_page_stmt;
DEALLOCATE PREPARE website_page_stmt;

SET @website_form_name_exists = (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'leads'
    AND COLUMN_NAME = 'website_form_name'
);
SET @website_form_name_sql = IF(
  @website_form_name_exists = 0,
  'ALTER TABLE `leads` ADD COLUMN `website_form_name` varchar(120) NULL AFTER `website_page`',
  'SELECT 1'
);
PREPARE website_form_name_stmt FROM @website_form_name_sql;
EXECUTE website_form_name_stmt;
DEALLOCATE PREPARE website_form_name_stmt;

SET @requested_benefits_exists = (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'leads'
    AND COLUMN_NAME = 'requested_benefits'
);
SET @requested_benefits_sql = IF(
  @requested_benefits_exists = 0,
  'ALTER TABLE `leads` ADD COLUMN `requested_benefits` longtext NULL AFTER `website_form_name`',
  'SELECT 1'
);
PREPARE requested_benefits_stmt FROM @requested_benefits_sql;
EXECUTE requested_benefits_stmt;
DEALLOCATE PREPARE requested_benefits_stmt;
