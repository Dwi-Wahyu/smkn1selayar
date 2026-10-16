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
	email: 'info@smkn5selayar.sch.id',
	jamOperasional: 'Senin - Jumat: 07.30 - 16.00 WITA',
	mapsEmbedUrl:
		'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126938.80218764023!2d120.4485!3d-6.1235!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dbbe68f447cf087%3A0x6b4ef88e5d0b980a!2sKepulauan%20Selayar!5e0!3m2!1sid!2sid!4v1700000000000!5m2!1sid!2sid',
	googleMapsUrl: 'https://maps.app.goo.gl/selayar5',
	facebookUrl: 'https://facebook.com/smkn5selayar.official',
	instagramUrl: 'https://instagram.com/smkn5selayar',
	youtubeUrl: 'https://youtube.com/@smkn5selayarofficial',
	tiktokUrl: 'https://tiktok.com/@smkn5selayar'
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
