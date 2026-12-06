ALTER TABLE `community_comments` ADD `gifProvider` varchar(16);--> statement-breakpoint
ALTER TABLE `community_comments` ADD `gifId` varchar(191);--> statement-breakpoint
ALTER TABLE `community_comments` ADD `gifTitle` varchar(255);--> statement-breakpoint
ALTER TABLE `community_comments` ADD `gifPreviewUrl` varchar(1000);--> statement-breakpoint
ALTER TABLE `community_comments` ADD `gifMediaUrl` varchar(1000);--> statement-breakpoint
ALTER TABLE `community_comments` ADD `gifAttributionUrl` varchar(500);