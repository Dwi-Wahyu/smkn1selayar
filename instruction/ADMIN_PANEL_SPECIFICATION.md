# SPESIFIKASI ARSITEKTUR & PANDUAN PENGEMBANGAN PANEL ADMIN
## SISTEM INFORMASI SMKN 5 SELAYAR

> **Status Dokumen**: Disetujui & Siap Diimplementasikan  
> **Fokus Pengembangan**: Panel Administratif (Backend & Admin UI)  
> **Target Pengujian**: Standar Kualitas Perangkat Lunak ISO/IEC 25010  
> **Konteks Institusi**: SMK Negeri 5 Selayar (Kabupaten Kepulauan Selayar, Sulawesi Selatan)

---

## DAFTAR ISI

1. [Konteks Proyek & Latar Belakang](#1-konteks-proyek--latar-belakang)
2. [Evaluasi Pilihan Package & Library Eksisting](#2-evaluasi-pilihan-package--library-eksisting)
3. [Daftar 6 Modul Utama & Arsitektur Admin](#3-daftar-6-modul-utama--arsitektur-admin)
4. [Rancangan Skema Database (Drizzle ORM & MySQL)](#4-rancangan-skema-database-drizzle-orm--mysql)
5. [Strategi Penyimpanan File & Media Upload](#5-strategi-penyimpanan-file--media-upload)
6. [Spesifikasi Rinci Tiap Modul Admin](#6-spesifikasi-rinci-tiap-modul-admin)
   - [Modul 0: Dashboard Overview](#modul-0-dashboard-overview-admin)
   - [Modul 1: Kelola Profil Sekolah (CMS 1 - Singleton)](#modul-1-kelola-profil-sekolah-cms-1---singleton)
   - [Modul 2: Kelola Berita & Pengumuman (Modul Berita - Relasional)](#modul-2-kelola-berita--pengumuman-modul-berita---relasional)
   - [Modul 3: Kelola Program Keahlian (CMS 2 - CRUD Jurusan)](#modul-3-kelola-program-keahlian-cms-2---crud-jurusan)
   - [Modul 4: Kelola Kerja Sama / Mitra DU/DI (CMS 3 - CRUD Kemitraan)](#modul-4-kelola-kerja-sama--mitra-dudi-cms-3---crud-kemitraan)
   - [Modul 5: Kelola Kontak & Informasi Sekolah (CMS 4 - Singleton)](#modul-5-kelola-kontak--informasi-sekolah-cms-4---singleton)
   - [Modul 6: Kelola Galeri Kegiatan (CMS 5 - CRUD Dokumentasi)](#modul-6-kelola-galeri-kegiatan-cms-5---crud-dokumentasi)
7. [Desain Interaksi UI/UX & Komponen Pendukung](#7-desain-interaksi-uiux--komponen-pendukung)
8. [Data Awal & Seeding Realistis SMKN 5 Selayar](#8-data-awal--seeding-realistis-smkn-5-selayar)
9. [Checklist Pemenuhan Standar ISO/IEC 25010](#9-checklist-pemenuhan-standar-isoiec-25010)
10. [Roadmap Eksekusi Bertahap (Step-by-Step Plan)](#10-roadmap-eksekusi-bertahap-step-by-step-plan)

---

## 1. Konteks Proyek & Latar Belakang

Sistem Informasi SMKN 5 Selayar dirancang sebagai media publikasi profil institusi, penyampaian warta kegiatan sekolah, promosi kompetensi keahlian kejuruan, keterbukaan kemitraan Dunia Usaha dan Dunia Industri (DU/DI), serta pusat informasi interaktif bagi siswa, orang tua, alumni, dan masyarakat luas.

Merujuk pada dokumen bisnis dan proposal penelitian:
1. **Flow Diagram Admin (`docs/business/admin.png`)**: Menetapkan alur masuk login, Dashboard, percabangan menu pengelolaan data sekolah, konfirmasi penyimpanan perubahan, dan terminasi sesi logout.
2. **Kualitas ISO/IEC 25010 (`docs/business/proposals.pdf`)**: Sistem akan diuji terhadap 8 karakteristik mutu:
   - *Functional Suitability* (tingkat kelengkapan fitur $X = I/P \approx 1$)
   - *Usability* (kemudahan penggunaan skala Likert)
   - *Performance Efficiency* (kecepatan respon dan metrik GTMetrix)
   - *Compatibility* (responsif lintas browser dan ukuran layar)
   - *Reliability* (kestabilan akses dan penanganan beban)
   - *Security* (keamanan otentikasi sesi, pencegahan injeksi, otorisasi)
   - *Maintainability* (struktur kode modular, keterbacaan, kemudahan perawatan)
   - *Portability* (kemudahan deployment lintas lingkungan)

Fokus utama tahap ini adalah menyelesaikan **seluruh fungsionalitas panel admin**, memastikan administrator sekolah memiliki kendali penuh atas seluruh modul dinamis sebelum antarmuka publik (landing page sekolah) dihubungkan.

---

## 2. Evaluasi Pilihan Package & Library Eksisting

Kode sumber saat ini telah mengintegrasikan serangkaian pustaka modern. Berdasarkan audit codebase, seluruh modul dapat dibangun secara optimal **tanpa menambah beban dependensi berlebih** (*dependency bloat*):

| Package / Library | Versi | Peran dalam Panel Admin | Evaluasi & Panduan Pemanfaatan |
|---|---|---|---|
| **Svelte 5** | `^5.57.1` | UI Framework Reaktif | Wajib menggunakan paradigma **Runes** (`$state`, `$derived`, `$props`, `$effect`). Menghindari stores lama untuk reaktivitas lokal yang lebih cepat dan bersih. |
| **SvelteKit** | `^3.0.0` | Full-stack App Framework | Menggunakan **Form Actions** (`+page.server.ts`), Progressive Enhancement (`use:enhance`), dan route guards di `hooks.server.ts` & `+layout.server.ts`. |
| **Bun** | Runtime | Package Manager & Script Runner | Eksekusi seed script, migrasi Drizzle, dan tes unit secara cepat. |
| **MySQL 2** | `^3.22.4` | Database Driver | Driver koneksi pooled ke MySQL/MariaDB. |
| **Drizzle ORM & Kit** | `^0.45.2` | Relational ORM & Migration | Skema tabel deklaratif berkas TypeScript (`schema.ts`), tipe data aman (*type-safe*), migrasi instan via `bun run db:push` / `db:migrate`. |
| **Better Auth** | `^1.6.24` | Authentication Engine | Sesi berbasis cookie HTTP-only aman, plugin `username`, skema tabel di `auth.schema.ts`. Mengamankan seluruh rute `/admin/*`. |
| **Tailwind CSS v4** | `^4.3.0` | Styling Engine | Styling utilitas modern via `@tailwindcss/vite`, plugin typography `@tailwindcss/typography` untuk merender konten Tiptap. |
| **Tabler Icons Svelte** | `^3.49.0` | Iconography | Menyediakan ikon antarmuka yang seragam dan ringan untuk sidebar, tombol aksi, status, dan alert. |
| **Tiptap Rich-Text** | `^3.31.4` | Rich-Text Editor | Digunakan untuk field konten panjang: Sejarah Sekolah, Visi-Misi, Konten Berita, dan Deskripsi Program Keahlian via wrapper `src/lib/components/ui/Tiptap.svelte`. |
| **Yup** | `^1.7.1` | Validasi Formulir | Validasi skema input form secara konsisten di client-side (real-time error) dan server-side form actions sebelum write ke database. |
| **Vitest & Playwright** | `^4.1.8` | Pengujian Otomatis | Menjamin functional suitability dan unit test logika bisnis. |

---

## 3. Daftar 6 Modul Utama & Arsitektur Admin

Panel admin mencakup **6 modul konten independen** ditambah **1 modul pusat kendali (Dashboard Overview)**:

```mermaid
flowchart TD
    AdminAuth[Autentikasi Admin<br/>/login] --> AdminLayout[Layout Admin & Sidebar<br/>/admin/*]
    
    AdminLayout --> Modul0[Modul 0: Dashboard Overview<br/>Statistik & Status Cepat]
    AdminLayout --> Modul1[Modul 1: Profil Sekolah<br/>Visi-Misi, Sejarah, Akreditasi, Kepsek]
    AdminLayout --> Modul2[Modul 2: Berita & Pengumuman<br/>Artikel Tiptap, Kategori, Status]
    AdminLayout --> Modul3[Modul 3: Program Keahlian<br/>Data Jurusan Kejuruan SMK]
    AdminLayout --> Modul4[Modul 4: Kerja Sama / Mitra<br/>Kemitraan Industri DU/DI]
    AdminLayout --> Modul5[Modul 5: Kontak & Info Sekolah<br/>Alamat, Telepon, Maps, Sosmed]
    AdminLayout --> Modul6[Modul 6: Galeri Kegiatan<br/>Foto Dokumentasi & Momen Sekolah]

    Modul1 -.-> StorageLocal[Layanan Unggah Media Lokal<br/>/api/upload -> static/uploads/]
    Modul2 -.-> StorageLocal
    Modul3 -.-> StorageLocal
    Modul4 -.-> StorageLocal
    Modul6 -.-> StorageLocal
```

### Karakteristik Tipe Modul:
1. **Singleton CMS (Satu Baris Pengaturan Terpadu)**:
   - **Profil Sekolah**: Satu institusi hanya memiliki satu profil resmi yang di-*update* berkala.
   - **Kontak & Informasi Sekolah**: Satu kesatuan info alamat, jam operasional, dan kanal komunikasi resmi.
2. **Relasional / CRUD Dinamis (Banyak Baris Data)**:
   - **Berita & Pengumuman**: Banyak artikel dengan relasi ke tabel kategori dan author (admin).
   - **Program Keahlian**: Daftar jurusan kejuruan SMK dengan kode, status aktif, dan kurikulum ringkas.
   - **Kerja Sama / Mitra DU/DI**: Daftar rekanan industri dengan logo, deskripsi sinergi, dan tautan.
   - **Galeri Kegiatan**: Koleksi foto momen sekolah dengan kategori kegiatan dan tanggal arsip.

---

## 4. Rancangan Skema Database (Drizzle ORM & MySQL)

### 4.1 Konvensi Kunci & Tipe Data
- **Better Auth Tables**: Tetap mempertahankan `varchar(36)` UUID sesuai konvensi bawaan Better Auth (`user`, `session`, `account`, `verification`).
- **CMS Content Tables**: Menggunakan Auto-Increment `serial('id')` / `int('id').autoincrement()` untuk performa pengindeksan, kemudahan relasi, dan keterbacaan data.
- **Slug**: `varchar(255).notNull().unique()` pada tabel publik (`news_articles`, `study_programs`).
- **Timestamps**: `createdAt` dan `updatedAt` pada setiap tabel untuk audit trail.

### 4.2 Skema Lengkap (`src/lib/server/db/schema.ts`)

```typescript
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

// ==========================================
// 1. MODUL PROFIL SEKOLAH (SINGLETON)
// ==========================================
export const schoolProfile = mysqlTable('school_profile', {
	id: serial('id').primaryKey(),
	namaSekolah: varchar('nama_sekolah', { length: 255 }).notNull().default('SMK Negeri 5 Selayar'),
	npsn: varchar('npsn', { length: 50 }).notNull().default('40314488'),
	statusSekolah: varchar('status_sekolah', { length: 50 }).notNull().default('Negeri'),
	akreditasi: varchar('akreditasi', { length: 10 }).notNull().default('B'),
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

	updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow()
});

// ==========================================
// 2. MODUL BERITA & PENGUMUMAN
// ==========================================
export const newsCategories = mysqlTable('news_categories', {
	id: serial('id').primaryKey(),
	nama: varchar('nama', { length: 100 }).notNull().unique(),
	slug: varchar('slug', { length: 120 }).notNull().unique(),
	deskripsi: varchar('deskripsi', { length: 255 }),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow()
});

export const newsArticles = mysqlTable('news_articles', {
	id: serial('id').primaryKey(),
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
	updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow()
});

// ==========================================
// 3. MODUL PROGRAM KEAHLIAN (JURUSAN)
// ==========================================
export const studyPrograms = mysqlTable('study_programs', {
	id: serial('id').primaryKey(),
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
	updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow()
});

// ==========================================
// 4. MODUL KERJA SAMA / MITRA DU/DI
// ==========================================
export const partners = mysqlTable('partners', {
	id: serial('id').primaryKey(),
	nama: varchar('nama', { length: 255 }).notNull(),
	bidangKerjasama: varchar('bidang_kerjasama', { length: 255 }).notNull(), // Maritim, Industri IT, Perkapalan, Perikanan
	deskripsi: text('deskripsi'),
	logo: varchar('logo', { length: 500 }),
	websiteUrl: varchar('website_url', { length: 500 }),
	
	urutan: int('urutan').notNull().default(1),
	statusAktif: boolean('status_aktif').notNull().default(true),
	
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow()
});

// ==========================================
// 5. MODUL KONTAK & INFORMASI SEKOLAH (SINGLETON)
// ==========================================
export const schoolContacts = mysqlTable('school_contacts', {
	id: serial('id').primaryKey(),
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
	
	mapsEmbedUrl: text('maps_embed_url'),
	googleMapsUrl: varchar('google_maps_url', { length: 500 }),
	
	facebookUrl: varchar('facebook_url', { length: 255 }),
	instagramUrl: varchar('instagram_url', { length: 255 }),
	youtubeUrl: varchar('youtube_url', { length: 255 }),
	tiktokUrl: varchar('tiktok_url', { length: 255 }),
	
	updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow()
});

// ==========================================
// 6. MODUL GALERI KEGIATAN & DOKUMENTASI
// ==========================================
export const galleryItems = mysqlTable('gallery_items', {
	id: serial('id').primaryKey(),
	judul: varchar('judul', { length: 255 }).notNull(),
	deskripsi: text('deskripsi'),
	gambarUrl: varchar('gambar_url', { length: 500 }).notNull(),
	kategori: varchar('kategori', { length: 100 }).notNull().default('Kegiatan'), // 'Akademik', 'Praktik/PKL', 'Ekstrakurikuler', 'Prestasi', 'Fasilitas'
	tanggalKegiatan: timestamp('tanggal_kegiatan'),
	
	urutan: int('urutan').notNull().default(1),
	isFeatured: boolean('is_featured').notNull().default(false),
	
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow()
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

// Export tabel otentikasi Better Auth
export * from './auth.schema.js';
```

---

## 5. Strategi Penyimpanan File & Media Upload

Sesuai kesepakatan, file media disimpan di penyimpanan lokal server (`static/uploads/`) yang langsung disajikan oleh server SvelteKit tanpa memerlukan layanan cloud berbayar atau API eksternal.

### 5.1 Struktur Direktori Penyimpanan
```
static/
└── uploads/
    ├── profiles/    # Foto Kepala Sekolah & struktur
    ├── news/        # Thumbnail artikel & gambar konten Tiptap
    ├── programs/    # Sampul program keahlian / lab
    ├── partners/    # Logo mitra industri DU/DI
    └── gallery/     # Foto dokumentasi kegiatan sekolah
```

### 5.2 Endpoint Upload Terpusat (`src/routes/api/upload/+server.ts`)
1. **Otorisasi**: Memeriksa sesi admin aktif melalui `event.locals.user`. Menolak permintaan publik yang tidak terotentikasi (*HTTP 401 Unauthorized*).
2. **Validasi**:
   - Tipe berkas yang diizinkan: `image/jpeg`, `image/png`, `image/webp`.
   - Batas ukuran berkas maksimum: **5 Megabytes (MB)**.
   - Folder tujuan yang diizinkan: whitelist folder (`profiles`, `news`, `programs`, `partners`, `gallery`).
3. **Sanitasi Nama File**: Menggunakan timestamp + UUID ringkas + ekstensi yang divalidasi (contoh: `news_1740000000_a8f9.webp`) untuk mencegah *path traversal* atau tumpang tindih nama.
4. **Respon JSON**: Mengembalikan status sukses beserta URL relatif (`{ success: true, url: "/uploads/news/filename.webp" }`).

---

## 6. Spesifikasi Rinci Tiap Modul Admin

### Modul 0: Dashboard Overview (`/admin`)
- **Tujuan**: Memberikan ringkasan metrik sekolah dan shortcut aksi cepat bagi administrator.
- **Komponen Utama**:
  1. *Banner Sesi*: Sambutan admin yang sedang login, peran akun, status verifikasi sesi.
  2. *Kartu Metrik*:
     - Total Berita (Draft vs Published)
     - Total Program Keahlian Aktif
     - Total Mitra Industri Rekanan
     - Total Foto Galeri Kegiatan
     - Status Kelengkapan Profil & Kontak
  3. *Tabel Warta Terkini*: 5 artikel terbaru dengan badge status publikasi dan tombol cepat edit.
  4. *Quick Actions*: Tombol pintas `+ Tulis Berita Baru`, `+ Tambah Jurusan`, `+ Tambah Foto Galeri`.

---

### Modul 1: Kelola Profil Sekolah (CMS 1 - Singleton)
- **Rute**: `/admin/profil`
- **Tujuan**: Mengelola identitas resmi sekolah, akreditasi, visi-misi, sejarah, dan sambutan kepala sekolah.
- **Pola Antarmuka**: Form Terstruktur Single-Page dengan Tab/Section:
  1. **Tab 1: Identitas & Akreditasi**:
     - Nama Sekolah, NPSN, Status Sekolah (Negeri).
     - Akreditasi (Pilihan: A / B / C / Belum Terakreditasi), Nomor SK Akreditasi, Tahun Berdiri.
  2. **Tab 2: Visi, Misi & Tujuan**:
     - Visi Sekolah (Textarea / Tiptap ringkas).
     - Misi Sekolah (Editor Tiptap / format daftar terstruktur).
     - Tujuan Sekolah (Editor Tiptap).
  3. **Tab 3: Sejarah Sekolah**:
     - Narasi panjang perjalanan SMKN 5 Selayar menggunakan editor Tiptap (mendukung heading, gambar, list, blockquote).
  4. **Tab 4: Profil & Sambutan Kepala Sekolah**:
     - Nama Lengkap & Gelar Kepala Sekolah, NIP.
     - Upload Foto Resmi Kepala Sekolah (pratinjau interaktif).
     - Teks Sambutan Resmi Kepala Sekolah (Editor Tiptap).
- **Aksi Server (`+page.server.ts`)**:
  - `load`: Ambil satu-satunya baris data `schoolProfile`. Jika belum ada, isi dengan nilai default.
  - `action`: Validasi skema Yup -> Upsert baris data -> Kembalikan pesan sukses.

---

### Modul 2: Kelola Berita & Pengumuman (Modul Berita - Relasional)
- **Rute**:
  - `/admin/berita` (Daftar tabel berita & filter)
  - `/admin/berita/tambah` (Form tulis berita baru)
  - `/admin/berita/[id]/edit` (Form sunting berita)
  - `/admin/berita/kategori` (Pengelolaan master kategori)
- **Tujuan**: Menerbitkan pengumuman resmi, liputan kegiatan siswa, dan prestasi sekolah.
- **Fitur Spesifik**:
  - **Daftar Berita**: Tabel responsif dengan pencarian judul, filter berdasarkan kategori dan status, penanda *featured*, serta tombol aksi Edit/Hapus.
  - **Pembuat Slug Otomatis**: Slug dihasilkan otomatis dari judul berita secara reaktif di client-side, dengan opsi kustomisasi manual oleh admin.
  - **Editor Teks Kaya**: Memanfaatkan komponen `Tiptap.svelte` dengan toolbar lengkap (heading, bold, italic, bullet list, ordered list, blockquote, link, gambar).
  - **Upload Thumbnail**: File input dengan pratinjau langsung sebelum disimpan.
  - **Manajemen Status**: Dropdown pemilihan status (`Draft` untuk artikel yang belum siap, `Published` untuk publikasi langsung, `Archived` untuk arsip lama).
  - **Kategori Berita**: Modal CRUD cepat untuk menambah atau menghapus kategori master (`Pengumuman`, `Prestasi`, `Akademik`, `Kegiatan Sekolah`).

---

### Modul 3: Kelola Program Keahlian (CMS 2 - CRUD Jurusan)
- **Rute**:
  - `/admin/program-keahlian` (Tabel daftar jurusan)
  - `/admin/program-keahlian/tambah` (Form tambah jurusan)
  - `/admin/program-keahlian/[id]/edit` (Form edit jurusan)
- **Tujuan**: Memperkenalkan kompetensi keahlian kejuruan yang diselenggarakan oleh SMKN 5 Selayar kepada calon siswa dan industri.
- **Field & Data**:
  - Nama Program Keahlian (contoh: *Nautika Kapal Penangkap Ikan*)
  - Kode / Singkatan (contoh: *NKPI*)
  - Slug (contoh: *nautika-kapal-penangkap-ikan*)
  - Deskripsi Singkat (ringkasan 1-2 kalimat untuk kartu depan)
  - Deskripsi Lengkap & Kompetensi (Editor Tiptap: materi pembelajaran, keunggulan bengkel/lab)
  - Prospek Karir & Peluang Kerja (Editor Tiptap: karir perwira kapal, wirausaha perikanan, dsb.)
  - Unggah Gambar Sampul / Fasilitas Praktik
  - Urutan Tampilan & Status Aktif (toggle switch)

---

### Modul 4: Kelola Kerja Sama / Mitra DU/DI (CMS 3 - CRUD Kemitraan)
- **Rute**: `/admin/mitra`
- **Tujuan**: Mengelola informasi hubungan kemitraan dengan instansi pemerintah, BUMN, dan perusahaan swasta untuk program magang (PKL), guru tamu, dan rekrutmen lulusan.
- **Pola Antarmuka**: Single-Page List dengan Modal Dialog Cepat untuk Tambah & Edit:
  - Tombol `+ Tambah Mitra Baru` membuka modal form.
  - Tabel memuat: Logo Thumbnail, Nama Instansi/Perusahaan, Bidang Kerjasama, Tautan Website, Status Aktif, dan Aksi.
  - Aksi Hapus memicu Dialog Konfirmasi Keamanan sebelum data dihapus.

---

### Modul 5: Kelola Kontak & Informasi Sekolah (CMS 4 - Singleton)
- **Rute**: `/admin/kontak`
- **Tujuan**: Pusat pengaturan saluran komunikasi resmi institusi.
- **Pola Antarmuka**: Form Terstruktur Single-Page:
  1. **Alamat Fisik**: Alamat jalan, Kelurahan/Desa, Kecamatan, Kabupaten/Kota, Provinsi, Kode Pos.
  2. **Kontak Langsung**: Nomor Telepon Kantor, Nomor WhatsApp Resmi, Email Resmi Institusi, Jam Pelayanan/Operasional.
  3. **Peta Digital**: URL Embed Google Maps (iframe URL) dan Link Google Maps langsung.
  4. **Kanal Media Sosial**: URL Facebook Resmi, Instagram, YouTube Channel, dan TikTok.
- **Aksi Server**: Mengambil dan menyimpan satu record `schoolContacts` (Upsert logic).

---

### Modul 6: Kelola Galeri Kegiatan (CMS 5 - CRUD Dokumentasi)
- **Rute**: `/admin/galeri`
- **Tujuan**: Mengelola album foto kegiatan siswa, upacara, ujian kompetensi kejuruan, dan fasilitas sekolah.
- **Pola Antarmuka**: Visual Grid / Tabel Dokumentasi:
  - Filter tab berdasarkan kategori: *Semua*, *Akademik*, *Praktik/PKL*, *Ekstrakurikuler*, *Prestasi*, *Fasilitas*.
  - Modal Form Tambah/Edit Foto:
    - Judul Dokumentasi
    - Unggah Berkas Gambar (dengan pratinjau thumbnail)
    - Pilihan Kategori Kegiatan
    - Tanggal Pelaksanaan Kegiatan
    - Deskripsi Singkat Kegiatan
    - Penanda *Featured* (tampil di banner depan)

---

## 7. Desain Interaksi UI/UX & Komponen Pendukung

### 7.1 Pembaharuan Navigasi Sidebar (`AdminSidebar.svelte`)
Navigasi admin diperbarui untuk memuat seluruh 6 modul secara rapi dan ergonomis:

```typescript
const navItems = [
	{ label: 'Dashboard', href: '/admin', icon: IconLayoutDashboard, exact: true },
	{ label: 'Profil Sekolah', href: '/admin/profil', icon: IconSchool, exact: false },
	{ label: 'Berita & Pengumuman', href: '/admin/berita', icon: IconNews, exact: false },
	{ label: 'Program Keahlian', href: '/admin/program-keahlian', icon: IconCertificate, exact: false },
	{ label: 'Mitra & Kerjasama', href: '/admin/mitra', icon: IconBuildingCommunity, exact: false },
	{ label: 'Kontak Sekolah', href: '/admin/kontak', icon: IconPhoneCall, exact: false },
	{ label: 'Galeri Kegiatan', href: '/admin/galeri', icon: IconPhoto, exact: false }
];
```

### 7.2 Komponen UI Esensial
Guna menjamin kepatuhan *Usability* (ISO 25010):
1. **Toast Notification System**:
   - Komponen reaktif berbasis Svelte 5 runes (`$state`) untuk menampilkan feedback instan: `Sukses menyimpan perubahan`, `Gagal mengunggah gambar`, `Data berhasil dihapus`.
2. **Modal Dialog Konfirmasi**:
   - Menghindari penghapusan tidak sengaja. Dialog meminta konfirmasi sebelum eksekusi aksi destructive delete.
3. **Komponen Form Reusable**:
   - `Input.svelte` (Label, placeholder, state error Yup).
   - `Textarea.svelte` & `Select.svelte`.
   - `ImageUpload.svelte`: Menangani drag-and-drop, validasi ukuran file, pratinjau instan, dan proses upload ke `/api/upload`.
   - `Badge.svelte`: Menampilkan status (`Draft` = abu-abu/kuning, `Published` = hijau, `Aktif` = biru).

---

## 8. Data Awal & Seeding Realistis SMKN 5 Selayar

Script seeding (`src/lib/server/db/seed.ts`) diperluas untuk menginjeksi akun admin dan data realistis institusi SMKN 5 Selayar:

```mermaid
graph LR
    SeedScript[bun run seed] --> AdminUser[Admin User: Better Auth]
    SeedScript --> SeedProfil[Profil SMKN 5 Selayar: Visi, Misi, Sejarah, Kepsek]
    SeedScript --> SeedKontak[Kontak & Alamat: Kepulauan Selayar]
    SeedScript --> SeedKategori[Kategori Berita: Pengumuman, Prestasi, Akademik]
    SeedScript --> SeedBerita[3 Berita Awal: PPDB, Asesmen, Magang Industri]
    SeedScript --> SeedJurusan[3 Program Keahlian: NKPI, APAPL, TKJ]
    SeedScript --> SeedMitra[3 Mitra DU/DI: Pelayaran, Perikanan, IT]
    SeedScript --> SeedGaleri[4 Foto Galeri Awal]
```

### Rincian Data Seeding Institusi:
- **Profil Sekolah**:
  - Nama: `SMK Negeri 5 Selayar`
  - NPSN: `40314488`
  - Status: `Negeri`, Akreditasi: `B`
  - Visi: *"Menjadi Sekolah Menengah Kejuruan yang unggul, berkarakter, berdaya saing global, dan berakar pada potensi kemaritiman lokal."*
  - Sejarah: Narasi pendirian sekolah sebagai wadah pendidikan kejuruan maritim dan teknologi di wilayah kepulauan Selayar.
  - Kepala Sekolah: Nama dan sambutan resmi kepemimpinan sekolah.
- **Program Keahlian**:
  1. `NKPI` - Nautika Kapal Penangkap Ikan (Keahlian kemaritiman, navigasi, dan olah gerak kapal).
  2. `APAPL` - Agribisnis Perikanan Air Payau dan Laut (Teknologi budidaya dan pengolahan hasil laut).
  3. `TKJ` - Teknik Komputer dan Jaringan (Infrastruktur jaringan, sistem administrasi server, dan perangkat keras).
- **Mitra DU/DI**:
  1. Asosiasi Perikanan & Pelayaran Nasional
  2. Balai Perikanan Budidaya Laut
  3. Penyedia Layanan Telekomunikasi & Jaringan
- **Kontak Resmi**:
  - Alamat: Jl. Poros Kepulauan Selayar, Sulawesi Selatan
  - Email: info@smkn5selayar.sch.id

---

## 9. Checklist Pemenuhan Standar ISO/IEC 25010

| Karakteristik Mutu | Kriteria Penilaian Proposal | Implementasi Teknis pada Panel Admin |
|---|---|---|
| **Functional Suitability** | Skala Guttman ($X = I/P \to 1.0$) | Seluruh 6 modul memiliki operasi CRUD dan penyimpanan data lengkap tanpa *broken feature*. |
| **Usability** | Skala Likert (Target $\ge 81\%$ Sangat Baik) | Desain UI rapi dengan Tailwind CSS, tombol aksi jelas, feedback toast instan, editor Tiptap intuitif, konfirmasi hapus data. |
| **Performance Efficiency** | Page Load Time, GTMetrix Score | Query terindeks via Drizzle ORM, payload JSON minimalis, kompresi gambar upload, rendering server-side cepat SvelteKit. |
| **Compatibility** | Uji Cross-Browser & Mobile | Desain 100% responsif dengan sidebar yang dapat ditutup (*collapsible mobile drawer*), lolos uji di Chrome, Firefox, Safari, Edge, dan Mobile Viewports. |
| **Reliability** | Kestabilan sesi & penanganan beban | Pengujian error boundary SvelteKit, try-catch protektif pada transaksi database, penanganan fallback data jika tabel kosong. |
| **Security** | Sucuri & OWASP Standards | Proteksi otentikasi sesi via cookie HttpOnly Better-Auth, sanitasi input Yup, proteksi upload MIME whitelist, prepared statements Drizzle (bebas SQL Injection). |
| **Maintainability** | Instrumentation & Consistency | Pemisahan kode bersih (MVC di SvelteKit: Schema DB $\to$ Server Actions $\to$ UI Components), TypeScript strict typing, komentar dokumentasi rapi. |
| **Portability** | Multi-environment deployment | Dijalankan via Node/Bun adapter standar (`@sveltejs/adapter-node`), konfigurasi lingkungan terpusat di `.env`. |

---

## 10. Roadmap Eksekusi Bertahap (Step-by-Step Plan)

Rencana aksi implementasi bertahap untuk memandu proses koding:

```
[Fase 1: Database & Skema Drizzle]
  ├── Update src/lib/server/db/schema.ts (6 tabel modul + relasi)
  ├── Push skema ke database: bun run db:push
  └── Update script seeding di src/lib/server/db/seed.ts & eksekusi bun run seed

[Fase 2: Layanan Media Upload & Komponen UI Inti]
  ├── Implementasi API endpoint: src/routes/api/upload/+server.ts
  ├── Buat folder penyimpanan static/uploads/*
  ├── Buat komponen UI: Toast, Modal Confirm, ImageUpload, Badge, Table
  └── Perbarui Sidebar: src/lib/components/admin/AdminSidebar.svelte

[Fase 3: Modul Singleton (Profil & Kontak)]
  ├── Selesaikan halaman /admin/profil (+page.server.ts & +page.svelte)
  └── Selesaikan halaman /admin/kontak (+page.server.ts & +page.svelte)

[Fase 4: Modul Berita & Pengumuman (Relasional & Rich Text)]
  ├── Buat halaman daftar /admin/berita
  ├── Buat modal master /admin/berita/kategori
  └── Buat form /admin/berita/tambah & /admin/berita/[id]/edit (integrasi Tiptap)

[Fase 5: Modul Program Keahlian & Kemitraan DU/DI]
  ├── Buat halaman CRUD /admin/program-keahlian
  └── Buat halaman CRUD modal /admin/mitra

[Fase 6: Modul Galeri Kegiatan & Dokumentasi]
  └── Buat halaman /admin/galeri (Grid, modal tambah/edit, filter kategori)

[Fase 7: Dashboard Overview & Polish Terakhir]
  ├── Sambungkan metrik riil database ke /admin (+page.server.ts)
  └── Audit kelayakan fungsional ISO 25010 & verifikasi error-free build
```

---
*Dokumen ini merupakan acuan resmi pengembangan panel admin Sistem Informasi SMKN 5 Selayar.*
