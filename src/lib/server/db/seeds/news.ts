import 'dotenv/config';
import { eq, or } from 'drizzle-orm';
import * as schema from '../schema.js';
import { createSeedClient, type SeedDb } from './client.js';

export const newsCategoriesData = [
	{
		nama: 'Pengumuman Resmi',
		slug: 'pengumuman-resmi',
		deskripsi: 'Warta dan instruksi penting kedinasan dan sekolah'
	},
	{
		nama: 'Prestasi Siswa',
		slug: 'prestasi-siswa',
		deskripsi: 'Pencapaian kejuaraan akademik dan non-akademik siswa'
	},
	{
		nama: 'Akademik & Ujian',
		slug: 'akademik-dan-ujian',
		deskripsi: 'Jadwal asesmen, kurikulum kejuruan, dan pembelajaran'
	},
	{
		nama: 'Kegiatan Sekolah',
		slug: 'kegiatan-sekolah',
		deskripsi: 'Dokumentasi upacara, perkemahan, ekstrakurikuler'
	}
];

export async function seedNews(db: SeedDb, authorId?: string): Promise<void> {
	console.log('--- SEEDING KATEGORI BERITA & ARTIKEL ---');

	// Jika authorId belum disediakan, coba cari admin user yang ada
	let resolvedAuthorId = authorId;
	if (!resolvedAuthorId) {
		const adminUser = await db.select().from(schema.user).limit(1);
		if (adminUser.length > 0) {
			resolvedAuthorId = adminUser[0].id;
		}
	}

	const categoryMap = new Map<string, number>();

	for (const cat of newsCategoriesData) {
		const existing = await db
			.select()
			.from(schema.newsCategories)
			.where(eq(schema.newsCategories.slug, cat.slug))
			.limit(1);

		if (existing.length > 0) {
			categoryMap.set(cat.slug, existing[0].id);
		} else {
			const [inserted] = await db.insert(schema.newsCategories).values(cat);
			categoryMap.set(cat.slug, inserted.insertId);
			console.log(`Kategori ditambahkan: ${cat.nama}`);
		}
	}

	const initialArticles = [
		{
			judul: 'Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027 Dibuka',
			slug: 'penerimaan-peserta-didik-baru-ppdb-2026-2027',
			legacySlug: null,
			ringkasan:
				'SMK Negeri 1 Selayar secara resmi membuka pendaftaran calon siswa baru untuk seluruh program keahlian kejuruan.',
			konten: `<p>SMK Negeri 1 Selayar mengumumkan pembukaan Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027. Sebagai sekolah kejuruan di wilayah Kepulauan Selayar, kami membuka pendaftaran jalur afirmasi, prestasi, dan reguler.</p>
<h3>Program Keahlian yang Tersedia:</h3>
<ul>
<li><strong>Nautika Kapal Penangkap Ikan (NKPI)</strong>: Pelatihan navigasi kapal niaga dan penangkap ikan berstandar BST/ANAPIN.</li>
<li><strong>Agribisnis Perikanan Air Payau dan Laut (APAPL)</strong>: Budidaya modern udang vaname, kerapu, dan rumput laut.</li>
<li><strong>Teknik Komputer dan Jaringan (TKJ)</strong>: Rekayasa infrastruktur jaringan fiber optik, server Linux, dan komputasi jaringan.</li>
</ul>
<p>Informasi pendaftaran dan verifikasi berkas dapat diakses langsung melalui loket panitia di kampus SMKN 1 Selayar.</p>`,
			thumbnail: '/uploads/news/ppdb_2026.webp',
			categoryId: categoryMap.get('pengumuman-resmi') ?? null,
			authorId: resolvedAuthorId || null,
			status: 'published' as const,
			isFeatured: true,
			viewsCount: 142,
			publishedAt: new Date()
		},
		{
			judul: 'Siswa SMKN 1 Selayar Raih Sertifikasi Keahlian Standar Industri',
			slug: 'siswa-smkn-1-selayar-raih-sertifikasi-keahlian-standar-industri',
			legacySlug: 'taruna-smkn-5-selayar-raih-sertifikasi-keahlian-maritim',
			ringkasan:
				'Sebanyak 35 peserta didik jurusan Nautika Kapal Penangkap Ikan dinyatakan kompeten dalam uji sertifikasi keahlian kejuruan.',
			konten: `<p>Prestasi membanggakan kembali diukir oleh peserta didik jurusan Nautika Kapal Penangkap Ikan (NKPI) SMK Negeri 1 Selayar. Seluruh peserta didik tingkat akhir berhasil lulus uji kompetensi dengan predikat memuaskan.</p>
<p>Kepala Sekolah menyampaikan rasa bangga dan menegaskan bahwa sertifikat ini membuka peluang kerja langsung di dunia usaha dan dunia industri baik dalam maupun luar negeri.</p>`,
			thumbnail: '/uploads/news/sertifikasi_maritim.webp',
			categoryId: categoryMap.get('prestasi-siswa') ?? null,
			authorId: resolvedAuthorId || null,
			status: 'published' as const,
			isFeatured: true,
			viewsCount: 88,
			publishedAt: new Date()
		},
		{
			judul: 'Pemberangkatan Praktik Kerja Lapangan (PKL) Industri Bersama Mitra DU/DI',
			slug: 'pemberangkatan-praktik-kerja-lapangan-pkl-industri',
			legacySlug: null,
			ringkasan:
				'Sebanyak 60 siswa dilepas secara resmi untuk menjalani magang industri selama 6 bulan di berbagai mitra DU/DI di Makassar, Surabaya, dan Benoa Bali.',
			konten: `<p>Upacara pelepasan siswa Praktik Kerja Lapangan (PKL) dipimpin langsung oleh Kepala Sekolah bersama Komite Sekolah. Para siswa akan ditempatkan di berbagai unit usaha dan instansi industri mitra.</p>
<p>Program PKL ini adalah perwujudan nyata konsep Link and Match antara SMK Negeri 1 Selayar dengan Dunia Industri.</p>`,
			thumbnail: '/uploads/news/pelepasan_pkl.webp',
			categoryId: categoryMap.get('kegiatan-sekolah') ?? null,
			authorId: resolvedAuthorId || null,
			status: 'published' as const,
			isFeatured: false,
			viewsCount: 65,
			publishedAt: new Date()
		}
	];

	for (const article of initialArticles) {
		const conditions = [eq(schema.newsArticles.slug, article.slug)];
		if (article.legacySlug) {
			conditions.push(eq(schema.newsArticles.slug, article.legacySlug));
		}
		conditions.push(eq(schema.newsArticles.slug, 'taruna-smkn-1-selayar-raih-sertifikasi-keahlian-maritim'));

		const existing = await db
			.select()
			.from(schema.newsArticles)
			.where(or(...conditions))
			.limit(1);

		if (existing.length === 0) {
			await db.insert(schema.newsArticles).values({
				judul: article.judul,
				slug: article.slug,
				ringkasan: article.ringkasan,
				konten: article.konten,
				thumbnail: article.thumbnail,
				categoryId: article.categoryId,
				authorId: article.authorId,
				status: article.status,
				isFeatured: article.isFeatured,
				viewsCount: article.viewsCount,
				publishedAt: article.publishedAt
			});
			console.log(`Berita ditambahkan: ${article.judul}`);
		} else {
			await db
				.update(schema.newsArticles)
				.set({
					judul: article.judul,
					slug: article.slug,
					ringkasan: article.ringkasan,
					konten: article.konten,
					thumbnail: article.thumbnail,
					categoryId: article.categoryId,
					authorId: article.authorId,
					status: article.status,
					isFeatured: article.isFeatured,
					updatedAt: new Date()
				})
				.where(eq(schema.newsArticles.id, existing[0].id));
			console.log(`Berita diperbarui: ${article.judul}`);
		}
	}
}

if (import.meta.main) {
	const { pool, db } = createSeedClient();
	try {
		await seedNews(db);
		console.log('News seeding completed.');
	} catch (err) {
		console.error('Error seeding news:', err);
		process.exit(1);
	} finally {
		await pool.end();
	}
}
