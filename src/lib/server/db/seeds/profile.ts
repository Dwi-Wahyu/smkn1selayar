import 'dotenv/config';
import { sql, eq } from 'drizzle-orm';
import * as schema from '../schema.js';
import { createSeedClient, type SeedDb } from './client.js';

export const schoolProfileData = {
	namaSekolah: 'SMKN 1 Selayar',
	npsn: '40314488',
	statusSekolah: 'Negeri',
	akreditasi: 'B',
	nomorSkAkreditasi: '1347/BAN-SM/SK/2021',
	tahunBerdiri: '2012',
	sejarah: `<h3>Sejarah Pendirian SMKN 1 Selayar</h3>
<p>SMKN 1 Selayar didirikan pada tahun 2012 sebagai wujud komitmen Pemerintah Daerah Kabupaten Kepulauan Selayar dan Pemerintah Provinsi Sulawesi Selatan dalam memperluas akses pendidikan kejuruan berkualitas.</p>
<p>SMKN 1 Selayar berfokus mencetak tenaga ahli muda yang terampil, berkarakter, dan berdaya saing di bidang kejuruan yang relevan dengan kebutuhan dunia usaha dan dunia industri.</p>`,
	visi: 'Menjadi Sekolah Menengah Kejuruan yang unggul, berkarakter, berdaya saing global, dan berakhlak mulia.',
	misi: `<ol>
<li>Menyelenggarakan proses pembelajaran kejuruan berbasis kompetensi industri terstandar nasional.</li>
<li>Membentuk karakter peserta didik yang bertakwa, berintegritas, disiplin, dan berjiwa wirausaha.</li>
<li>Mengembangkan sarana dan prasarana praktik kejuruan serta infrastruktur teknologi informasi terkini.</li>
<li>Memperkuat kemitraan strategis dengan Dunia Usaha dan Dunia Industri (DUDI).</li>
</ol>`,
	tujuan: `<p>Mencetak lulusan siap kerja, tersertifikasi kompetensi industri, mampu berwirausaha mandiri, serta memiliki peluang melanjutkan pendidikan ke jenjang yang lebih tinggi.</p>`,
	namaKepalaSekolah: 'Drs. H. Ahmad Marzuki, M.Pd.',
	nipKepalaSekolah: '197105121998021004',
	fotoKepalaSekolah: '/uploads/profiles/kepsek_default.webp',
	sambutanKepalaSekolah: `<h3>Assalamu’alaikum Warahmatullahi Wabarakatuh</h3>
<p>Puji syukur kita panjatkan ke hadirat Allah SWT atas rahmat dan karunia-Nya, Sistem Informasi Resmi SMKN 1 Selayar hadir sebagai jembatan komunikasi digital antara sekolah dengan masyarakat, orang tua, peserta didik, dan mitra industri.</p>
<p>Sebagai institusi pendidikan vokasi terpercaya di Kepulauan Selayar, kami terus berinovasi mengintegrasikan kurikulum industri dengan pembelajaran berbasis praktik nyata. Kami mengajak seluruh elemen masyarakat untuk bersama-sama mendukung generasi muda Indonesia menuju masa depan yang gemilang.</p>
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
