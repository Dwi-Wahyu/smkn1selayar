import 'dotenv/config';
import { fakerID_ID as faker } from '@faker-js/faker';
import { createSeedClient } from './client.js';
import { studyPrograms, teachers, students } from '../schema.js';
import type { MySql2Database } from 'drizzle-orm/mysql2';
import type * as schema from '../schema.js';

const PANGKAT_GOLONGAN: Array<{ pangkat: string | null; golongan: string | null }> = [
	{ pangkat: 'Pembina Utama Muda', golongan: 'IV/c' },
	{ pangkat: 'Pembina Tingkat I', golongan: 'IV/b' },
	{ pangkat: 'Pembina', golongan: 'IV/a' },
	{ pangkat: 'Penata Tingkat I', golongan: 'III/d' },
	{ pangkat: 'Penata', golongan: 'III/c' },
	{ pangkat: 'Penata Muda Tingkat I', golongan: 'III/b' },
	{ pangkat: 'Penata Muda', golongan: 'III/a' },
	{ pangkat: null, golongan: null }
];

const JABATAN_GURU = [
	'Guru Ahli Madya',
	'Guru Ahli Muda',
	'Guru Ahli Pertama',
	'Kepala Program Keahlian',
	'Guru Produktif',
	'Guru Mata Pelajaran Umum',
	'Wali Kelas'
];

const GELAR_BELAKANG = ['S.Pd.', 'S.Pd., M.Pd.', 'S.T.', 'S.Kom.', 'S.Pi.', 'S.Tr.Pi.', 'M.T.'];

function generateNip(index: number): string {
	const birthYear = faker.number.int({ min: 1968, max: 1996 });
	const birthMonth = String(faker.number.int({ min: 1, max: 12 })).padStart(2, '0');
	const birthDay = String(faker.number.int({ min: 1, max: 28 })).padStart(2, '0');
	const cpnsYear = faker.number.int({ min: Math.max(birthYear + 23, 1995), max: 2024 });
	const cpnsMonth = String(faker.number.int({ min: 1, max: 12 })).padStart(2, '0');
	const genderDigit = faker.helpers.arrayElement(['1', '2']);
	const seq = String(index + 1).padStart(3, '0');
	return `${birthYear}${birthMonth}${birthDay}${cpnsYear}${cpnsMonth}${genderDigit}${seq}`;
}

export async function seedRombonganBelajar(db: MySql2Database<typeof schema>) {
	console.log('-> Menjalankan seeder Rombongan Belajar (Guru & Murid)...');

	const programs = await db.select().from(studyPrograms);
	if (programs.length === 0) {
		console.warn('   [SKIP] Tabel study_programs kosong. Jalankan seed:programs terlebih dahulu.');
		return;
	}

	const existingTeachers = await db.select({ id: teachers.id }).from(teachers).limit(1);
	if (existingTeachers.length === 0) {
		const teacherRows: Array<typeof teachers.$inferInsert> = [];

		for (let i = 0; i < 24; i++) {
			const isUmum = i < 6;
			const program = isUmum ? null : programs[i % programs.length];
			const pg = faker.helpers.arrayElement(PANGKAT_GOLONGAN);
			const isAsn = pg.pangkat !== null;
			const gelar = faker.helpers.arrayElement(GELAR_BELAKANG);

			teacherRows.push({
				nama: `${faker.person.fullName()}, ${gelar}`,
				nip: isAsn ? generateNip(i) : null,
				studyProgramId: program ? program.id : null,
				pangkat: pg.pangkat,
				golongan: pg.golongan,
				jabatan: isUmum
					? 'Guru Mata Pelajaran Umum'
					: faker.helpers.arrayElement(JABATAN_GURU)
			});
		}

		await db.insert(teachers).values(teacherRows);
		console.log(`   Berhasil menambahkan ${teacherRows.length} data guru.`);
	} else {
		console.log('   Data guru sudah ada, melewati proses insert.');
	}

	const existingStudents = await db.select({ id: students.id }).from(students).limit(1);
	if (existingStudents.length === 0) {
		const studentRows: Array<typeof students.$inferInsert> = [];
		const tingkatList = ['X', 'XI', 'XII'];
		let nisnCounter = 1;

		for (const program of programs) {
			for (const tingkat of tingkatList) {
				for (let rombel = 1; rombel <= 2; rombel++) {
					const kelas = `${tingkat} ${program.kode} ${rombel}`;
					for (let s = 0; s < 5; s++) {
						const jk = faker.helpers.arrayElement<'L' | 'P'>(['L', 'P']);
						const fullName = faker.person.fullName({
							sex: jk === 'L' ? 'male' : 'female'
						});
						const nisn = `00${faker.number.int({ min: 7, max: 9 })}${String(nisnCounter++).padStart(7, '0')}`;

						studentRows.push({
							nama: fullName,
							nisn,
							studyProgramId: program.id,
							kelas,
							jenisKelamin: jk,
							tahunAjaran: '2025/2026'
						});
					}
				}
			}
		}

		await db.insert(students).values(studentRows);
		console.log(`   Berhasil menambahkan ${studentRows.length} data murid.`);
	} else {
		console.log('   Data murid sudah ada, melewati proses insert.');
	}
}

if (import.meta.main || process.argv[1]?.endsWith('rombongan-belajar.ts')) {
	const { pool, db } = createSeedClient();
	try {
		await seedRombonganBelajar(db);
		console.log('=== Seeder Rombongan Belajar selesai ===');
	} catch (err) {
		console.error('Error saat menjalankan seeder Rombongan Belajar:', err);
		process.exit(1);
	} finally {
		await pool.end();
	}
}
