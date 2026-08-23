ALTER TABLE `account_identities` ADD `providerAvatarUrl` varchar(500);--> statement-breakpoint
ALTER TABLE `users` ADD `displayName` varchar(100);--> statement-breakpoint
ALTER TABLE `users` ADD `nickname` varchar(60);--> statement-breakpoint
ALTER TABLE `users` ADD `avatarUrl` varchar(500);--> statement-breakpoint
ALTER TABLE `users` ADD `avatarKey` varchar(500);--> statement-breakpoint
ALTER TABLE `users` ADD `bannerUrl` varchar(500);--> statement-breakpoint
ALTER TABLE `users` ADD `bannerKey` varchar(500);