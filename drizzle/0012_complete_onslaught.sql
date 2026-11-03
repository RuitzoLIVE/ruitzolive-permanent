CREATE TABLE `spotify_public_playlist_cache` (
	`id` int AUTO_INCREMENT NOT NULL,
	`profileId` varchar(64) NOT NULL,
	`offset` int NOT NULL,
	`pageLimit` int NOT NULL,
	`total` int NOT NULL,
	`playlistsJson` text NOT NULL,
	`fetchedAt` timestamp NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `spotify_public_playlist_cache_id` PRIMARY KEY(`id`),
	CONSTRAINT `spotify_public_playlist_cache_profile_offset_unique` UNIQUE(`profileId`,`offset`,`pageLimit`)
);
