import 'dotenv/config';
import { eq } from 'drizzle-orm';
import * as schema from '../schema.js';
import { createSeedClient, type SeedDb } from './client.js';

export const programsData = [
	{
		nama: 'Nautika Kapal Penangkap Ikan',
		kode: 'NKPI',
		slug: 'nautika-kapal-penangkap-ikan',
		deskripsiSingkat:
			'Mempersiapkan perwira navigasi kapal penangkap ikan yang terampil, tangguh, dan bersertifikasi standar maritim internasional.',
		deskripsiLengkap: `<h3>Profil Kompetensi Keahlian NKPI</h3>
<p>Program Keahlian Nautika Kapal Penangkap Ikan (NKPI) mendidik calon pelaut yang ahli dalam mengoperasikan kapal penangkap ikan, memahami alat-alat navigasi modern (GPS, Radar, Sonar, Kompas Magnet), serta teknik penangkapan ramah lingkungan.</p>
<h4>Materi Unggulan:</h4>
<ul>
<li>Ilmu Pelayaran Datar dan Astronomi</li>
<li>Olah Gerak dan Pengendalian Kapal</li>
<li>Hukum Maritim & International Regulations for Preventing Collisions at Sea (COLREG)</li>
<li>Teknik Penangkapan Ikan & Penanganan Hasil Tangkapan di Laut</li>
<li>Komunikasi Radio Maritim (GMDSS)</li>
</ul>`,
		prospekKarir: `<p>Lulusan NKPI siap berkarir sebagai:</p>
<ol>
<li>Mualim / Perwira Kapal Penangkap Ikan Nasional dan Mancanegara</li>
<li>Nahkoda Kapal Ikan & Kapal Niaga Menengah</li>
<li>Surveyor & Pengawas Operasional Pelabuhan Perikanan</li>
<li>Wirausahawan armada kapal penangkap ikan modern</li>
</ol>`,
		gambarSampul: '/uploads/programs/nkpi_cover.webp',
		icon: 'IconShip',
		urutan: 1,
		statusAktif: true
	},
	{
		nama: 'Agribisnis Perikanan Air Payau dan Laut',
		kode: 'APAPL',
		slug: 'agribisnis-perikanan-air-payau-dan-laut',
		deskripsiSingkat:
			'Keahlian terdepan dalam teknologi pembenihan, budidaya modern komoditas laut unggulan, dan manajemen agribisnis akuakultur.',
		deskripsiLengkap: `<h3>Profil Kompetensi Keahlian APAPL</h3>
<p>Jurusan APAPL dirancang untuk menjawab potensi ekonomi biru Kepulauan Selayar dengan menguasai bioteknologi perikanan, manajemen pakan alami, pembenihan ikan kerapu, udang vaname, lobster, dan budidaya rumput laut eucheuma cottonii.</p>
<h4>Fasilitas Praktik:</h4>
<ul>
<li>Hatchery Pembenihan Skala Semi-Industri</li>
<li>Keramba Jaring Apung (KJA) Laut Dalam</li>
<li>Laboratorium Kualitas Air dan Nutrisi Akuakultur</li>
</ul>`,
		prospekKarir: `<p>Peluang karir bagi lulusan APAPL:</p>
<ol>
<li>Teknisi Ahli Budidaya Tambak Udang & Ikan Laut</li>
<li>Manajer Operasional Hatchery & Pembenihan Ikan</li>
<li>Teknisi Pengendali Hama dan Mutu Perikanan</li>
<li>Pelaku Wirausaha Budidaya Laut Mandiri</li>
</ol>`,
		gambarSampul: '/uploads/programs/apapl_cover.webp',
		icon: 'IconFish',
		urutan: 2,
		statusAktif: true
	},
	{
		nama: 'Teknik Komputer dan Jaringan',
		kode: 'TKJ',
		slug: 'teknik-komputer-dan-jaringan',
		deskripsiSingkat:
			'Menguasai perakitan komputer, instalasi jaringan fiber optik, administrasi server Linux, keamanan siber, dan sistem IoT kepulauan.',
		deskripsiLengkap: `<h3>Profil Kompetensi Keahlian TKJ</h3>
<p>Program Keahlian TKJ membekali peserta didik dengan pemahaman mendalam tentang arsitektur jaringan lokal dan luas (LAN/WAN), sistem operasi server, mikrotik routing, transmisi wireless jarak jauh antarpulau, dan komputasi awan (cloud computing).</p>
<h4>Kompetensi yang Dipelajari:</h4>
<ul>
<li>Instalasi dan Splicing Kabel Fiber Optic</li>
<li>Konfigurasi Router MikroTik & Cisco Switch</li>
<li>Administrasi Server Berbasis Linux Ubuntu/Debian</li>
<li>Pembangunan Tower Wireless & Jaringan Radio Maritim</li>
<li>Dasar Keamanan Jaringan dan IoT</li>
</ul>`,
		prospekKarir: `<p>Lulusan TKJ dapat berkarya sebagai:</p>
<ol>
<li>Network Administrator / Teknisi Jaringan ISP</li>
<li>System Administrator & Cloud Support</li>
<li>Teknisi Perangkat Keras dan Infrastruktur Komputer</li>
<li>Spesialis Instalasi Jaringan Telekomunikasi & IoT Maritim</li>
</ol>`,
		gambarSampul: '/uploads/programs/tkj_cover.webp',
		icon: 'IconDeviceLaptop',
		urutan: 3,
		statusAktif: true
	}
];

export async function seedPrograms(db: SeedDb): Promise<void> {
	console.log('--- SEEDING PROGRAM KEAHLIAN (JURUSAN) ---');

	for (const prog of programsData) {
		const existing = await db
			.select()
			.from(schema.studyPrograms)
			.where(eq(schema.studyPrograms.kode, prog.kode))
			.limit(1);

		if (existing.length === 0) {
			await db.insert(schema.studyPrograms).values(prog);
			console.log(`Program keahlian ditambahkan: ${prog.kode}`);
		} else {
			console.log(`Program keahlian sudah ada: ${prog.kode}`);
		}
	}
}

if (import.meta.main) {
	const { pool, db } = createSeedClient();
	try {
		await seedPrograms(db);
		console.log('Study programs seeding completed.');
	} catch (err) {
		console.error('Error seeding programs:', err);
		process.exit(1);
	} finally {
		await pool.end();
	}
}
