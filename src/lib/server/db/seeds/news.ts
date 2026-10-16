import 'dotenv/config';
import { eq } from 'drizzle-orm';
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

	const existingNews = await db.select().from(schema.newsArticles).limit(1);
	if (existingNews.length === 0) {
		await db.insert(schema.newsArticles).values([
			{
				judul: 'Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027 Dibuka',
				slug: 'penerimaan-peserta-didik-baru-ppdb-2026-2027',
				ringkasan:
					'SMK Negeri 5 Selayar secara resmi membuka pendaftaran calon taruna dan siswa baru untuk seluruh program keahlian unggulan kemaritiman dan teknologi.',
				konten: `<p>SMK Negeri 5 Selayar mengumumkan pembukaan Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027. Sebagai sekolah rujukan kemaritiman di wilayah Kepulauan Selayar, kami membuka pendaftaran jalur afirmasi, prestasi, dan reguler.</p>
<h3>Program Keahlian yang Tersedia:</h3>
<ul>
<li><strong>Nautika Kapal Penangkap Ikan (NKPI)</strong>: Pelatihan navigasi kapal niaga dan penangkap ikan berstandar BST/ANAPIN.</li>
<li><strong>Agribisnis Perikanan Air Payau dan Laut (APAPL)</strong>: Budidaya modern udang vaname, kerapu, dan rumput laut.</li>
<li><strong>Teknik Komputer dan Jaringan (TKJ)</strong>: Rekayasa infrastruktur jaringan fiber optik, server Linux, dan IoT maritim.</li>
</ul>
<p>Informasi pendaftaran dan verifikasi berkas dapat diakses langsung melalui loket panitia di kampus SMKN 5 Selayar.</p>`,
				thumbnail: '/uploads/news/ppdb_2026.webp',
				categoryId: categoryMap.get('pengumuman-resmi') ?? null,
				authorId: resolvedAuthorId || null,
				status: 'published',
				isFeatured: true,
				viewsCount: 142,
				publishedAt: new Date()
			},
			{
				judul: 'Taruna SMKN 5 Selayar Raih Sertifikasi Keahlian Maritim Standar Internasional',
				slug: 'taruna-smkn-5-selayar-raih-sertifikasi-keahlian-maritim',
				ringkasan:
					'Sebanyak 35 taruna jurusan Nautika Kapal Penangkap Ikan dinyatakan kompeten dalam uji petik kelayakan sertifikasi Basic Safety Training (BST).',
				konten: `<p>Prestasi membanggakan kembali diukir oleh peserta didik jurusan Nautika Kapal Penangkap Ikan (NKPI) SMK Negeri 5 Selayar. Dalam uji sertifikasi kepelautan yang diselenggarakan bekerja sama dengan Balai Pendidikan dan Pelatihan Ilmu Pelayaran (BP2IP), seluruh taruna tingkat akhir berhasil lulus dengan predikat memuaskan.</p>
<p>Kepala Sekolah menyampaikan rasa bangga dan menegaskan bahwa sertifikat ini membuka peluang kerja langsung di kapal-kapal perikanan modern baik dalam maupun luar negeri.</p>`,
				thumbnail: '/uploads/news/sertifikasi_maritim.webp',
				categoryId: categoryMap.get('prestasi-siswa') ?? null,
				authorId: resolvedAuthorId || null,
				status: 'published',
				isFeatured: true,
				viewsCount: 88,
				publishedAt: new Date()
			},
			{
				judul: 'Pemberangkatan Praktik Kerja Lapangan (PKL) Industri Perikanan & Pelayaran Nasional',
				slug: 'pemberangkatan-praktik-kerja-lapangan-pkl-industri',
				ringkasan:
					'Sebanyak 60 siswa dilepas secara resmi untuk menjalani magang industri selama 6 bulan di berbagai mitra DU/DI di Makassar, Surabaya, dan Benoa Bali.',
				konten: `<p>Upacara pelepasan taruna Praktik Kerja Lapangan (PKL) dipimpin langsung oleh Kepala Sekolah bersama Komite Sekolah. Para siswa akan ditempatkan di kapal penangkap ikan modern, balai budidaya mutiara, serta instalasi telekomunikasi maritim.</p>
<p>Program PKL ini adalah perwujudan nyata konsep Link and Match antara SMK Negeri 5 Selayar dengan Dunia Industri.</p>`,
				thumbnail: '/uploads/news/pelepasan_pkl.webp',
				categoryId: categoryMap.get('kegiatan-sekolah') ?? null,
				authorId: resolvedAuthorId || null,
				status: 'published',
				isFeatured: false,
				viewsCount: 65,
				publishedAt: new Date()
			}
		]);
		console.log('Berita awal berhasil di-seed.');
	} else {
		console.log('Berita sudah ada. Melewati proses insert berita.');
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
