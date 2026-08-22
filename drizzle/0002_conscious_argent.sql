CREATE TABLE `blogger_posts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bloggerId` varchar(191) NOT NULL,
	`canonicalUrl` varchar(191) NOT NULL,
	`title` varchar(500) NOT NULL,
	`slug` varchar(191) NOT NULL,
	`contentHtml` text NOT NULL,
	`excerpt` text,
	`publishedAt` timestamp NOT NULL,
	`sourceUpdatedAt` timestamp NOT NULL,
	`importedAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`labelsJson` text,
	CONSTRAINT `blogger_posts_id` PRIMARY KEY(`id`),
	CONSTRAINT `blogger_posts_bloggerId_unique` UNIQUE(`bloggerId`),
	CONSTRAINT `blogger_posts_canonicalUrl_unique` UNIQUE(`canonicalUrl`)
);
--> statement-breakpoint
CREATE TABLE `blogger_sync_state` (
	`id` int AUTO_INCREMENT NOT NULL,
	`source` varchar(64) NOT NULL,
	`feedUrl` varchar(500) NOT NULL,
	`lastSuccessfulSyncAt` timestamp,
	`lastSeenPublishedAt` timestamp,
	`lastError` text,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `blogger_sync_state_id` PRIMARY KEY(`id`),
	CONSTRAINT `blogger_sync_state_source_unique` UNIQUE(`source`)
);
