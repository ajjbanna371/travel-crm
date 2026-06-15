CREATE TABLE `activity_logs` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36),
	`user_id` varchar(36),
	`module` varchar(255) NOT NULL,
	`action` varchar(255) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` varchar(255),
	`entity_type` varchar(255),
	`entity_id` varchar(255),
	`metadata` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activity_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `agencies` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`owner_name` varchar(255) NOT NULL,
	`owner_email` varchar(255) NOT NULL,
	`owner_phone` varchar(255) NOT NULL,
	`business_email` varchar(255),
	`business_phone` varchar(255),
	`address` varchar(255),
	`city` varchar(255),
	`state` varchar(255),
	`country` varchar(255) NOT NULL DEFAULT 'India',
	`logo_url` varchar(255),
	`status` enum('PENDING','ACTIVE','INACTIVE','SUSPENDED','EXPIRED','REJECTED') NOT NULL DEFAULT 'PENDING',
	`rejection_reason` varchar(255),
	`trial_ends_at` timestamp,
	`plan_expires_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `agencies_id` PRIMARY KEY(`id`),
	CONSTRAINT `agencies_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `agency_modules` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`module_key` enum('CRM','LEADS','STAFF','DRIVERS','VEHICLES','PACKAGES','ITINERARY','BOOKINGS','ASSIGNMENTS','PAYMENTS','EXPENSES','REPORTS','WHATSAPP','GMAIL','FASTAG','GPS','LANDING_PAGE','BLOG','GALLERY','NOTIFICATIONS') NOT NULL,
	`is_enabled` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `agency_modules_id` PRIMARY KEY(`id`),
	CONSTRAINT `agency_modules_agency_module_unique` UNIQUE(`agency_id`,`module_key`)
);
--> statement-breakpoint
CREATE TABLE `agency_subscriptions` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`plan_id` varchar(36) NOT NULL,
	`status` enum('TRIAL','ACTIVE','PAST_DUE','EXPIRED','CANCELLED') NOT NULL DEFAULT 'TRIAL',
	`started_at` timestamp NOT NULL DEFAULT (now()),
	`trial_ends_at` timestamp,
	`expires_at` timestamp,
	`cancelled_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `agency_subscriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36),
	`user_id` varchar(36),
	`action` varchar(255) NOT NULL,
	`entity_type` varchar(255) NOT NULL,
	`entity_id` varchar(255),
	`severity` enum('LOW','MEDIUM','HIGH','CRITICAL') NOT NULL DEFAULT 'LOW',
	`module` varchar(255) NOT NULL DEFAULT 'SYSTEM',
	`description` varchar(255),
	`old_values` json,
	`new_values` json,
	`metadata` json,
	`request_id` varchar(255),
	`session_id` varchar(255),
	`ip_address` varchar(255),
	`user_agent` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `blogs` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`category` varchar(255),
	`banner_image_url` varchar(255),
	`meta_title` varchar(255),
	`meta_description` varchar(500),
	`description` text,
	`created_by_id` varchar(36),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `blogs_id` PRIMARY KEY(`id`),
	CONSTRAINT `blogs_agency_slug_unique` UNIQUE(`agency_id`,`slug`)
);
--> statement-breakpoint
CREATE TABLE `booking_assignments` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`booking_id` varchar(36) NOT NULL,
	`driver_id` varchar(36),
	`vehicle_id` varchar(36),
	`staff_id` varchar(36),
	`status` enum('ASSIGNED','CHANGED','CANCELLED','COMPLETED') NOT NULL DEFAULT 'ASSIGNED',
	`assigned_at` timestamp NOT NULL DEFAULT (now()),
	`changed_at` timestamp,
	`notes` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `booking_assignments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `booking_customizations` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`booking_id` varchar(36) NOT NULL,
	`request_type` varchar(255) NOT NULL,
	`request_details` json NOT NULL,
	`admin_response` varchar(255),
	`price_change` decimal(12,2),
	`status` enum('PENDING','APPROVED','REJECTED','MODIFIED') NOT NULL DEFAULT 'PENDING',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `booking_customizations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bookings` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`booking_number` varchar(255) NOT NULL,
	`customer_id` varchar(36) NOT NULL,
	`package_id` varchar(36),
	`travel_date` timestamp NOT NULL,
	`return_date` timestamp,
	`passengers` int NOT NULL DEFAULT 1,
	`adults` int NOT NULL DEFAULT 1,
	`children` int NOT NULL DEFAULT 0,
	`pickup_location` varchar(255),
	`drop_location` varchar(255),
	`selected_vehicle_category_id` varchar(36),
	`assigned_vehicle_id` varchar(36),
	`assigned_driver_id` varchar(36),
	`assigned_staff_id` varchar(36),
	`booking_amount` decimal(12,2) NOT NULL,
	`advance_amount` decimal(12,2) NOT NULL DEFAULT '0',
	`pending_amount` decimal(12,2) NOT NULL DEFAULT '0',
	`payment_status` enum('PENDING','PARTIAL','PAID','REFUNDED','FAILED') NOT NULL DEFAULT 'PENDING',
	`booking_status` enum('INQUIRY_RECEIVED','UNDER_DISCUSSION','QUOTATION_SENT','CONFIRMED','ADVANCE_PAID','FULLY_PAID','ASSIGNED','ONGOING','COMPLETED','CANCELLED') NOT NULL DEFAULT 'INQUIRY_RECEIVED',
	`trip_status` enum('NOT_STARTED','ON_THE_WAY','PICKED_UP_CUSTOMER','REACHED_DESTINATION','DAY_COMPLETED','TRIP_COMPLETED') NOT NULL DEFAULT 'NOT_STARTED',
	`final_itinerary_id` varchar(36),
	`cancellation_reason` varchar(255),
	`notes` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `bookings_id` PRIMARY KEY(`id`),
	CONSTRAINT `bookings_agency_booking_unique` UNIQUE(`agency_id`,`booking_number`)
);
--> statement-breakpoint
CREATE TABLE `custom_itineraries` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`category` varchar(255),
	`meta_title` varchar(255),
	`meta_description` varchar(500),
	`duration` varchar(255),
	`destination_covered` text,
	`status` enum('DRAFT','READY','SENT','CONFIRMED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
	`cover_image_url` longtext,
	`data` json NOT NULL,
	`created_by_id` varchar(36),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `custom_itineraries_id` PRIMARY KEY(`id`),
	CONSTRAINT `custom_itineraries_agency_slug_unique` UNIQUE(`agency_id`,`slug`)
);
--> statement-breakpoint
CREATE TABLE `customer_documents` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`customer_id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`file_url` varchar(255) NOT NULL,
	`file_type` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customer_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `customers` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`mobile` varchar(255) NOT NULL,
	`whatsapp` varchar(255),
	`email` varchar(255),
	`address` varchar(255),
	`city` varchar(255),
	`state` varchar(255),
	`country` varchar(255),
	`id_proof_url` varchar(255),
	`customer_type` enum('INDIVIDUAL','FAMILY','CORPORATE','GROUP') NOT NULL DEFAULT 'INDIVIDUAL',
	`lead_source` enum('WEBSITE','WHATSAPP','INSTAGRAM','FACEBOOK','REFERRAL','WALK_IN','PHONE_CALL','OTHER') NOT NULL DEFAULT 'OTHER',
	`status` enum('NEW','INTERESTED','FOLLOW_UP','CONVERTED','LOST','INACTIVE') NOT NULL DEFAULT 'NEW',
	`notes` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `customers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `customization_activities` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`customization_id` varchar(36) NOT NULL,
	`user_id` varchar(36),
	`action` varchar(255) NOT NULL,
	`description` varchar(255) NOT NULL,
	`metadata` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `customization_activities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `driver_documents` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`driver_id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`file_url` varchar(255) NOT NULL,
	`expiry_date` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `driver_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `driver_expenses` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`driver_id` varchar(36) NOT NULL,
	`booking_id` varchar(36),
	`expense_type` enum('TOLL','FOOD','PETROL_DIESEL','PARKING','REPAIR','PERMIT','DRIVER_ALLOWANCE','OTHER') NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`date_time` timestamp NOT NULL DEFAULT (now()),
	`location` varchar(255),
	`description` varchar(255),
	`proof_image_url` varchar(255),
	`payment_mode` enum('CASH','UPI','CARD','BANK_TRANSFER','CHEQUE','ONLINE','OTHER') NOT NULL DEFAULT 'CASH',
	`status` enum('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
	`approved_by_id` varchar(36),
	`approved_at` timestamp,
	`rejection_reason` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `driver_expenses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `drivers` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`user_id` varchar(36),
	`name` varchar(255) NOT NULL,
	`mobile` varchar(255) NOT NULL,
	`whatsapp` varchar(255),
	`email` varchar(255),
	`address` varchar(255),
	`license_number` varchar(255) NOT NULL,
	`license_expiry_date` timestamp,
	`id_proof_url` varchar(255),
	`salary_commission_type` varchar(255),
	`emergency_contact` varchar(255),
	`assigned_vehicle_id` varchar(36),
	`status` enum('AVAILABLE','ON_TRIP','ON_LEAVE','INACTIVE') NOT NULL DEFAULT 'AVAILABLE',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `drivers_id` PRIMARY KEY(`id`),
	CONSTRAINT `drivers_user_unique` UNIQUE(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `fastag_accounts` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`vehicle_id` varchar(36) NOT NULL,
	`fastag_id` varchar(255) NOT NULL,
	`provider` varchar(255) NOT NULL,
	`current_balance` decimal(12,2) NOT NULL DEFAULT '0',
	`last_synced_at` timestamp,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `fastag_accounts_id` PRIMARY KEY(`id`),
	CONSTRAINT `fastag_accounts_vehicle_unique` UNIQUE(`vehicle_id`)
);
--> statement-breakpoint
CREATE TABLE `fastag_transactions` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`fastag_account_id` varchar(36) NOT NULL,
	`vehicle_id` varchar(36) NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`toll_plaza` varchar(255) NOT NULL,
	`transaction_date` timestamp NOT NULL,
	`provider_transaction_id` varchar(255),
	`raw_payload` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `fastag_transactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `file_assets` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36),
	`uploaded_by_id` varchar(36),
	`type` enum('PACKAGE_IMAGE','PACKAGE_BANNER','CUSTOMER_DOCUMENT','DRIVER_DOCUMENT','VEHICLE_DOCUMENT','EXPENSE_PROOF','ITINERARY_PDF','AGENCY_LOGO','STAFF_AVATAR','DRIVER_AVATAR','PUBLIC_SITE_IMAGE','WHATSAPP_DOCUMENT','REPORT_EXPORT','OTHER') NOT NULL,
	`file_name` varchar(255) NOT NULL,
	`file_url` varchar(255) NOT NULL,
	`storage_key` varchar(255) NOT NULL DEFAULT '',
	`bucket` varchar(255) NOT NULL DEFAULT '',
	`visibility` enum('PUBLIC','PRIVATE') NOT NULL DEFAULT 'PRIVATE',
	`mime_type` varchar(255) NOT NULL,
	`size` int NOT NULL,
	`checksum` varchar(255),
	`width` int,
	`height` int,
	`related_entity_type` varchar(255),
	`related_entity_id` varchar(255),
	`metadata` json NOT NULL DEFAULT ('{}'),
	`deleted_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `file_assets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gmail_connections` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`sender_name` varchar(255) NOT NULL,
	`sender_email` varchar(255) NOT NULL,
	`app_password` text NOT NULL,
	`smtp_host` varchar(255) NOT NULL DEFAULT 'smtp.gmail.com',
	`smtp_port` int NOT NULL DEFAULT 587,
	`status` enum('DISCONNECTED','CONNECTED') NOT NULL DEFAULT 'CONNECTED',
	`connected_at` timestamp NOT NULL DEFAULT (now()),
	`disconnected_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `gmail_connections_id` PRIMARY KEY(`id`),
	CONSTRAINT `gmail_connections_agency_unique` UNIQUE(`agency_id`)
);
--> statement-breakpoint
CREATE TABLE `gmail_logs` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`template_id` varchar(36),
	`to_email` varchar(255) NOT NULL,
	`cc` varchar(255),
	`bcc` varchar(255),
	`subject` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`status` enum('QUEUED','SENT','FAILED') NOT NULL DEFAULT 'QUEUED',
	`provider_message_id` varchar(255),
	`error_message` varchar(255),
	`sent_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `gmail_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gmail_templates` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`subject` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `gmail_templates_id` PRIMARY KEY(`id`),
	CONSTRAINT `gmail_templates_agency_name_unique` UNIQUE(`agency_id`,`name`)
);
--> statement-breakpoint
CREATE TABLE `gps_providers` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`api_base_url` varchar(255) NOT NULL,
	`api_key_encrypted` varchar(255) NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `gps_providers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gps_vehicle_mappings` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`vehicle_id` varchar(36) NOT NULL,
	`provider_id` varchar(36) NOT NULL,
	`device_id` varchar(255) NOT NULL,
	`last_latitude` decimal(10,7),
	`last_longitude` decimal(10,7),
	`last_speed` decimal(8,2),
	`last_location_at` timestamp,
	`raw_payload` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `gps_vehicle_mappings_id` PRIMARY KEY(`id`),
	CONSTRAINT `gps_mappings_agency_vehicle_provider_unique` UNIQUE(`agency_id`,`vehicle_id`,`provider_id`)
);
--> statement-breakpoint
CREATE TABLE `itineraries` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`booking_id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`customer_snapshot` json NOT NULL,
	`package_snapshot` json,
	`booking_snapshot` json NOT NULL,
	`driver_snapshot` json,
	`vehicle_snapshot` json,
	`payment_snapshot` json,
	`pdf_url` varchar(255),
	`generated_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `itineraries_id` PRIMARY KEY(`id`),
	CONSTRAINT `itineraries_booking_unique` UNIQUE(`booking_id`)
);
--> statement-breakpoint
CREATE TABLE `itinerary_days` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`itinerary_id` varchar(36) NOT NULL,
	`day_number` int NOT NULL,
	`data` json NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `itinerary_days_id` PRIMARY KEY(`id`),
	CONSTRAINT `itinerary_days_itinerary_day_unique` UNIQUE(`itinerary_id`,`day_number`)
);
--> statement-breakpoint
CREATE TABLE `itinerary_templates` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` varchar(255),
	`source_package_id` varchar(36),
	`data` json NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `itinerary_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `job_logs` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36),
	`queue_name` varchar(255) NOT NULL,
	`job_name` varchar(255) NOT NULL,
	`job_id` varchar(255),
	`status` enum('QUEUED','STARTED','COMPLETED','FAILED','RETRIED') NOT NULL DEFAULT 'QUEUED',
	`attempts` int NOT NULL DEFAULT 0,
	`max_attempts` int NOT NULL DEFAULT 3,
	`payload` json NOT NULL,
	`result` json,
	`error_message` varchar(255),
	`started_at` timestamp,
	`completed_at` timestamp,
	`failed_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `job_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lead_activities` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`lead_id` varchar(36) NOT NULL,
	`user_id` varchar(36),
	`action` varchar(255) NOT NULL,
	`description` varchar(255) NOT NULL,
	`metadata` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lead_activities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lead_follow_ups` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`lead_id` varchar(36) NOT NULL,
	`assigned_to_id` varchar(36),
	`title` varchar(255) NOT NULL,
	`notes` varchar(255),
	`follow_up_at` timestamp NOT NULL,
	`is_completed` boolean NOT NULL DEFAULT false,
	`completed_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `lead_follow_ups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lead_notes` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`lead_id` varchar(36) NOT NULL,
	`user_id` varchar(36),
	`note` varchar(255) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `lead_notes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`phone` varchar(255) NOT NULL,
	`whatsapp` varchar(255),
	`email` varchar(255),
	`destination` varchar(255),
	`travel_date` timestamp,
	`persons` int NOT NULL DEFAULT 1,
	`budget` decimal(12,2),
	`source` enum('WEBSITE','WHATSAPP','INSTAGRAM','FACEBOOK','REFERRAL','WALK_IN','PHONE_CALL','OTHER') NOT NULL DEFAULT 'OTHER',
	`assigned_staff_id` varchar(36),
	`status` enum('NEW','CONTACTED','FOLLOW_UP','QUOTATION_SENT','CONVERTED','LOST') NOT NULL DEFAULT 'NEW',
	`follow_up_date` timestamp,
	`notes` varchar(255),
	`converted_customer_id` varchar(36),
	`converted_booking_id` varchar(36),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36),
	`user_id` varchar(36),
	`title` varchar(255) NOT NULL,
	`message` varchar(255) NOT NULL,
	`type` enum('INFO','SUCCESS','WARNING','ERROR') NOT NULL DEFAULT 'INFO',
	`is_read` boolean NOT NULL DEFAULT false,
	`metadata` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`read_at` timestamp,
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `package_addons` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`package_id` varchar(36),
	`title` varchar(255) NOT NULL,
	`type` varchar(255) NOT NULL,
	`description` varchar(255),
	`price` decimal(12,2) NOT NULL DEFAULT '0',
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `package_addons_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `package_day_activities` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`package_day_id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`type` varchar(255),
	`start_time` varchar(255),
	`end_time` varchar(255),
	`location` varchar(255),
	`price` decimal(12,2),
	`description` text,
	`is_included` boolean NOT NULL DEFAULT true,
	`image_url` varchar(255),
	`sort_order` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `package_day_activities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `package_days` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`package_id` varchar(36) NOT NULL,
	`day_number` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`city` varchar(255),
	`location` varchar(255),
	`start_time` varchar(255),
	`end_time` varchar(255),
	`description` text,
	`images` json,
	`videos` json,
	`sort_order` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `package_days_id` PRIMARY KEY(`id`),
	CONSTRAINT `package_days_package_day_unique` UNIQUE(`package_id`,`day_number`)
);
--> statement-breakpoint
CREATE TABLE `package_foods` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`package_day_id` varchar(36) NOT NULL,
	`breakfast_included` boolean NOT NULL DEFAULT false,
	`lunch_included` boolean NOT NULL DEFAULT false,
	`dinner_included` boolean NOT NULL DEFAULT false,
	`snacks_included` boolean NOT NULL DEFAULT false,
	`custom_food_notes` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `package_foods_id` PRIMARY KEY(`id`),
	CONSTRAINT `package_foods_package_day_unique` UNIQUE(`package_day_id`)
);
--> statement-breakpoint
CREATE TABLE `package_images` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`package_id` varchar(36) NOT NULL,
	`image_url` varchar(255) NOT NULL,
	`alt_text` varchar(255),
	`sort_order` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `package_images_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `package_notes` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`package_day_id` varchar(36) NOT NULL,
	`special_instructions` varchar(255),
	`customer_notes` varchar(255),
	`internal_admin_notes` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `package_notes_id` PRIMARY KEY(`id`),
	CONSTRAINT `package_notes_package_day_unique` UNIQUE(`package_day_id`)
);
--> statement-breakpoint
CREATE TABLE `package_stays` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`package_day_id` varchar(36) NOT NULL,
	`hotel_name` varchar(255) NOT NULL,
	`hotel_category` varchar(255),
	`room_type` varchar(255),
	`check_in_time` varchar(255),
	`check_out_time` varchar(255),
	`is_included` boolean NOT NULL DEFAULT true,
	`images` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `package_stays_id` PRIMARY KEY(`id`),
	CONSTRAINT `package_stays_package_day_unique` UNIQUE(`package_day_id`)
);
--> statement-breakpoint
CREATE TABLE `package_transports` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`package_day_id` varchar(36) NOT NULL,
	`pickup_location` varchar(255),
	`drop_location` varchar(255),
	`vehicle_category_id` varchar(36),
	`distance` decimal(10,2),
	`approx_travel_time` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `package_transports_id` PRIMARY KEY(`id`),
	CONSTRAINT `package_transports_package_day_unique` UNIQUE(`package_day_id`)
);
--> statement-breakpoint
CREATE TABLE `packages` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`destination` varchar(255) NOT NULL,
	`category` enum('HONEYMOON','FAMILY','ADVENTURE','RELIGIOUS','CORPORATE','WEEKEND','CUSTOM') NOT NULL DEFAULT 'CUSTOM',
	`duration` varchar(255) NOT NULL,
	`days` int NOT NULL,
	`nights` int NOT NULL,
	`starting_price` decimal(12,2) NOT NULL,
	`final_price` decimal(12,2),
	`discount` decimal(12,2),
	`banner_image_url` varchar(255),
	`short_description` text,
	`full_description` text,
	`inclusions` json,
	`exclusions` json,
	`terms_and_conditions` text,
	`cancellation_policy` text,
	`available_dates` json,
	`status` enum('DRAFT','PUBLISHED','UNPUBLISHED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
	`is_featured` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `packages_id` PRIMARY KEY(`id`),
	CONSTRAINT `packages_agency_slug_unique` UNIQUE(`agency_id`,`slug`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`booking_id` varchar(36) NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`mode` enum('CASH','UPI','CARD','BANK_TRANSFER','CHEQUE','ONLINE','OTHER') NOT NULL,
	`status` enum('PENDING','PARTIAL','PAID','REFUNDED','FAILED') NOT NULL DEFAULT 'PENDING',
	`transaction_id` varchar(255),
	`payment_date` timestamp NOT NULL DEFAULT (now()),
	`notes` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `permissions` (
	`id` varchar(36) NOT NULL,
	`key` varchar(255) NOT NULL,
	`label` varchar(255) NOT NULL,
	`module` enum('CRM','LEADS','STAFF','DRIVERS','VEHICLES','PACKAGES','ITINERARY','BOOKINGS','ASSIGNMENTS','PAYMENTS','EXPENSES','REPORTS','WHATSAPP','GMAIL','FASTAG','GPS','LANDING_PAGE','BLOG','GALLERY','NOTIFICATIONS') NOT NULL,
	`description` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `permissions_id` PRIMARY KEY(`id`),
	CONSTRAINT `permissions_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
CREATE TABLE `platform_settings` (
	`id` varchar(36) NOT NULL,
	`key` varchar(255) NOT NULL,
	`value` json NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `platform_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `platform_settings_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
CREATE TABLE `role_permissions` (
	`id` varchar(36) NOT NULL,
	`role_id` varchar(36) NOT NULL,
	`permission_id` varchar(36) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `role_permissions_id` PRIMARY KEY(`id`),
	CONSTRAINT `role_permissions_unique` UNIQUE(`role_id`,`permission_id`)
);
--> statement-breakpoint
CREATE TABLE `roles` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36),
	`name` varchar(255) NOT NULL,
	`description` varchar(255),
	`is_system` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `roles_id` PRIMARY KEY(`id`),
	CONSTRAINT `roles_agency_name_unique` UNIQUE(`agency_id`,`name`)
);
--> statement-breakpoint
CREATE TABLE `scheduled_jobs` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36),
	`name` varchar(255) NOT NULL,
	`queue_name` varchar(255) NOT NULL,
	`cron_expression` varchar(255) NOT NULL,
	`is_enabled` boolean NOT NULL DEFAULT true,
	`last_run_at` timestamp,
	`next_run_at` timestamp,
	`metadata` json NOT NULL DEFAULT ('{}'),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `scheduled_jobs_id` PRIMARY KEY(`id`),
	CONSTRAINT `scheduled_jobs_agency_name_unique` UNIQUE(`agency_id`,`name`)
);
--> statement-breakpoint
CREATE TABLE `staff_profiles` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`department` varchar(255),
	`assigned_branch` varchar(255),
	`status` varchar(255) NOT NULL DEFAULT 'active',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `staff_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `staff_profiles_user_unique` UNIQUE(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `subscription_plans` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` varchar(255),
	`price_monthly` decimal(12,2) NOT NULL,
	`price_yearly` decimal(12,2) NOT NULL,
	`max_users` int NOT NULL,
	`max_drivers` int NOT NULL,
	`max_vehicles` int NOT NULL,
	`max_packages` int NOT NULL,
	`storage_limit_mb` int,
	`modules` json NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subscription_plans_id` PRIMARY KEY(`id`),
	CONSTRAINT `subscription_plans_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `user_permissions` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`permission_id` varchar(36) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `user_permissions_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_permissions_unique` UNIQUE(`user_id`,`permission_id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36),
	`role_id` varchar(36),
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`mobile` varchar(255),
	`password_hash` varchar(255) NOT NULL,
	`avatar_url` varchar(255),
	`user_role` enum('SUPER_ADMIN','AGENCY_ADMIN','STAFF','DRIVER','CUSTOMER') NOT NULL DEFAULT 'STAFF',
	`is_active` boolean NOT NULL DEFAULT true,
	`last_login_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `vehicle_categories` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`vehicle_type` enum('SEDAN','SUV','TEMPO_TRAVELLER','BUS','LUXURY_CAR','BIKE','OTHER') NOT NULL,
	`seating_capacity` int NOT NULL,
	`base_rate` decimal(12,2) NOT NULL,
	`per_km_rate` decimal(12,2) NOT NULL,
	`per_day_rate` decimal(12,2) NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vehicle_categories_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vehicle_documents` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`vehicle_id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`file_url` varchar(255) NOT NULL,
	`expiry_date` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vehicle_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vehicle_maintenances` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`vehicle_id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` varchar(255),
	`amount` decimal(12,2) NOT NULL,
	`service_date` timestamp NOT NULL,
	`next_service_date` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vehicle_maintenances_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vehicles` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`vehicle_category_id` varchar(36),
	`name` varchar(255) NOT NULL,
	`number` varchar(255) NOT NULL,
	`vehicle_type` enum('SEDAN','SUV','TEMPO_TRAVELLER','BUS','LUXURY_CAR','BIKE','OTHER') NOT NULL,
	`seating_capacity` int NOT NULL,
	`fuel_type` enum('PETROL','DIESEL','CNG','ELECTRIC','HYBRID','OTHER') NOT NULL DEFAULT 'DIESEL',
	`insurance_expiry` timestamp,
	`pollution_expiry` timestamp,
	`fitness_expiry` timestamp,
	`permit_expiry` timestamp,
	`fastag_id` varchar(255),
	`gps_device_id` varchar(255),
	`current_driver_id` varchar(36),
	`status` enum('AVAILABLE','ASSIGNED','MAINTENANCE','INACTIVE') NOT NULL DEFAULT 'AVAILABLE',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `vehicles_id` PRIMARY KEY(`id`),
	CONSTRAINT `vehicles_agency_number_unique` UNIQUE(`agency_id`,`number`)
);
--> statement-breakpoint
CREATE TABLE `whatsapp_connections` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`business_name` varchar(255) NOT NULL,
	`phone_number` varchar(255) NOT NULL,
	`phone_number_id` varchar(255) NOT NULL,
	`business_account_id` varchar(255),
	`access_token` text NOT NULL,
	`webhook_verify_token` varchar(255),
	`status` enum('DISCONNECTED','CONNECTED') NOT NULL DEFAULT 'CONNECTED',
	`connected_at` timestamp NOT NULL DEFAULT (now()),
	`disconnected_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `whatsapp_connections_id` PRIMARY KEY(`id`),
	CONSTRAINT `whatsapp_connections_agency_unique` UNIQUE(`agency_id`)
);
--> statement-breakpoint
CREATE TABLE `whatsapp_logs` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`to_number` varchar(255) NOT NULL,
	`template_id` varchar(36),
	`message` varchar(255) NOT NULL,
	`document_url` varchar(255),
	`status` enum('QUEUED','SENT','DELIVERED','READ','FAILED') NOT NULL DEFAULT 'QUEUED',
	`provider_message_id` varchar(255),
	`error_message` varchar(255),
	`sent_at` timestamp,
	`delivered_at` timestamp,
	`read_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `whatsapp_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `whatsapp_templates` (
	`id` varchar(36) NOT NULL,
	`agency_id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`template_key` varchar(255) NOT NULL,
	`language` varchar(255) NOT NULL DEFAULT 'en',
	`body` varchar(255) NOT NULL,
	`variables` json,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `whatsapp_templates_id` PRIMARY KEY(`id`),
	CONSTRAINT `whatsapp_templates_agency_template_unique` UNIQUE(`agency_id`,`template_key`)
);
--> statement-breakpoint
ALTER TABLE `activity_logs` ADD CONSTRAINT `activity_logs_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `activity_logs` ADD CONSTRAINT `activity_logs_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `agency_modules` ADD CONSTRAINT `agency_modules_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `agency_subscriptions` ADD CONSTRAINT `agency_subscriptions_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `agency_subscriptions` ADD CONSTRAINT `agency_subscriptions_plan_id_subscription_plans_id_fk` FOREIGN KEY (`plan_id`) REFERENCES `subscription_plans`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `blogs` ADD CONSTRAINT `blogs_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `blogs` ADD CONSTRAINT `blogs_created_by_id_users_id_fk` FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `booking_assignments` ADD CONSTRAINT `booking_assignments_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `booking_assignments` ADD CONSTRAINT `booking_assignments_booking_id_bookings_id_fk` FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `booking_assignments` ADD CONSTRAINT `booking_assignments_driver_id_drivers_id_fk` FOREIGN KEY (`driver_id`) REFERENCES `drivers`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `booking_assignments` ADD CONSTRAINT `booking_assignments_vehicle_id_vehicles_id_fk` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `booking_assignments` ADD CONSTRAINT `booking_assignments_staff_id_users_id_fk` FOREIGN KEY (`staff_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `booking_customizations` ADD CONSTRAINT `booking_customizations_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `booking_customizations` ADD CONSTRAINT `booking_customizations_booking_id_bookings_id_fk` FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_customer_id_customers_id_fk` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_package_id_packages_id_fk` FOREIGN KEY (`package_id`) REFERENCES `packages`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_selected_vehicle_category_id_vehicle_categories_id_fk` FOREIGN KEY (`selected_vehicle_category_id`) REFERENCES `vehicle_categories`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_assigned_vehicle_id_vehicles_id_fk` FOREIGN KEY (`assigned_vehicle_id`) REFERENCES `vehicles`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_assigned_driver_id_drivers_id_fk` FOREIGN KEY (`assigned_driver_id`) REFERENCES `drivers`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_assigned_staff_id_users_id_fk` FOREIGN KEY (`assigned_staff_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `custom_itineraries` ADD CONSTRAINT `custom_itineraries_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `custom_itineraries` ADD CONSTRAINT `custom_itineraries_created_by_id_users_id_fk` FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `customer_documents` ADD CONSTRAINT `customer_documents_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `customer_documents` ADD CONSTRAINT `customer_documents_customer_id_customers_id_fk` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `customers` ADD CONSTRAINT `customers_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `customization_activities` ADD CONSTRAINT `customization_activities_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `customization_activities` ADD CONSTRAINT `customization_activities_customization_id_booking_customizations_id_fk` FOREIGN KEY (`customization_id`) REFERENCES `booking_customizations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `customization_activities` ADD CONSTRAINT `customization_activities_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `driver_documents` ADD CONSTRAINT `driver_documents_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `driver_documents` ADD CONSTRAINT `driver_documents_driver_id_drivers_id_fk` FOREIGN KEY (`driver_id`) REFERENCES `drivers`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `driver_expenses` ADD CONSTRAINT `driver_expenses_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `driver_expenses` ADD CONSTRAINT `driver_expenses_driver_id_drivers_id_fk` FOREIGN KEY (`driver_id`) REFERENCES `drivers`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `driver_expenses` ADD CONSTRAINT `driver_expenses_booking_id_bookings_id_fk` FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `driver_expenses` ADD CONSTRAINT `driver_expenses_approved_by_id_users_id_fk` FOREIGN KEY (`approved_by_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `drivers` ADD CONSTRAINT `drivers_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `drivers` ADD CONSTRAINT `drivers_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `fastag_accounts` ADD CONSTRAINT `fastag_accounts_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `fastag_accounts` ADD CONSTRAINT `fastag_accounts_vehicle_id_vehicles_id_fk` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `fastag_transactions` ADD CONSTRAINT `fastag_transactions_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `fastag_transactions` ADD CONSTRAINT `fastag_transactions_fastag_account_id_fastag_accounts_id_fk` FOREIGN KEY (`fastag_account_id`) REFERENCES `fastag_accounts`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `fastag_transactions` ADD CONSTRAINT `fastag_transactions_vehicle_id_vehicles_id_fk` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `file_assets` ADD CONSTRAINT `file_assets_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `file_assets` ADD CONSTRAINT `file_assets_uploaded_by_id_users_id_fk` FOREIGN KEY (`uploaded_by_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `gmail_connections` ADD CONSTRAINT `gmail_connections_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `gmail_logs` ADD CONSTRAINT `gmail_logs_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `gmail_logs` ADD CONSTRAINT `gmail_logs_template_id_gmail_templates_id_fk` FOREIGN KEY (`template_id`) REFERENCES `gmail_templates`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `gmail_templates` ADD CONSTRAINT `gmail_templates_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `gps_providers` ADD CONSTRAINT `gps_providers_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `gps_vehicle_mappings` ADD CONSTRAINT `gps_vehicle_mappings_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `gps_vehicle_mappings` ADD CONSTRAINT `gps_vehicle_mappings_vehicle_id_vehicles_id_fk` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `gps_vehicle_mappings` ADD CONSTRAINT `gps_vehicle_mappings_provider_id_gps_providers_id_fk` FOREIGN KEY (`provider_id`) REFERENCES `gps_providers`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `itineraries` ADD CONSTRAINT `itineraries_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `itineraries` ADD CONSTRAINT `itineraries_booking_id_bookings_id_fk` FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `itinerary_days` ADD CONSTRAINT `itinerary_days_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `itinerary_days` ADD CONSTRAINT `itinerary_days_itinerary_id_itineraries_id_fk` FOREIGN KEY (`itinerary_id`) REFERENCES `itineraries`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `itinerary_templates` ADD CONSTRAINT `itinerary_templates_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `itinerary_templates` ADD CONSTRAINT `itinerary_templates_source_package_id_packages_id_fk` FOREIGN KEY (`source_package_id`) REFERENCES `packages`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `job_logs` ADD CONSTRAINT `job_logs_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `lead_activities` ADD CONSTRAINT `lead_activities_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `lead_activities` ADD CONSTRAINT `lead_activities_lead_id_leads_id_fk` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `lead_activities` ADD CONSTRAINT `lead_activities_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `lead_follow_ups` ADD CONSTRAINT `lead_follow_ups_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `lead_follow_ups` ADD CONSTRAINT `lead_follow_ups_lead_id_leads_id_fk` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `lead_follow_ups` ADD CONSTRAINT `lead_follow_ups_assigned_to_id_users_id_fk` FOREIGN KEY (`assigned_to_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `lead_notes` ADD CONSTRAINT `lead_notes_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `lead_notes` ADD CONSTRAINT `lead_notes_lead_id_leads_id_fk` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `lead_notes` ADD CONSTRAINT `lead_notes_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `leads` ADD CONSTRAINT `leads_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `leads` ADD CONSTRAINT `leads_assigned_staff_id_users_id_fk` FOREIGN KEY (`assigned_staff_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `leads` ADD CONSTRAINT `leads_converted_customer_id_customers_id_fk` FOREIGN KEY (`converted_customer_id`) REFERENCES `customers`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `leads` ADD CONSTRAINT `leads_converted_booking_id_bookings_id_fk` FOREIGN KEY (`converted_booking_id`) REFERENCES `bookings`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_addons` ADD CONSTRAINT `package_addons_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_addons` ADD CONSTRAINT `package_addons_package_id_packages_id_fk` FOREIGN KEY (`package_id`) REFERENCES `packages`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_day_activities` ADD CONSTRAINT `package_day_activities_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_day_activities` ADD CONSTRAINT `package_day_activities_package_day_id_package_days_id_fk` FOREIGN KEY (`package_day_id`) REFERENCES `package_days`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_days` ADD CONSTRAINT `package_days_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_days` ADD CONSTRAINT `package_days_package_id_packages_id_fk` FOREIGN KEY (`package_id`) REFERENCES `packages`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_foods` ADD CONSTRAINT `package_foods_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_foods` ADD CONSTRAINT `package_foods_package_day_id_package_days_id_fk` FOREIGN KEY (`package_day_id`) REFERENCES `package_days`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_images` ADD CONSTRAINT `package_images_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_images` ADD CONSTRAINT `package_images_package_id_packages_id_fk` FOREIGN KEY (`package_id`) REFERENCES `packages`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_notes` ADD CONSTRAINT `package_notes_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_notes` ADD CONSTRAINT `package_notes_package_day_id_package_days_id_fk` FOREIGN KEY (`package_day_id`) REFERENCES `package_days`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_stays` ADD CONSTRAINT `package_stays_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_stays` ADD CONSTRAINT `package_stays_package_day_id_package_days_id_fk` FOREIGN KEY (`package_day_id`) REFERENCES `package_days`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_transports` ADD CONSTRAINT `package_transports_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_transports` ADD CONSTRAINT `package_transports_package_day_id_package_days_id_fk` FOREIGN KEY (`package_day_id`) REFERENCES `package_days`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `package_transports` ADD CONSTRAINT `package_transports_vehicle_category_id_vehicle_categories_id_fk` FOREIGN KEY (`vehicle_category_id`) REFERENCES `vehicle_categories`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `packages` ADD CONSTRAINT `packages_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `payments` ADD CONSTRAINT `payments_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `payments` ADD CONSTRAINT `payments_booking_id_bookings_id_fk` FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_role_id_roles_id_fk` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_permission_id_permissions_id_fk` FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `roles` ADD CONSTRAINT `roles_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `scheduled_jobs` ADD CONSTRAINT `scheduled_jobs_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `staff_profiles` ADD CONSTRAINT `staff_profiles_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `staff_profiles` ADD CONSTRAINT `staff_profiles_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_permissions` ADD CONSTRAINT `user_permissions_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `user_permissions` ADD CONSTRAINT `user_permissions_permission_id_permissions_id_fk` FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_role_id_roles_id_fk` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `vehicle_categories` ADD CONSTRAINT `vehicle_categories_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `vehicle_documents` ADD CONSTRAINT `vehicle_documents_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `vehicle_documents` ADD CONSTRAINT `vehicle_documents_vehicle_id_vehicles_id_fk` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `vehicle_maintenances` ADD CONSTRAINT `vehicle_maintenances_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `vehicle_maintenances` ADD CONSTRAINT `vehicle_maintenances_vehicle_id_vehicles_id_fk` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `vehicles` ADD CONSTRAINT `vehicles_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `vehicles` ADD CONSTRAINT `vehicles_vehicle_category_id_vehicle_categories_id_fk` FOREIGN KEY (`vehicle_category_id`) REFERENCES `vehicle_categories`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `vehicles` ADD CONSTRAINT `vehicles_current_driver_id_drivers_id_fk` FOREIGN KEY (`current_driver_id`) REFERENCES `drivers`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `whatsapp_connections` ADD CONSTRAINT `whatsapp_connections_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `whatsapp_logs` ADD CONSTRAINT `whatsapp_logs_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `whatsapp_logs` ADD CONSTRAINT `whatsapp_logs_template_id_whatsapp_templates_id_fk` FOREIGN KEY (`template_id`) REFERENCES `whatsapp_templates`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `whatsapp_templates` ADD CONSTRAINT `whatsapp_templates_agency_id_agencies_id_fk` FOREIGN KEY (`agency_id`) REFERENCES `agencies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `activity_logs_agency_idx` ON `activity_logs` (`agency_id`);--> statement-breakpoint
CREATE INDEX `activity_logs_user_idx` ON `activity_logs` (`user_id`);--> statement-breakpoint
CREATE INDEX `activity_logs_module_idx` ON `activity_logs` (`module`);--> statement-breakpoint
CREATE INDEX `activity_logs_entity_idx` ON `activity_logs` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE INDEX `activity_logs_created_at_idx` ON `activity_logs` (`created_at`);--> statement-breakpoint
CREATE INDEX `agencies_status_idx` ON `agencies` (`status`);--> statement-breakpoint
CREATE INDEX `agencies_created_at_idx` ON `agencies` (`created_at`);--> statement-breakpoint
CREATE INDEX `agency_modules_agency_idx` ON `agency_modules` (`agency_id`);--> statement-breakpoint
CREATE INDEX `agency_subscriptions_agency_idx` ON `agency_subscriptions` (`agency_id`);--> statement-breakpoint
CREATE INDEX `agency_subscriptions_plan_idx` ON `agency_subscriptions` (`plan_id`);--> statement-breakpoint
CREATE INDEX `agency_subscriptions_status_idx` ON `agency_subscriptions` (`status`);--> statement-breakpoint
CREATE INDEX `audit_logs_agency_idx` ON `audit_logs` (`agency_id`);--> statement-breakpoint
CREATE INDEX `audit_logs_user_idx` ON `audit_logs` (`user_id`);--> statement-breakpoint
CREATE INDEX `audit_logs_severity_idx` ON `audit_logs` (`severity`);--> statement-breakpoint
CREATE INDEX `audit_logs_module_idx` ON `audit_logs` (`module`);--> statement-breakpoint
CREATE INDEX `audit_logs_entity_idx` ON `audit_logs` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE INDEX `audit_logs_created_at_idx` ON `audit_logs` (`created_at`);--> statement-breakpoint
CREATE INDEX `blogs_agency_idx` ON `blogs` (`agency_id`);--> statement-breakpoint
CREATE INDEX `blogs_slug_idx` ON `blogs` (`slug`);--> statement-breakpoint
CREATE INDEX `booking_assignments_agency_idx` ON `booking_assignments` (`agency_id`);--> statement-breakpoint
CREATE INDEX `booking_assignments_booking_idx` ON `booking_assignments` (`booking_id`);--> statement-breakpoint
CREATE INDEX `booking_assignments_driver_idx` ON `booking_assignments` (`driver_id`);--> statement-breakpoint
CREATE INDEX `booking_assignments_vehicle_idx` ON `booking_assignments` (`vehicle_id`);--> statement-breakpoint
CREATE INDEX `booking_assignments_status_idx` ON `booking_assignments` (`status`);--> statement-breakpoint
CREATE INDEX `booking_customizations_agency_idx` ON `booking_customizations` (`agency_id`);--> statement-breakpoint
CREATE INDEX `booking_customizations_booking_idx` ON `booking_customizations` (`booking_id`);--> statement-breakpoint
CREATE INDEX `booking_customizations_status_idx` ON `booking_customizations` (`status`);--> statement-breakpoint
CREATE INDEX `bookings_agency_idx` ON `bookings` (`agency_id`);--> statement-breakpoint
CREATE INDEX `bookings_booking_number_idx` ON `bookings` (`booking_number`);--> statement-breakpoint
CREATE INDEX `bookings_travel_date_idx` ON `bookings` (`travel_date`);--> statement-breakpoint
CREATE INDEX `bookings_booking_status_idx` ON `bookings` (`booking_status`);--> statement-breakpoint
CREATE INDEX `bookings_payment_status_idx` ON `bookings` (`payment_status`);--> statement-breakpoint
CREATE INDEX `custom_itineraries_agency_idx` ON `custom_itineraries` (`agency_id`);--> statement-breakpoint
CREATE INDEX `custom_itineraries_status_idx` ON `custom_itineraries` (`status`);--> statement-breakpoint
CREATE INDEX `custom_itineraries_created_by_idx` ON `custom_itineraries` (`created_by_id`);--> statement-breakpoint
CREATE INDEX `customer_documents_agency_idx` ON `customer_documents` (`agency_id`);--> statement-breakpoint
CREATE INDEX `customer_documents_customer_idx` ON `customer_documents` (`customer_id`);--> statement-breakpoint
CREATE INDEX `customers_agency_idx` ON `customers` (`agency_id`);--> statement-breakpoint
CREATE INDEX `customers_mobile_idx` ON `customers` (`mobile`);--> statement-breakpoint
CREATE INDEX `customers_email_idx` ON `customers` (`email`);--> statement-breakpoint
CREATE INDEX `customers_status_idx` ON `customers` (`status`);--> statement-breakpoint
CREATE INDEX `customization_activities_agency_idx` ON `customization_activities` (`agency_id`);--> statement-breakpoint
CREATE INDEX `customization_activities_customization_idx` ON `customization_activities` (`customization_id`);--> statement-breakpoint
CREATE INDEX `customization_activities_created_at_idx` ON `customization_activities` (`created_at`);--> statement-breakpoint
CREATE INDEX `driver_documents_agency_idx` ON `driver_documents` (`agency_id`);--> statement-breakpoint
CREATE INDEX `driver_documents_owner_idx` ON `driver_documents` (`driver_id`);--> statement-breakpoint
CREATE INDEX `driver_expenses_agency_idx` ON `driver_expenses` (`agency_id`);--> statement-breakpoint
CREATE INDEX `driver_expenses_driver_idx` ON `driver_expenses` (`driver_id`);--> statement-breakpoint
CREATE INDEX `driver_expenses_booking_idx` ON `driver_expenses` (`booking_id`);--> statement-breakpoint
CREATE INDEX `driver_expenses_status_idx` ON `driver_expenses` (`status`);--> statement-breakpoint
CREATE INDEX `driver_expenses_date_idx` ON `driver_expenses` (`date_time`);--> statement-breakpoint
CREATE INDEX `drivers_agency_idx` ON `drivers` (`agency_id`);--> statement-breakpoint
CREATE INDEX `drivers_mobile_idx` ON `drivers` (`mobile`);--> statement-breakpoint
CREATE INDEX `drivers_status_idx` ON `drivers` (`status`);--> statement-breakpoint
CREATE INDEX `fastag_accounts_agency_idx` ON `fastag_accounts` (`agency_id`);--> statement-breakpoint
CREATE INDEX `fastag_accounts_fastag_idx` ON `fastag_accounts` (`fastag_id`);--> statement-breakpoint
CREATE INDEX `fastag_transactions_agency_idx` ON `fastag_transactions` (`agency_id`);--> statement-breakpoint
CREATE INDEX `fastag_transactions_account_idx` ON `fastag_transactions` (`fastag_account_id`);--> statement-breakpoint
CREATE INDEX `fastag_transactions_vehicle_idx` ON `fastag_transactions` (`vehicle_id`);--> statement-breakpoint
CREATE INDEX `fastag_transactions_date_idx` ON `fastag_transactions` (`transaction_date`);--> statement-breakpoint
CREATE INDEX `file_assets_agency_idx` ON `file_assets` (`agency_id`);--> statement-breakpoint
CREATE INDEX `file_assets_uploaded_by_idx` ON `file_assets` (`uploaded_by_id`);--> statement-breakpoint
CREATE INDEX `file_assets_type_idx` ON `file_assets` (`type`);--> statement-breakpoint
CREATE INDEX `file_assets_visibility_idx` ON `file_assets` (`visibility`);--> statement-breakpoint
CREATE INDEX `file_assets_related_idx` ON `file_assets` (`related_entity_type`,`related_entity_id`);--> statement-breakpoint
CREATE INDEX `file_assets_created_at_idx` ON `file_assets` (`created_at`);--> statement-breakpoint
CREATE INDEX `gmail_connections_agency_idx` ON `gmail_connections` (`agency_id`);--> statement-breakpoint
CREATE INDEX `gmail_connections_status_idx` ON `gmail_connections` (`status`);--> statement-breakpoint
CREATE INDEX `gmail_logs_agency_idx` ON `gmail_logs` (`agency_id`);--> statement-breakpoint
CREATE INDEX `gmail_logs_template_idx` ON `gmail_logs` (`template_id`);--> statement-breakpoint
CREATE INDEX `gmail_logs_status_idx` ON `gmail_logs` (`status`);--> statement-breakpoint
CREATE INDEX `gmail_logs_created_at_idx` ON `gmail_logs` (`created_at`);--> statement-breakpoint
CREATE INDEX `gmail_templates_agency_idx` ON `gmail_templates` (`agency_id`);--> statement-breakpoint
CREATE INDEX `gmail_templates_active_idx` ON `gmail_templates` (`is_active`);--> statement-breakpoint
CREATE INDEX `gps_providers_agency_idx` ON `gps_providers` (`agency_id`);--> statement-breakpoint
CREATE INDEX `gps_providers_active_idx` ON `gps_providers` (`is_active`);--> statement-breakpoint
CREATE INDEX `gps_mappings_agency_idx` ON `gps_vehicle_mappings` (`agency_id`);--> statement-breakpoint
CREATE INDEX `gps_mappings_vehicle_idx` ON `gps_vehicle_mappings` (`vehicle_id`);--> statement-breakpoint
CREATE INDEX `gps_mappings_provider_idx` ON `gps_vehicle_mappings` (`provider_id`);--> statement-breakpoint
CREATE INDEX `itineraries_agency_idx` ON `itineraries` (`agency_id`);--> statement-breakpoint
CREATE INDEX `itinerary_days_agency_idx` ON `itinerary_days` (`agency_id`);--> statement-breakpoint
CREATE INDEX `itinerary_days_itinerary_idx` ON `itinerary_days` (`itinerary_id`);--> statement-breakpoint
CREATE INDEX `itinerary_templates_agency_idx` ON `itinerary_templates` (`agency_id`);--> statement-breakpoint
CREATE INDEX `itinerary_templates_source_package_idx` ON `itinerary_templates` (`source_package_id`);--> statement-breakpoint
CREATE INDEX `job_logs_agency_idx` ON `job_logs` (`agency_id`);--> statement-breakpoint
CREATE INDEX `job_logs_queue_idx` ON `job_logs` (`queue_name`);--> statement-breakpoint
CREATE INDEX `job_logs_job_idx` ON `job_logs` (`job_id`);--> statement-breakpoint
CREATE INDEX `job_logs_status_idx` ON `job_logs` (`status`);--> statement-breakpoint
CREATE INDEX `job_logs_created_at_idx` ON `job_logs` (`created_at`);--> statement-breakpoint
CREATE INDEX `lead_activities_agency_idx` ON `lead_activities` (`agency_id`);--> statement-breakpoint
CREATE INDEX `lead_activities_lead_idx` ON `lead_activities` (`lead_id`);--> statement-breakpoint
CREATE INDEX `lead_activities_created_at_idx` ON `lead_activities` (`created_at`);--> statement-breakpoint
CREATE INDEX `lead_follow_ups_agency_idx` ON `lead_follow_ups` (`agency_id`);--> statement-breakpoint
CREATE INDEX `lead_follow_ups_lead_idx` ON `lead_follow_ups` (`lead_id`);--> statement-breakpoint
CREATE INDEX `lead_follow_ups_assigned_idx` ON `lead_follow_ups` (`assigned_to_id`);--> statement-breakpoint
CREATE INDEX `lead_follow_ups_follow_up_at_idx` ON `lead_follow_ups` (`follow_up_at`);--> statement-breakpoint
CREATE INDEX `lead_notes_agency_idx` ON `lead_notes` (`agency_id`);--> statement-breakpoint
CREATE INDEX `lead_notes_lead_idx` ON `lead_notes` (`lead_id`);--> statement-breakpoint
CREATE INDEX `lead_notes_user_idx` ON `lead_notes` (`user_id`);--> statement-breakpoint
CREATE INDEX `leads_agency_idx` ON `leads` (`agency_id`);--> statement-breakpoint
CREATE INDEX `leads_phone_idx` ON `leads` (`phone`);--> statement-breakpoint
CREATE INDEX `leads_email_idx` ON `leads` (`email`);--> statement-breakpoint
CREATE INDEX `leads_status_idx` ON `leads` (`status`);--> statement-breakpoint
CREATE INDEX `leads_assigned_staff_idx` ON `leads` (`assigned_staff_id`);--> statement-breakpoint
CREATE INDEX `notifications_agency_idx` ON `notifications` (`agency_id`);--> statement-breakpoint
CREATE INDEX `notifications_user_idx` ON `notifications` (`user_id`);--> statement-breakpoint
CREATE INDEX `notifications_read_idx` ON `notifications` (`is_read`);--> statement-breakpoint
CREATE INDEX `notifications_created_at_idx` ON `notifications` (`created_at`);--> statement-breakpoint
CREATE INDEX `package_addons_agency_idx` ON `package_addons` (`agency_id`);--> statement-breakpoint
CREATE INDEX `package_addons_package_idx` ON `package_addons` (`package_id`);--> statement-breakpoint
CREATE INDEX `package_addons_active_idx` ON `package_addons` (`is_active`);--> statement-breakpoint
CREATE INDEX `package_day_activities_agency_idx` ON `package_day_activities` (`agency_id`);--> statement-breakpoint
CREATE INDEX `package_day_activities_day_idx` ON `package_day_activities` (`package_day_id`);--> statement-breakpoint
CREATE INDEX `package_days_agency_idx` ON `package_days` (`agency_id`);--> statement-breakpoint
CREATE INDEX `package_days_package_idx` ON `package_days` (`package_id`);--> statement-breakpoint
CREATE INDEX `package_foods_agency_idx` ON `package_foods` (`agency_id`);--> statement-breakpoint
CREATE INDEX `package_images_agency_idx` ON `package_images` (`agency_id`);--> statement-breakpoint
CREATE INDEX `package_images_package_idx` ON `package_images` (`package_id`);--> statement-breakpoint
CREATE INDEX `package_notes_agency_idx` ON `package_notes` (`agency_id`);--> statement-breakpoint
CREATE INDEX `package_stays_agency_idx` ON `package_stays` (`agency_id`);--> statement-breakpoint
CREATE INDEX `package_transports_agency_idx` ON `package_transports` (`agency_id`);--> statement-breakpoint
CREATE INDEX `packages_agency_idx` ON `packages` (`agency_id`);--> statement-breakpoint
CREATE INDEX `packages_slug_idx` ON `packages` (`slug`);--> statement-breakpoint
CREATE INDEX `packages_status_idx` ON `packages` (`status`);--> statement-breakpoint
CREATE INDEX `packages_category_idx` ON `packages` (`category`);--> statement-breakpoint
CREATE INDEX `payments_agency_idx` ON `payments` (`agency_id`);--> statement-breakpoint
CREATE INDEX `payments_booking_idx` ON `payments` (`booking_id`);--> statement-breakpoint
CREATE INDEX `payments_status_idx` ON `payments` (`status`);--> statement-breakpoint
CREATE INDEX `payments_payment_date_idx` ON `payments` (`payment_date`);--> statement-breakpoint
CREATE INDEX `permissions_module_idx` ON `permissions` (`module`);--> statement-breakpoint
CREATE INDEX `role_permissions_role_idx` ON `role_permissions` (`role_id`);--> statement-breakpoint
CREATE INDEX `role_permissions_permission_idx` ON `role_permissions` (`permission_id`);--> statement-breakpoint
CREATE INDEX `roles_agency_idx` ON `roles` (`agency_id`);--> statement-breakpoint
CREATE INDEX `scheduled_jobs_agency_idx` ON `scheduled_jobs` (`agency_id`);--> statement-breakpoint
CREATE INDEX `scheduled_jobs_queue_idx` ON `scheduled_jobs` (`queue_name`);--> statement-breakpoint
CREATE INDEX `scheduled_jobs_enabled_idx` ON `scheduled_jobs` (`is_enabled`);--> statement-breakpoint
CREATE INDEX `staff_profiles_agency_idx` ON `staff_profiles` (`agency_id`);--> statement-breakpoint
CREATE INDEX `staff_profiles_status_idx` ON `staff_profiles` (`status`);--> statement-breakpoint
CREATE INDEX `subscription_plans_active_idx` ON `subscription_plans` (`is_active`);--> statement-breakpoint
CREATE INDEX `user_permissions_user_idx` ON `user_permissions` (`user_id`);--> statement-breakpoint
CREATE INDEX `user_permissions_permission_idx` ON `user_permissions` (`permission_id`);--> statement-breakpoint
CREATE INDEX `users_agency_idx` ON `users` (`agency_id`);--> statement-breakpoint
CREATE INDEX `users_role_idx` ON `users` (`role_id`);--> statement-breakpoint
CREATE INDEX `users_user_role_idx` ON `users` (`user_role`);--> statement-breakpoint
CREATE INDEX `users_active_idx` ON `users` (`is_active`);--> statement-breakpoint
CREATE INDEX `vehicle_categories_agency_idx` ON `vehicle_categories` (`agency_id`);--> statement-breakpoint
CREATE INDEX `vehicle_categories_type_idx` ON `vehicle_categories` (`vehicle_type`);--> statement-breakpoint
CREATE INDEX `vehicle_categories_active_idx` ON `vehicle_categories` (`is_active`);--> statement-breakpoint
CREATE INDEX `vehicle_documents_agency_idx` ON `vehicle_documents` (`agency_id`);--> statement-breakpoint
CREATE INDEX `vehicle_documents_owner_idx` ON `vehicle_documents` (`vehicle_id`);--> statement-breakpoint
CREATE INDEX `vehicle_maintenances_agency_idx` ON `vehicle_maintenances` (`agency_id`);--> statement-breakpoint
CREATE INDEX `vehicle_maintenances_vehicle_idx` ON `vehicle_maintenances` (`vehicle_id`);--> statement-breakpoint
CREATE INDEX `vehicle_maintenances_service_date_idx` ON `vehicle_maintenances` (`service_date`);--> statement-breakpoint
CREATE INDEX `vehicles_agency_idx` ON `vehicles` (`agency_id`);--> statement-breakpoint
CREATE INDEX `vehicles_number_idx` ON `vehicles` (`number`);--> statement-breakpoint
CREATE INDEX `vehicles_status_idx` ON `vehicles` (`status`);--> statement-breakpoint
CREATE INDEX `vehicles_type_idx` ON `vehicles` (`vehicle_type`);--> statement-breakpoint
CREATE INDEX `whatsapp_connections_agency_idx` ON `whatsapp_connections` (`agency_id`);--> statement-breakpoint
CREATE INDEX `whatsapp_connections_status_idx` ON `whatsapp_connections` (`status`);--> statement-breakpoint
CREATE INDEX `whatsapp_logs_agency_idx` ON `whatsapp_logs` (`agency_id`);--> statement-breakpoint
CREATE INDEX `whatsapp_logs_template_idx` ON `whatsapp_logs` (`template_id`);--> statement-breakpoint
CREATE INDEX `whatsapp_logs_status_idx` ON `whatsapp_logs` (`status`);--> statement-breakpoint
CREATE INDEX `whatsapp_templates_agency_idx` ON `whatsapp_templates` (`agency_id`);--> statement-breakpoint
CREATE INDEX `whatsapp_templates_active_idx` ON `whatsapp_templates` (`is_active`);