CREATE TABLE `community_comment_reactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`commentId` int NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`reaction` varchar(16) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `community_comment_reactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `community_comment_reactions_comment_user_reaction_unique` UNIQUE(`commentId`,`userOpenId`,`reaction`)
);
--> statement-breakpoint
CREATE TABLE `community_comment_votes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`commentId` int NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`value` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `community_comment_votes_id` PRIMARY KEY(`id`),
	CONSTRAINT `community_comment_votes_comment_user_unique` UNIQUE(`commentId`,`userOpenId`)
);
--> statement-breakpoint
CREATE TABLE `community_notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`recipientOpenId` varchar(64) NOT NULL,
	`actorOpenId` varchar(64) NOT NULL,
	`commentId` int NOT NULL,
	`type` enum('reply','mention') NOT NULL,
	`bodyPreview` varchar(180) NOT NULL,
	`readAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `community_notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `community_reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`commentId` int NOT NULL,
	`reporterOpenId` varchar(64) NOT NULL,
	`reason` enum('spam','harassment','hate','sexual','copyright','other') NOT NULL,
	`details` varchar(1000),
	`status` enum('pending','reviewed','resolved','dismissed') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `community_reports_id` PRIMARY KEY(`id`)
);
