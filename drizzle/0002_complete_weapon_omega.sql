CREATE TABLE `invitations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`communityId` int NOT NULL,
	`invitedEmail` varchar(320) NOT NULL,
	`invitedBy` int NOT NULL,
	`status` enum('pending','accepted','rejected') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp,
	CONSTRAINT `invitations_id` PRIMARY KEY(`id`)
);
