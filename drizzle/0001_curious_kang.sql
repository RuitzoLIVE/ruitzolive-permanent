CREATE TABLE `account_identities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`provider` varchar(32) NOT NULL,
	`providerAccountId` varchar(191) NOT NULL,
	`providerUsername` varchar(191),
	`providerEmail` varchar(320),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `account_identities_id` PRIMARY KEY(`id`),
	CONSTRAINT `account_identities_provider_account_unique` UNIQUE(`provider`,`providerAccountId`),
	CONSTRAINT `account_identities_user_provider_unique` UNIQUE(`userOpenId`,`provider`)
);
