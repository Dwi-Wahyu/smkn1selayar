CREATE TABLE `students` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nama` varchar(255) NOT NULL,
	`nisn` varchar(50),
	`study_program_id` int NOT NULL,
	`kelas` varchar(50) NOT NULL,
	`jenis_kelamin` varchar(1) NOT NULL,
	`tahun_ajaran` varchar(20),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `students_id` PRIMARY KEY(`id`),
	CONSTRAINT `students_nisn_unique` UNIQUE(`nisn`)
);
--> statement-breakpoint
CREATE TABLE `teachers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nama` varchar(255) NOT NULL,
	`nip` varchar(50),
	`study_program_id` int,
	`pangkat` varchar(150),
	`golongan` varchar(50),
	`jabatan` varchar(150),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `teachers_id` PRIMARY KEY(`id`),
	CONSTRAINT `teachers_nip_unique` UNIQUE(`nip`)
);
--> statement-breakpoint
ALTER TABLE `school_profile` MODIFY COLUMN `nama_sekolah` varchar(255) NOT NULL DEFAULT 'SMKN 1 Selayar';--> statement-breakpoint
ALTER TABLE `students` ADD CONSTRAINT `students_study_program_id_study_programs_id_fk` FOREIGN KEY (`study_program_id`) REFERENCES `study_programs`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `teachers` ADD CONSTRAINT `teachers_study_program_id_study_programs_id_fk` FOREIGN KEY (`study_program_id`) REFERENCES `study_programs`(`id`) ON DELETE set null ON UPDATE no action;