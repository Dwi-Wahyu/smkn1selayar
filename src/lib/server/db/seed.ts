import 'dotenv/config';
import {
	createSeedClient,
	seedUser,
	seedProfile,
	seedContacts,
	seedNews,
	seedPrograms,
	seedPartners,
	seedGallery,
	seedRombonganBelajar,
	optimizeAllSeedAssets
} from './seeds/index.js';

export async function runAllSeeds() {
	const { pool, db } = createSeedClient();

	try {
		console.log('=== MEMULAI PROSES DATABASE SEEDING ===');

		// 0. Optimasi aset gambar & buat subset responsif (.webp)
		await optimizeAllSeedAssets();

		// 1. User Seeder
		const adminId = await seedUser(db);

		// 2. Profil Sekolah Seeder
		await seedProfile(db);

		// 3. Kontak Sekolah Seeder
		await seedContacts(db);

		// 4. Berita & Kategori Seeder
		await seedNews(db, adminId);

		// 5. Program Keahlian Seeder
		await seedPrograms(db);

		// 6. Mitra DU/DI Seeder
		await seedPartners(db);

		// 7. Dokumentasi Galeri & Prestasi Seeder
		await seedGallery(db);

		// 8. Rombongan Belajar (Guru & Murid) Seeder
		await seedRombonganBelajar(db);

		console.log('=== SEED SELURUH MODUL SELESAI DENGAN SUKSES ===');
	} catch (err) {
		console.error('Error saat seeding database:', err);
		process.exit(1);
	} finally {
		await pool.end();
	}
}

// Jalankan jika dieksekusi langsung
if (import.meta.main || process.argv[1]?.endsWith('seed.ts')) {
	const target = process.argv[2]?.toLowerCase();

	if (target) {
		const { pool, db } = createSeedClient();
		try {
			switch (target) {
				case 'user':
					await seedUser(db);
					break;
				case 'profile':
					await seedProfile(db);
					break;
				case 'contacts':
					await seedContacts(db);
					break;
				case 'news':
					await seedNews(db);
					break;
				case 'programs':
					await seedPrograms(db);
					break;
				case 'partners':
					await seedPartners(db);
					break;
				case 'gallery':
					await seedGallery(db);
					break;
				case 'rombongan-belajar':
					await seedRombonganBelajar(db);
					break;
				default:
					console.error(`Modul seeder "${target}" tidak ditemukan.`);
					console.log('Modul tersedia: user, profile, contacts, news, programs, partners, gallery');
					process.exit(1);
			}
			console.log(`=== Seeder "${target}" selesai dengan sukses ===`);
		} catch (err) {
			console.error(`Error saat menjalankan seeder ${target}:`, err);
			process.exit(1);
		} finally {
			await pool.end();
		}
	} else {
		runAllSeeds();
	}
}
