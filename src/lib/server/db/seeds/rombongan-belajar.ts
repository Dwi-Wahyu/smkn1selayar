import 'dotenv/config';
import path from 'node:path';
import * as XLSX from 'xlsx';
import { eq } from 'drizzle-orm';
import { createSeedClient } from './client.js';
import { studyPrograms, teachers, studyGroupSummaries } from '../schema.js';
import type { MySql2Database } from 'drizzle-orm/mysql2';
import type * as schema from '../schema.js';

const DEFAULT_EXCEL_PATH = path.resolve(process.cwd(), 'guru-dan-rombel.xlsx');

const REAL_STUDY_PROGRAMS = [
	{
		kode: 'TKJ',
		nama: 'Teknik Komputer dan Jaringan',
		slug: 'teknik-komputer-dan-jaringan',
		deskripsiSingkat:
			'Menguasai perakitan komputer, instalasi jaringan fiber optik, administrasi server Linux, keamanan siber, dan sistem IoT kepulauan.',
		deskripsiLengkap:
			'<h3>Profil Kompetensi Keahlian TKJ</h3><p>Program Keahlian TKJ membekali peserta didik dengan pemahaman mendalam tentang arsitektur jaringan lokal dan luas (LAN/WAN), sistem operasi server, routing, dan infrastruktur teknologi informasi.</p>',
		urutan: 1,
		statusAktif: true
	},
	{
		kode: 'DKV',
		nama: 'Desain Komunikasi Visual',
		slug: 'desain-komunikasi-visual',
		deskripsiSingkat:
			'Mempelajari desain grafis, ilustrasi digital, fotografi, videografi, dan produksi media kreatif berbasis industri.',
		deskripsiLengkap:
			'<h3>Profil Kompetensi Keahlian DKV</h3><p>Program Keahlian DKV membekali siswa dengan keterampilan komunikasi visual, branding, desain digital, serta produksi konten multimedia kreatif.</p>',
		urutan: 2,
		statusAktif: true
	},
	{
		kode: 'ULP',
		nama: 'Usaha Layanan Pariwisata',
		slug: 'usaha-layanan-pariwisata',
		deskripsiSingkat:
			'Mengembangkan kompetensi pemanduan wisata, reservasi perjalanan, manajemen destinasi, dan layanan hospitaliti kepulauan.',
		deskripsiLengkap:
			'<h3>Profil Kompetensi Keahlian ULP</h3><p>Program Keahlian ULP mempersiapkan tenaga profesional di bidang pariwisata, tour guiding, tiketing, dan pengelolaan layanan perjalanan wisata.</p>',
		urutan: 3,
		statusAktif: true
	},
	{
		kode: 'AKL',
		nama: 'Akuntansi dan Keuangan Lembaga',
		slug: 'akuntansi-dan-keuangan-lembaga',
		deskripsiSingkat:
			'Menguasai penyusunan laporan keuangan, akuntansi komputerisasi, perpajakan, dan tata kelola keuangan lembaga modern.',
		deskripsiLengkap:
			'<h3>Profil Kompetensi Keahlian AKL</h3><p>Program Keahlian AKL mendidik siswa menjadi tenaga akuntansi dan keuangan yang teliti, berintegritas, serta mahir mengoperasikan perangkat lunak akuntansi.</p>',
		urutan: 4,
		statusAktif: true
	},
	{
		kode: 'MPLB',
		nama: 'Manajemen Perkantoran dan Layanan Bisnis',
		slug: 'manajemen-perkantoran-dan-layanan-bisnis',
		deskripsiSingkat:
			'Mempelajari administrasi perkantoran digital, kearsipan modern, korespondensi bisnis, dan pelayanan prima.',
		deskripsiLengkap:
			'<h3>Profil Kompetensi Keahlian MPLB</h3><p>Program Keahlian MPLB membekali siswa dengan keterampilan manajemen administrasi perkantoran modern, teknologi perkantoran, dan layanan bisnis profesional.</p>',
		urutan: 5,
		statusAktif: true
	}
];

function cleanStr(val: unknown): string | null {
	const s = String(val ?? '').trim();
	return s.length > 0 ? s : null;
}

function cleanNip(val: unknown): string | null {
	const s = cleanStr(val);
	if (!s || s === '-') return null;
	return s;
}

export async function seedRombonganBelajar(
	db: MySql2Database<typeof schema>,
	excelPath: string = DEFAULT_EXCEL_PATH
) {
	console.log('-> Menjalankan seeder Data Master (Guru & Rombongan Belajar) dari Excel...');

	// Pastikan seluruh program keahlian pada Excel tersedia di study_programs
	for (const prog of REAL_STUDY_PROGRAMS) {
		const existing = await db
			.select({ id: studyPrograms.id })
			.from(studyPrograms)
			.where(eq(studyPrograms.kode, prog.kode))
			.limit(1);

		if (existing.length === 0) {
			await db.insert(studyPrograms).values(prog);
			console.log(`   Program keahlian ditambahkan: ${prog.kode} - ${prog.nama}`);
		}
	}

	const programs = await db.select().from(studyPrograms);
	const programByCode = new Map(programs.map((p) => [p.kode.trim().toUpperCase(), p.id]));

	const wb = XLSX.readFile(excelPath);
	const sheet1 = wb.Sheets[wb.SheetNames[0]];
	const sheet2 = wb.Sheets[wb.SheetNames[1]];

	const existingTeachers = await db.select({ id: teachers.id }).from(teachers).limit(1);
	if (existingTeachers.length === 0 && sheet1) {
		const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet1, { defval: '' });
		const teacherRows: Array<typeof teachers.$inferInsert> = [];
		const seenNips = new Set<string>();

		for (const row of rows) {
			const nama = cleanStr(row['Nama'] ?? row['Nama Lengkap']);
			if (!nama) continue;

			const nip = cleanNip(row['NIP/NPPPK'] ?? row['NIP']);
			if (nip) {
				if (seenNips.has(nip)) {
					console.log(`   [SKIP DUPLIKAT NIP] ${nama} (${nip})`);
					continue;
				}
				seenNips.add(nip);
			}

			const rawProg = cleanStr(row['Program Keahlian'] ?? row['Kode Program Keahlian']);
			const studyProgramId =
				rawProg && rawProg.toLowerCase() !== 'umum'
					? (programByCode.get(rawProg.toUpperCase()) ?? null)
					: null;

			teacherRows.push({
				nama,
				nip,
				studyProgramId,
				pangkat: cleanStr(row['Pangkat']),
				golongan: cleanNip(row['Gol'] ?? row['Golongan']),
				jabatan: cleanStr(row['Mapel'] ?? row['Jabatan'])
			});
		}

		if (teacherRows.length > 0) {
			await db.insert(teachers).values(teacherRows);
			console.log(`   Berhasil menambahkan ${teacherRows.length} data guru dari Excel.`);
		}
	} else {
		console.log('   Data guru sudah ada, melewati proses insert.');
	}

	const existingSummaries = await db
		.select({ id: studyGroupSummaries.id })
		.from(studyGroupSummaries)
		.limit(1);

	if (existingSummaries.length === 0 && sheet2) {
		const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet2, { defval: '' });
		const summaryRows: Array<typeof studyGroupSummaries.$inferInsert> = [];
		const programCodes = ['TKJ', 'DKV', 'ULP', 'AKL', 'MPLB'];

		for (const row of rows) {
			const tingkat = cleanStr(row['Tingkat']);
			if (!tingkat) continue;

			for (const kode of programCodes) {
				const studyProgramId = programByCode.get(kode);
				if (!studyProgramId) continue;

				const jumlahRombel = Number(row[kode] ?? 0);
				summaryRows.push({
					studyProgramId,
					tingkat,
					jumlahRombel: Number.isFinite(jumlahRombel) ? jumlahRombel : 0,
					jumlahMurid: 0,
					tahunAjaran: '2025/2026'
				});
			}
		}

		if (summaryRows.length > 0) {
			await db.insert(studyGroupSummaries).values(summaryRows);
			console.log(
				`   Berhasil menambahkan ${summaryRows.length} data rangkuman rombongan belajar dari Excel.`
			);
		}
	} else {
		console.log('   Data rombongan belajar sudah ada, melewati proses insert.');
	}
}

if (import.meta.main || process.argv[1]?.endsWith('rombongan-belajar.ts')) {
	const { pool, db } = createSeedClient();
	try {
		await seedRombonganBelajar(db);
		console.log('=== Seeder Data Master selesai ===');
	} catch (err) {
		console.error('Error saat menjalankan seeder Data Master:', err);
		process.exit(1);
	} finally {
		await pool.end();
	}
}
