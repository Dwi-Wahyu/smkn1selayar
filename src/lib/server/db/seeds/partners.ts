import 'dotenv/config';
import { eq } from 'drizzle-orm';
import * as schema from '../schema.js';
import { createSeedClient, type SeedDb } from './client.js';

export const partnersData = [
	{
		nama: 'PT. Telkom Akses Regional',
		bidangKerjasama: 'Teknologi Informasi & Telekomunikasi',
		deskripsi:
			'Kerjasama rekrutmen magang industri / PKL siswa, penyediaan instruktur guru tamu industri, dan sertifikasi kompetensi.',
		logo: '/uploads/partners/samudera_laut.webp',
		websiteUrl: 'https://telkomakses.example.com',
		urutan: 1,
		statusAktif: true
	},
	{
		nama: 'Balai Riset Perikanan Budidaya Laut (BRPBL)',
		bidangKerjasama: 'Penelitian Budidaya Akuakultur & Hatchery',
		deskripsi:
			'Pemanfaatan laboratorium penelitian bersama, uji kualitas benih ikan laut, dan magang industri guru serta siswa.',
		logo: '/uploads/partners/brpbl.webp',
		websiteUrl: 'https://brpbl.example.com',
		urutan: 2,
		statusAktif: true
	},
	{
		nama: 'PT. Selayar Media Nusa Informatika',
		bidangKerjasama: 'Infrastruktur Jaringan Fiber Optic & ISP',
		deskripsi:
			'Sinergi pembelajaran jaringan nirkabel kepulauan, instalasi fiber optic, dan sertifikasi keahlian teknisi jaringan.',
		logo: '/uploads/partners/selayar_net.webp',
		websiteUrl: 'https://selayarnet.example.com',
		urutan: 3,
		statusAktif: true
	}
];

export async function seedPartners(db: SeedDb): Promise<void> {
	console.log('--- SEEDING MITRA DU/DI & KERJASAMA ---');

	for (const partner of partnersData) {
		const existing = await db
			.select()
			.from(schema.partners)
			.where(eq(schema.partners.nama, partner.nama))
			.limit(1);

		if (existing.length === 0) {
			await db.insert(schema.partners).values(partner);
			console.log(`Mitra ditambahkan: ${partner.nama}`);
		} else {
			console.log(`Mitra sudah ada: ${partner.nama}`);
		}
	}
}

if (import.meta.main) {
	const { pool, db } = createSeedClient();
	try {
		await seedPartners(db);
		console.log('Partners seeding completed.');
	} catch (err) {
		console.error('Error seeding partners:', err);
		process.exit(1);
	} finally {
		await pool.end();
	}
}
