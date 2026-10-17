ALTER TABLE `school_profile` MODIFY COLUMN `nama_sekolah` varchar(255) NOT NULL DEFAULT 'SMK Negeri 1 Selayar';--> statement-breakpoint
ALTER TABLE `school_contacts` ADD `latitude` varchar(50);--> statement-breakpoint
ALTER TABLE `school_contacts` ADD `longitude` varchar(50);