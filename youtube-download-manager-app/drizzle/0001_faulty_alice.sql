ALTER TABLE `videos` ADD `watched_seconds` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `videos` ADD `last_watched_at` integer;