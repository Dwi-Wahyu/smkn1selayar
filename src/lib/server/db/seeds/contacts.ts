import 'dotenv/config';
import * as schema from '../schema.js';
import { createSeedClient, type SeedDb } from './client.js';

export const schoolContactsData = {
	alamat: 'Jl. Poros Kepulauan Selayar Km. 14, Dusun Bahari',
	kelurahanDesa: 'Parak',
	kecamatan: 'Bontomanai',
	kabupatenKota: 'Kabupaten Kepulauan Selayar',
	provinsi: 'Sulawesi Selatan',
	kodePos: '92851',
	telepon: '(0414) 22345',
	whatsapp: '081234567890',
	email: 'info@smkn1selayar.sch.id',
	jamOperasional: 'Senin - Jumat: 07.30 - 16.00 WITA',
	latitude: '-8.652263',
	longitude: '116.518636',
	mapsEmbedUrl:
		'https://maps.google.com/maps?q=-8.652263,116.518636&hl=id&z=16&output=embed',
	googleMapsUrl: 'https://www.google.com/maps?q=-8.652263,116.518636',
	facebookUrl: 'https://facebook.com/smkn1selayar.official',
	instagramUrl: 'https://instagram.com/smkn1selayar',
	youtubeUrl: 'https://youtube.com/@smkn1selayarofficial',
	tiktokUrl: 'https://tiktok.com/@smkn1selayar'
};

export async function seedContacts(db: SeedDb): Promise<void> {
	console.log('--- SEEDING KONTAK SEKOLAH (SINGLETON) ---');

	const existingContacts = await db.select().from(schema.schoolContacts).limit(1);

	if (existingContacts.length === 0) {
		await db.insert(schema.schoolContacts).values(schoolContactsData);
		console.log('Kontak sekolah berhasil di-seed.');
	} else {
		console.log('Kontak sekolah sudah ada. Melewati proses insert.');
	}
}

if (import.meta.main) {
	const { pool, db } = createSeedClient();
	try {
		await seedContacts(db);
		console.log('School contacts seeding completed.');
	} catch (err) {
		console.error('Error seeding contacts:', err);
		process.exit(1);
	} finally {
		await pool.end();
	}
}
