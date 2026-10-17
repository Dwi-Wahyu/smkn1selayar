import 'dotenv/config';
import { sql, eq } from 'drizzle-orm';
import * as schema from '../schema.js';
import { createSeedClient, type SeedDb } from './client.js';

export const schoolProfileData = {
	namaSekolah: 'SMK Negeri 1 Selayar',
	npsn: '40314488',
	statusSekolah: 'Negeri',
	akreditasi: 'B',
	nomorSkAkreditasi: '1347/BAN-SM/SK/2021',
	tahunBerdiri: '2012',
	sejarah: `<h3>Sejarah Pendirian SMK Negeri 1 Selayar</h3>
<p>SMK Negeri 1 Selayar didirikan pada tahun 2012 sebagai wujud komitmen Pemerintah Daerah Kabupaten Kepulauan Selayar dan Pemerintah Provinsi Sulawesi Selatan dalam memperluas akses pendidikan kejuruan berbasis potensi kemaritiman dan kepulauan.</p>
<p>Terletak strategis di gugusan Kepulauan Selayar yang kaya akan sumber daya kelautan dan perikanan, SMK Negeri 1 Selayar berfokus mencetak tenaga ahli muda yang terampil, tangguh, dan berdaya saing internasional di bidang Nautika Kapal Penangkap Ikan, Agribisnis Perikanan, serta Teknologi Informasi dan Komunikasi.</p>`,
	visi: 'Menjadi Sekolah Menengah Kejuruan yang unggul, berkarakter, berdaya saing global, dan berakar kuat pada potensi kemaritiman kepulauan lokal.',
	misi: `<ol>
<li>Menyelenggarakan proses pembelajaran kejuruan berbasis kompetensi industri dan standar maritim nasional/internasional.</li>
<li>Membentuk karakter peserta didik yang bertakwa, berintegritas, disiplin, berjiwa wirausaha, dan berwawasan lingkungan bahari.</li>
<li>Mengembangkan sarana dan prasarana laboratorium kelautan, simulator navigasi kapal, dan infrastruktur TIK terkini.</li>
<li>Memperkuat kemitraan strategis dengan Dunia Usaha, Dunia Industri, serta instansi maritim dan kelautan.</li>
</ol>`,
	tujuan: `<p>Mencetak lulusan siap kerja, berstandar sertifikasi kompetensi industri (ANAPIN/BST), mampu berwirausaha mandiri di sektor perikanan kelautan, serta memiliki peluang studi lanjut yang luas.</p>`,
	namaKepalaSekolah: 'Drs. H. Ahmad Marzuki, M.Pd.',
	nipKepalaSekolah: '197105121998021004',
	fotoKepalaSekolah: '/uploads/profiles/kepsek_default.webp',
	sambutanKepalaSekolah: `<h3>Assalamu’alaikum Warahmatullahi Wabarakatuh</h3>
<p>Puji syukur kita panjatkan ke hadirat Allah SWT atas rahmat dan karunia-Nya, Sistem Informasi Resmi SMK Negeri 1 Selayar hadir sebagai jembatan komunikasi digital antara sekolah dengan masyarakat, orang tua, peserta didik, dan mitra industri.</p>
<p>Sebagai sekolah kejuruan di garda depan Kepulauan Selayar, kami terus berinovasi mengintegrasikan teknologi modern dengan kearifan maritim bahari. Kami mengajak seluruh elemen bangsa untuk bersama-sama mendukung generasi muda Indonesia menuju masa depan yang gemilang.</p>
<p><strong>Wassalamu’alaikum Warahmatullahi Wabarakatuh.</strong></p>`
};

export async function seedProfile(db: SeedDb): Promise<void> {
	console.log('--- SEEDING PROFIL SEKOLAH (SINGLETON) ---');

	await db.execute(
		sql`ALTER TABLE \`school_profile\` MODIFY COLUMN \`akreditasi\` varchar(500) NULL`
	);

	const existingProfile = await db.select().from(schema.schoolProfile).limit(1);

	if (existingProfile.length === 0) {
		await db.insert(schema.schoolProfile).values(schoolProfileData);
		console.log('Profil sekolah berhasil di-seed.');
	} else {
		await db
			.update(schema.schoolProfile)
			.set(schoolProfileData)
			.where(eq(schema.schoolProfile.id, existingProfile[0].id));
		console.log('Profil sekolah sudah ada. Berhasil memperbarui data profil.');
	}
}

if (import.meta.main) {
	const { pool, db } = createSeedClient();
	try {
		await seedProfile(db);
		console.log('School profile seeding completed.');
	} catch (err) {
		console.error('Error seeding profile:', err);
		process.exit(1);
	} finally {
		await pool.end();
	}
}
