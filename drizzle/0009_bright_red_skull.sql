CREATE TABLE `site_automation_jobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jobKey` varchar(64) NOT NULL,
	`scheduleCronTaskUid` varchar(65) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `site_automation_jobs_id` PRIMARY KEY(`id`),
	CONSTRAINT `site_automation_jobs_jobKey_unique` UNIQUE(`jobKey`),
	CONSTRAINT `site_automation_jobs_scheduleCronTaskUid_unique` UNIQUE(`scheduleCronTaskUid`)
);
--> statement-breakpoint
CREATE TABLE `site_notification_deliveries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`deliveryKey` varchar(191) NOT NULL,
	`category` enum('news','fix') NOT NULL,
	`updateKey` varchar(120) NOT NULL,
	`status` enum('pending','delivered') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`deliveredAt` timestamp,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `site_notification_deliveries_id` PRIMARY KEY(`id`),
	CONSTRAINT `site_notification_deliveries_deliveryKey_unique` UNIQUE(`deliveryKey`)
);
