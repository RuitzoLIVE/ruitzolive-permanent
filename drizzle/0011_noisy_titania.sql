CREATE TABLE `spotify_oauth_tokens` (
	`id` int NOT NULL,
	`encryptedRefreshToken` text NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `spotify_oauth_tokens_id` PRIMARY KEY(`id`)
);
