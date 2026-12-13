import {
	mysqlTable,
	serial,
	int,
	varchar,
	text,
	mediumtext,
	boolean,
	timestamp
} from 'drizzle-orm/mysql-core';
import { relations } from 'drizzle-orm';
import { user } from './auth.schema.js';

// Existing Task Table
export const task = mysqlTable('task', {
	id: serial('id').primaryKey(),
	title: text('title').notNull(),
	priority: int('priority').notNull().default(1)
});

// ==========================================
// 1. MODUL PROFIL SEKOLAH (SINGLETON)
// ==========================================
export const schoolProfile = mysqlTable('school_profile', {
	id: int('id').autoincrement().primaryKey(),
	namaSekolah: varchar('nama_sekolah', { length: 255 }).notNull().default('SMKN 1 Selayar'),
	npsn: varchar('npsn', { length: 50 }).notNull().default('40314488'),
	statusSekolah: varchar('status_sekolah', { length: 50 }).notNull().default('Negeri'),
	akreditasi: varchar('akreditasi', { length: 500 }),
	nomorSkAkreditasi: varchar('nomor_sk_akreditasi', { length: 100 }),
	tahunBerdiri: varchar('tahun_berdiri', { length: 10 }),

	// Konten Profil Mendalam
	sejarah: mediumtext('sejarah').notNull(),
	visi: text('visi').notNull(),
	misi: mediumtext('misi').notNull(),
	tujuan: mediumtext('tujuan'),

	// Sambutan & Identitas Kepala Sekolah
	namaKepalaSekolah: varchar('nama_kepala_sekolah', { length: 255 }).notNull(),
	nipKepalaSekolah: varchar('nip_kepala_sekolah', { length: 100 }),
	fotoKepalaSekolah: varchar('foto_kepala_sekolah', { length: 500 }),
	sambutanKepalaSekolah: mediumtext('sambutan_kepala_sekolah'),

	updatedAt: timestamp('updated_at')
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date())
});

// ==========================================
// 2. MODUL BERITA & PENGUMUMAN
// ==========================================
export const newsCategories = mysqlTable('news_categories', {
	id: int('id').autoincrement().primaryKey(),
	nama: varchar('nama', { length: 100 }).notNull().unique(),
	slug: varchar('slug', { length: 120 }).notNull().unique(),
	deskripsi: varchar('deskripsi', { length: 255 }),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at')
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date())
});

export const newsArticles = mysqlTable('news_articles', {
	id: int('id').autoincrement().primaryKey(),
	judul: varchar('judul', { length: 255 }).notNull(),
	slug: varchar('slug', { length: 280 }).notNull().unique(),
	ringkasan: text('ringkasan'),
	konten: mediumtext('konten').notNull(),
	thumbnail: varchar('thumbnail', { length: 500 }),
	categoryId: int('category_id').references(() => newsCategories.id, { onDelete: 'set null' }),
	authorId: varchar('author_id', { length: 36 }).references(() => user.id, { onDelete: 'set null' }),

	status: varchar('status', { length: 20 }).notNull().default('draft'), // 'draft' | 'published' | 'archived'
	isFeatured: boolean('is_featured').notNull().default(false),
	viewsCount: int('views_count').notNull().default(0),

	publishedAt: timestamp('published_at'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at')
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date())
});

// ==========================================
// 3. MODUL PROGRAM KEAHLIAN (JURUSAN)
// ==========================================
export const studyPrograms = mysqlTable('study_programs', {
	id: int('id').autoincrement().primaryKey(),
	nama: varchar('nama', { length: 255 }).notNull(),
	kode: varchar('kode', { length: 50 }).notNull().unique(), // contoh: NKPI, TKJ, APAPL
	slug: varchar('slug', { length: 255 }).notNull().unique(),
	deskripsiSingkat: text('deskripsi_singkat'),
	deskripsiLengkap: mediumtext('deskripsi_lengkap').notNull(),
	prospekKarir: mediumtext('prospek_karir'),
	gambarSampul: varchar('gambar_sampul', { length: 500 }),
	icon: varchar('icon', { length: 100 }), // icon name atau path

	urutan: int('urutan').notNull().default(1),
	statusAktif: boolean('status_aktif').notNull().default(true),

	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at')
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date())
});

// ==========================================
// 4. MODUL KERJA SAMA / MITRA DU/DI
// ==========================================
export const partners = mysqlTable('partners', {
	id: int('id').autoincrement().primaryKey(),
	nama: varchar('nama', { length: 255 }).notNull(),
	bidangKerjasama: varchar('bidang_kerjasama', { length: 255 }).notNull(), // Maritim, Industri IT, Perkapalan, Perikanan
	deskripsi: text('deskripsi'),
	logo: varchar('logo', { length: 500 }),
	websiteUrl: varchar('website_url', { length: 500 }),

	urutan: int('urutan').notNull().default(1),
	statusAktif: boolean('status_aktif').notNull().default(true),

	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at')
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date())
});

// ==========================================
// 5. MODUL KONTAK & INFORMASI SEKOLAH (SINGLETON)
// ==========================================
export const schoolContacts = mysqlTable('school_contacts', {
	id: int('id').autoincrement().primaryKey(),
	alamat: text('alamat').notNull(),
	kelurahanDesa: varchar('kelurahan_desa', { length: 100 }),
	kecamatan: varchar('kecamatan', { length: 100 }),
	kabupatenKota: varchar('kabupaten_kota', { length: 100 }).notNull().default('Kabupaten Kepulauan Selayar'),
	provinsi: varchar('provinsi', { length: 100 }).notNull().default('Sulawesi Selatan'),
	kodePos: varchar('kode_pos', { length: 20 }),

	telepon: varchar('telepon', { length: 50 }),
	whatsapp: varchar('whatsapp', { length: 50 }),
	email: varchar('email', { length: 150 }).notNull(),
	jamOperasional: varchar('jam_operasional', { length: 255 }),

	latitude: varchar('latitude', { length: 50 }),
	longitude: varchar('longitude', { length: 50 }),
	mapsEmbedUrl: text('maps_embed_url'),
	googleMapsUrl: varchar('google_maps_url', { length: 500 }),

	facebookUrl: varchar('facebook_url', { length: 255 }),
	instagramUrl: varchar('instagram_url', { length: 255 }),
	youtubeUrl: varchar('youtube_url', { length: 255 }),
	tiktokUrl: varchar('tiktok_url', { length: 255 }),

	updatedAt: timestamp('updated_at')
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date())
});

// ==========================================
// 6. MODUL GALERI KEGIATAN & DOKUMENTASI
// ==========================================
export const galleryItems = mysqlTable('gallery_items', {
	id: int('id').autoincrement().primaryKey(),
	judul: varchar('judul', { length: 255 }).notNull(),
	deskripsi: text('deskripsi'),
	gambarUrl: varchar('gambar_url', { length: 500 }).notNull(),
	kategori: varchar('kategori', { length: 100 }).notNull().default('Kegiatan'), // 'Akademik', 'Praktik/PKL', 'Ekstrakurikuler', 'Prestasi', 'Fasilitas'
	tanggalKegiatan: timestamp('tanggal_kegiatan'),

	urutan: int('urutan').notNull().default(1),
	isFeatured: boolean('is_featured').notNull().default(false),

	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at')
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date())
});

// ==========================================
// 7. MODUL ROMBONGAN BELAJAR (GURU & MURID)
// ==========================================
export const teachers = mysqlTable('teachers', {
	id: int('id').autoincrement().primaryKey(),
	nama: varchar('nama', { length: 255 }).notNull(),
	nip: varchar('nip', { length: 50 }).unique(),
	studyProgramId: int('study_program_id').references(() => studyPrograms.id, {
		onDelete: 'set null'
	}),
	pangkat: varchar('pangkat', { length: 150 }),
	golongan: varchar('golongan', { length: 50 }),
	jabatan: varchar('jabatan', { length: 150 }),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at')
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date())
});

export const studyGroupSummaries = mysqlTable('study_group_summaries', {
	id: int('id').autoincrement().primaryKey(),
	studyProgramId: int('study_program_id')
		.notNull()
		.references(() => studyPrograms.id, { onDelete: 'cascade' }),
	tingkat: varchar('tingkat', { length: 10 }).notNull(),
	jumlahRombel: int('jumlah_rombel').notNull().default(0),
	jumlahMurid: int('jumlah_murid').notNull().default(0),
	tahunAjaran: varchar('tahun_ajaran', { length: 20 }),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at')
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date())
});

// ==========================================
// DEFINISI RELASI DRIZZLE
// ==========================================
export const newsArticlesRelations = relations(newsArticles, ({ one }) => ({
	category: one(newsCategories, {
		fields: [newsArticles.categoryId],
		references: [newsCategories.id]
	}),
	author: one(user, {
		fields: [newsArticles.authorId],
		references: [user.id]
	})
}));

export const newsCategoriesRelations = relations(newsCategories, ({ many }) => ({
	articles: many(newsArticles)
}));

export const studyProgramsRelations = relations(studyPrograms, ({ many }) => ({
	teachers: many(teachers),
	studyGroupSummaries: many(studyGroupSummaries)
}));

export const teachersRelations = relations(teachers, ({ one }) => ({
	studyProgram: one(studyPrograms, {
		fields: [teachers.studyProgramId],
		references: [studyPrograms.id]
	})
}));

export const studyGroupSummariesRelations = relations(studyGroupSummaries, ({ one }) => ({
	studyProgram: one(studyPrograms, {
		fields: [studyGroupSummaries.studyProgramId],
		references: [studyPrograms.id]
	})
}));

// Export tabel otentikasi Better Auth
export * from './auth.schema.js';
