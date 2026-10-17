import 'dotenv/config';
import { eq, or } from 'drizzle-orm';
import * as schema from '../schema.js';
import { createSeedClient, type SeedDb } from './client.js';

export const galleryItemsData = [
	{
		judul: 'Selamat! Siswa SMKN 1 Selayar Raih Juara 1 Tingkat Provinsi Sulawesi Selatan',
		deskripsi:
			'Apresiasi dan ucapan selamat setinggi-tingginya kepada kontingen taruna-siswi SMKN 1 Selayar yang berhasil mempersembahkan gelar Juara 1 tingkat Provinsi Sulawesi Selatan dalam ajang kompetisi kejuruan.',
		gambarUrl: '/uploads/gallery/prestasi-juara-sulsel.webp',
		kategori: 'Prestasi',
		tanggalKegiatan: new Date('2026-03-15'),
		urutan: 1,
		isFeatured: true
	},
	{
		judul: 'Penyerahan Piala Juara Umum dan Piagam Prestasi Keterampilan Siswa',
		deskripsi:
			'Momen kebanggaan saat perwakilan siswa menerima piala kejuaraan dan piagam kehormatan atas torehan prestasi membanggakan pada kompetisi antarpelajar.',
		gambarUrl: '/uploads/gallery/prestasi-piala-lomba.webp',
		kategori: 'Prestasi',
		tanggalKegiatan: new Date('2026-02-28'),
		urutan: 2,
		isFeatured: true
	},
	{
		judul: 'Studi Bahari dan Olah Gerak Kapal Taruna Nautika Kapal Penangkap Ikan (NKPI)',
		deskripsi:
			'Taruna jurusan NKPI melaksanakan praktik lapangan navigasi bahari, pembacaan instrumen kapal, dan pengenalan keselamatan pelayaran di dermaga pelabuhan.',
		gambarUrl: '/uploads/gallery/praktik-maritim-taruna.webp',
		kategori: 'Praktik/PKL',
		tanggalKegiatan: new Date('2026-03-05'),
		urutan: 3,
		isFeatured: true
	},
	{
		judul: 'Praktik Kerja Lapangan (PKL) Industri Bersama Mitra DU/DI Perikanan & Kelautan',
		deskripsi:
			'Peserta didik kejuruan terjun langsung dalam kegiatan Praktik Kerja Lapangan (PKL) untuk mengasah keterampilan teknis operasional bersama instruktur industri mitra.',
		gambarUrl: '/uploads/gallery/praktik-kerja-lapangan.webp',
		kategori: 'Praktik/PKL',
		tanggalKegiatan: new Date('2026-01-20'),
		urutan: 4,
		isFeatured: false
	},
	{
		judul: 'Praktik Konfigurasi Jaringan Komputer & Administrasi Server di Lab TIK',
		deskripsi:
			'Siswa program keahlian Teknik Komputer dan Jaringan (TKJ) melakukan instalasi perangkat jaringan, konfigurasi server, dan fiber optic di laboratorium komputer.',
		gambarUrl: '/uploads/gallery/praktik-lab-komputer.webp',
		kategori: 'Akademik',
		tanggalKegiatan: new Date('2026-02-12'),
		urutan: 5,
		isFeatured: true
	},
	{
		judul: 'Upacara Khidmat Pengibaran Bendera Merah Putih oleh Paskibra Sekolah',
		deskripsi:
			'Regu Pasukan Pengibar Bendera (Paskibra) SMKN 1 Selayar memimpin upacara bendera hari Senin dan peringatan hari besar nasional di lapangan upacara Bahari.',
		gambarUrl: '/uploads/gallery/upacara-bendera-paskibra.webp',
		kategori: 'Kegiatan',
		tanggalKegiatan: new Date('2025-10-28'),
		urutan: 6,
		isFeatured: true
	},
	{
		judul: 'Latihan Ketangkasan Baris-Berbaris (LKBB) Ekstrakurikuler Pramuka Penegak',
		deskripsi:
			'Anggota Gugus Depan Pramuka Penegak aktif mengikuti pembinaan kedisiplinan, formasi baris-berbaris, dan kepemimpinan karakter bahari.',
		gambarUrl: '/uploads/gallery/ekstrakurikuler-pramuka.webp',
		kategori: 'Ekstrakurikuler',
		tanggalKegiatan: new Date('2026-01-14'),
		urutan: 7,
		isFeatured: false
	},
	{
		judul: 'Selamat Atas Kelulusan! Upacara Wisuda & Pelepasan Purna Siswa Angkatan 2025/2026',
		deskripsi:
			'Pemberian ucapan selamat dan pelepasan purna siswa yang sukses menyelesaikan pendidikan kejuruan 3 tahun dan siap melangkah ke industri maritim maupun perguruan tinggi.',
		gambarUrl: '/uploads/gallery/wisuda-kelulusan-siswa.webp',
		kategori: 'Kegiatan',
		tanggalKegiatan: new Date('2026-05-18'),
		urutan: 8,
		isFeatured: true
	},
	{
		judul: 'Kegiatan Literasi Mandiri & Riset Pembelajaran Siswa di Perpustakaan',
		deskripsi:
			'Suasana belajar kondusif siswa dalam memperdalam literatur sains bahari, teknologi digital, dan referensi akademik di perpustakaan sekolah.',
		gambarUrl: '/uploads/gallery/literasi-perpustakaan.webp',
		kategori: 'Akademik',
		tanggalKegiatan: new Date('2026-02-05'),
		urutan: 9,
		isFeatured: false
	},
	{
		judul: 'Uji Kompetensi Keahlian (UKK) Praktik Kejuruan Terstandar Nasional',
		deskripsi:
			'Pelaksanaan asesmen dan pengujian kompetensi kejuruan siswa di hadapan tim asesor industri untuk sertifikasi keahlian profesional.',
		gambarUrl: '/uploads/gallery/ujian-praktik-kejuruan.webp',
		kategori: 'Praktik/PKL',
		tanggalKegiatan: new Date('2026-03-25'),
		urutan: 10,
		isFeatured: false
	}
];

export async function seedGallery(db: SeedDb): Promise<void> {
	console.log('--- SEEDING DOKUMENTASI GALERI KEGIATAN & PRESTASI ---');

	// Bersihkan dummy placeholder lama bila masih ada
	const legacyPlaceholders = [
		'/uploads/gallery/simulasi_anjungan.webp',
		'/uploads/gallery/panen_udang.webp',
		'/uploads/gallery/fiber_optic.webp',
		'/uploads/gallery/upacara_maritim.webp'
	];

	for (const legacyUrl of legacyPlaceholders) {
		await db
			.delete(schema.galleryItems)
			.where(eq(schema.galleryItems.gambarUrl, legacyUrl));
	}

	for (const item of galleryItemsData) {
		// Cari apakah sudah ada item dengan judul ini atau gambarUrl ini (baik versi .jpg, /gallery-example, maupun .webp)
		const legacyJpgUrl = item.gambarUrl.replace(/\.webp$/, '.jpg');
		const legacyExampleUrl = legacyJpgUrl.replace('/uploads/gallery/', '/gallery-example/');
		const existing = await db
			.select()
			.from(schema.galleryItems)
			.where(
				or(
					eq(schema.galleryItems.gambarUrl, item.gambarUrl),
					eq(schema.galleryItems.gambarUrl, legacyJpgUrl),
					eq(schema.galleryItems.gambarUrl, legacyExampleUrl),
					eq(schema.galleryItems.judul, item.judul)
				)
			)
			.limit(1);

		if (existing.length > 0) {
			await db
				.update(schema.galleryItems)
				.set({
					...item,
					updatedAt: new Date()
				})
				.where(eq(schema.galleryItems.id, existing[0].id));
			console.log(`Galeri diperbarui: "${item.judul}"`);
		} else {
			await db.insert(schema.galleryItems).values(item);
			console.log(`Galeri ditambahkan: "${item.judul}"`);
		}
	}

	console.log(`Galeri berhasil di-seed (${galleryItemsData.length} item).`);
}

if (import.meta.main) {
	const { pool, db } = createSeedClient();
	try {
		await seedGallery(db);
		console.log('Gallery seeding completed successfully.');
	} catch (err) {
		console.error('Error seeding gallery:', err);
		process.exit(1);
	} finally {
		await pool.end();
	}
}
