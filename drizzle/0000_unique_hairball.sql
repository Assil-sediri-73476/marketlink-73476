CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text NOT NULL,
	`price_cents` integer NOT NULL,
	`currency` text NOT NULL,
	`stock` integer NOT NULL,
	`category` text NOT NULL,
	`updated_at` text NOT NULL
);
