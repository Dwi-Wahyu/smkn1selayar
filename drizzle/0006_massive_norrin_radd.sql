CREATE TABLE `study_group_summaries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`study_program_id` int NOT NULL,
	`tingkat` varchar(10) NOT NULL,
	`jumlah_rombel` int NOT NULL DEFAULT 0,
	`jumlah_murid` int NOT NULL DEFAULT 0,
	`tahun_ajaran` varchar(20),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `study_group_summaries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
DROP TABLE `students`;--> statement-breakpoint
ALTER TABLE `study_group_summaries` ADD CONSTRAINT `study_group_summaries_study_program_id_study_programs_id_fk` FOREIGN KEY (`study_program_id`) REFERENCES `study_programs`(`id`) ON DELETE cascade ON UPDATE no action;