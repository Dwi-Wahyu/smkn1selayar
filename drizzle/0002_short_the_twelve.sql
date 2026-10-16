CREATE TABLE `gallery_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`judul` varchar(255) NOT NULL,
	`deskripsi` text,
	`gambar_url` varchar(500) NOT NULL,
	`kategori` varchar(100) NOT NULL DEFAULT 'Kegiatan',
	`tanggal_kegiatan` timestamp,
	`urutan` int NOT NULL DEFAULT 1,
	`is_featured` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `gallery_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `news_articles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`judul` varchar(255) NOT NULL,
	`slug` varchar(280) NOT NULL,
	`ringkasan` text,
	`konten` mediumtext NOT NULL,
	`thumbnail` varchar(500),
	`category_id` int,
	`author_id` varchar(36),
	`status` varchar(20) NOT NULL DEFAULT 'draft',
	`is_featured` boolean NOT NULL DEFAULT false,
	`views_count` int NOT NULL DEFAULT 0,
	`published_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `news_articles_id` PRIMARY KEY(`id`),
	CONSTRAINT `news_articles_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `news_categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nama` varchar(100) NOT NULL,
	`slug` varchar(120) NOT NULL,
	`deskripsi` varchar(255),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `news_categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `news_categories_nama_unique` UNIQUE(`nama`),
	CONSTRAINT `news_categories_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `partners` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nama` varchar(255) NOT NULL,
	`bidang_kerjasama` varchar(255) NOT NULL,
	`deskripsi` text,
	`logo` varchar(500),
	`website_url` varchar(500),
	`urutan` int NOT NULL DEFAULT 1,
	`status_aktif` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `partners_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `school_contacts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`alamat` text NOT NULL,
	`kelurahan_desa` varchar(100),
	`kecamatan` varchar(100),
	`kabupaten_kota` varchar(100) NOT NULL DEFAULT 'Kabupaten Kepulauan Selayar',
	`provinsi` varchar(100) NOT NULL DEFAULT 'Sulawesi Selatan',
	`kode_pos` varchar(20),
	`telepon` varchar(50),
	`whatsapp` varchar(50),
	`email` varchar(150) NOT NULL,
	`jam_operasional` varchar(255),
	`maps_embed_url` text,
	`google_maps_url` varchar(500),
	`facebook_url` varchar(255),
	`instagram_url` varchar(255),
	`youtube_url` varchar(255),
	`tiktok_url` varchar(255),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `school_contacts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `school_profile` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nama_sekolah` varchar(255) NOT NULL DEFAULT 'SMK Negeri 5 Selayar',
	`npsn` varchar(50) NOT NULL DEFAULT '40314488',
	`status_sekolah` varchar(50) NOT NULL DEFAULT 'Negeri',
	`akreditasi` varchar(10) NOT NULL DEFAULT 'B',
	`nomor_sk_akreditasi` varchar(100),
	`tahun_berdiri` varchar(10),
	`sejarah` mediumtext NOT NULL,
	`visi` text NOT NULL,
	`misi` mediumtext NOT NULL,
	`tujuan` mediumtext,
	`nama_kepala_sekolah` varchar(255) NOT NULL,
	`nip_kepala_sekolah` varchar(100),
	`foto_kepala_sekolah` varchar(500),
	`sambutan_kepala_sekolah` mediumtext,
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `school_profile_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `study_programs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nama` varchar(255) NOT NULL,
	`kode` varchar(50) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`deskripsi_singkat` text,
	`deskripsi_lengkap` mediumtext NOT NULL,
	`prospek_karir` mediumtext,
	`gambar_sampul` varchar(500),
	`icon` varchar(100),
	`urutan` int NOT NULL DEFAULT 1,
	`status_aktif` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `study_programs_id` PRIMARY KEY(`id`),
	CONSTRAINT `study_programs_kode_unique` UNIQUE(`kode`),
	CONSTRAINT `study_programs_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `news_articles` ADD CONSTRAINT `news_articles_category_id_news_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `news_categories`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `news_articles` ADD CONSTRAINT `news_articles_author_id_user_id_fk` FOREIGN KEY (`author_id`) REFERENCES `user`(`id`) ON DELETE set null ON UPDATE no action;