import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import * as XLSX from 'xlsx';
import { db } from '#lib/server/db/index.js';
import { teachers, students, studyPrograms } from '#lib/server/db/schema.js';
import { asc, eq } from 'drizzle-orm';
import { formatJenisKelamin, parseJenisKelamin } from '#lib/utils/rombongan-belajar.js';

function cleanStr(val: unknown): string | null {
	const s = String(val ?? '').trim();
	return s.length > 0 ? s : null;
}

export const GET: RequestHandler = async ({ url, locals }) => {
	if (!locals.user) {
		throw error(401, 'Tidak memiliki akses.');
	}

	const type = url.searchParams.get('type') === 'murid' ? 'murid' : 'guru';
	const mode = url.searchParams.get('mode') === 'template' ? 'template' : 'export';

	const wb = XLSX.utils.book_new();
	const programs = await db.select().from(studyPrograms).orderBy(asc(studyPrograms.urutan));

	if (type === 'guru') {
		let rows: Record<string, string | number>[] = [];

		if (mode === 'template') {
			rows = [
				{
					'Nama Lengkap': 'Contoh: Drs. Ahmad Fauzi, M.Pd.',
					NIP: '197504122005011002',
					'Kode Program Keahlian': programs[0]?.kode ?? '',
					Pangkat: 'Pembina',
					Golongan: 'IV/a',
					Jabatan: 'Guru Ahli Madya'
				},
				{
					'Nama Lengkap': 'Contoh: Siti Rahmawati, S.Pd.',
					NIP: '',
					'Kode Program Keahlian': '',
					Pangkat: '',
					Golongan: '',
					Jabatan: 'Guru Mata Pelajaran Umum'
				}
			];
		} else {
			const data = await db
				.select({
					nama: teachers.nama,
					nip: teachers.nip,
					kodeProgram: studyPrograms.kode,
					namaProgram: studyPrograms.nama,
					pangkat: teachers.pangkat,
					golongan: teachers.golongan,
					jabatan: teachers.jabatan
				})
				.from(teachers)
				.leftJoin(studyPrograms, eq(teachers.studyProgramId, studyPrograms.id))
				.orderBy(asc(teachers.nama));

			rows = data.map((item, idx) => ({
				No: idx + 1,
				'Nama Lengkap': item.nama,
				NIP: item.nip ?? '',
				'Kode Program Keahlian': item.kodeProgram ?? '',
				'Program Keahlian': item.namaProgram ?? 'Umum',
				Pangkat: item.pangkat ?? '',
				Golongan: item.golongan ?? '',
				Jabatan: item.jabatan ?? ''
			}));
		}

		const ws = XLSX.utils.json_to_sheet(rows);
		XLSX.utils.book_append_sheet(wb, ws, 'Data Guru');
	} else {
		let rows: Record<string, string | number>[] = [];

		if (mode === 'template') {
			rows = [
				{
					'Nama Lengkap': 'Contoh: Andi Muhammad Yusuf',
					NISN: '0081234567',
					'Kode Program Keahlian': programs[0]?.kode ?? 'TKJ',
					Kelas: `X ${programs[0]?.kode ?? 'TKJ'} 1`,
					'Jenis Kelamin': 'L',
					'Tahun Ajaran': '2025/2026'
				}
			];
		} else {
			const data = await db
				.select({
					nama: students.nama,
					nisn: students.nisn,
					kodeProgram: studyPrograms.kode,
					namaProgram: studyPrograms.nama,
					kelas: students.kelas,
					jenisKelamin: students.jenisKelamin,
					tahunAjaran: students.tahunAjaran
				})
				.from(students)
				.leftJoin(studyPrograms, eq(students.studyProgramId, studyPrograms.id))
				.orderBy(asc(students.kelas), asc(students.nama));

			rows = data.map((item, idx) => ({
				No: idx + 1,
				'Nama Lengkap': item.nama,
				NISN: item.nisn ?? '',
				'Kode Program Keahlian': item.kodeProgram ?? '',
				'Program Keahlian': item.namaProgram ?? '',
				Kelas: item.kelas,
				'Jenis Kelamin': formatJenisKelamin(item.jenisKelamin),
				'Tahun Ajaran': item.tahunAjaran ?? ''
			}));
		}

		const ws = XLSX.utils.json_to_sheet(rows);
		XLSX.utils.book_append_sheet(wb, ws, 'Data Murid');
	}

	const refSheet = XLSX.utils.json_to_sheet(
		programs.map((p) => ({
			'Kode Program Keahlian': p.kode,
			'Nama Program Keahlian': p.nama
		}))
	);
	XLSX.utils.book_append_sheet(wb, refSheet, 'Referensi Program Keahlian');

	const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
	const filename = `${mode}-${type}-${new Date().toISOString().slice(0, 10)}.xlsx`;

	return new Response(buffer, {
		headers: {
			'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`
		}
	});
};

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		throw error(401, 'Tidak memiliki akses.');
	}

	const formData = await request.formData();
	const type = formData.get('type') === 'murid' ? 'murid' : 'guru';
	const file = formData.get('file');

	if (!(file instanceof File)) {
		return json({ success: false, message: 'File Excel tidak ditemukan.' }, { status: 400 });
	}

	try {
		const arrayBuffer = await file.arrayBuffer();
		const wb = XLSX.read(arrayBuffer, { type: 'array' });
		const firstSheetName = wb.SheetNames[0];
		if (!firstSheetName) {
			return json({ success: false, message: 'Sheet Excel kosong.' }, { status: 400 });
		}

		const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[firstSheetName], {
			defval: ''
		});

		if (rows.length === 0) {
			return json({ success: false, message: 'Tidak ada baris data pada file Excel.' }, { status: 400 });
		}

		const programs = await db.select().from(studyPrograms);
		const programByCode = new Map(programs.map((p) => [p.kode.toLowerCase(), p.id]));
		const programByName = new Map(programs.map((p) => [p.nama.toLowerCase(), p.id]));

		const resolveProgramId = (rawCode: unknown, rawName?: unknown): number | null => {
			const code = cleanStr(rawCode)?.toLowerCase();
			if (code && programByCode.has(code)) return programByCode.get(code)!;
			const name = cleanStr(rawName)?.toLowerCase();
			if (name && programByName.has(name)) return programByName.get(name)!;
			return null;
		};

		let inserted = 0;
		let updated = 0;
		let skipped = 0;
		const errors: string[] = [];

		if (type === 'guru') {
			for (let i = 0; i < rows.length; i++) {
				const row = rows[i];
				const rowNum = i + 2;
				const nama = cleanStr(row['Nama Lengkap'] ?? row['Nama'] ?? row['nama']);
				if (!nama) {
					skipped++;
					errors.push(`Baris ${rowNum}: Nama Lengkap wajib diisi.`);
					continue;
				}

				const nip = cleanStr(row['NIP'] ?? row['nip']);
				const studyProgramId = resolveProgramId(
					row['Kode Program Keahlian'] ?? row['kode_program'],
					row['Program Keahlian'] ?? row['program_keahlian']
				);
				const pangkat = cleanStr(row['Pangkat'] ?? row['pangkat']);
				const golongan = cleanStr(row['Golongan'] ?? row['golongan']);
				const jabatan = cleanStr(row['Jabatan'] ?? row['jabatan']);

				if (nip) {
					const existing = await db
						.select({ id: teachers.id })
						.from(teachers)
						.where(eq(teachers.nip, nip))
						.limit(1);

					if (existing.length > 0) {
						await db
							.update(teachers)
							.set({ nama, studyProgramId, pangkat, golongan, jabatan })
							.where(eq(teachers.id, existing[0].id));
						updated++;
						continue;
					}
				}

				await db.insert(teachers).values({
					nama,
					nip,
					studyProgramId,
					pangkat,
					golongan,
					jabatan
				});
				inserted++;
			}
		} else {
			for (let i = 0; i < rows.length; i++) {
				const row = rows[i];
				const rowNum = i + 2;
				const nama = cleanStr(row['Nama Lengkap'] ?? row['Nama'] ?? row['nama']);
				const kelas = cleanStr(row['Kelas'] ?? row['kelas']);
				const jk = parseJenisKelamin(row['Jenis Kelamin'] ?? row['jenis_kelamin']);
				const studyProgramId = resolveProgramId(
					row['Kode Program Keahlian'] ?? row['kode_program'],
					row['Program Keahlian'] ?? row['program_keahlian']
				);

				if (!nama || !kelas || !jk || !studyProgramId) {
					skipped++;
					errors.push(
						`Baris ${rowNum}: Nama Lengkap, Kode Program Keahlian valid, Kelas, dan Jenis Kelamin (L/P) wajib diisi.`
					);
					continue;
				}

				const nisn = cleanStr(row['NISN'] ?? row['nisn']);
				const tahunAjaran = cleanStr(row['Tahun Ajaran'] ?? row['tahun_ajaran']);

				if (nisn) {
					const existing = await db
						.select({ id: students.id })
						.from(students)
						.where(eq(students.nisn, nisn))
						.limit(1);

					if (existing.length > 0) {
						await db
							.update(students)
							.set({ nama, studyProgramId, kelas, jenisKelamin: jk, tahunAjaran })
							.where(eq(students.id, existing[0].id));
						updated++;
						continue;
					}
				}

				await db.insert(students).values({
					nama,
					nisn,
					studyProgramId,
					kelas,
					jenisKelamin: jk,
					tahunAjaran
				});
				inserted++;
			}
		}

		return json({
			success: true,
			message: `Import selesai: ${inserted} ditambah, ${updated} diperbarui, ${skipped} dilewati.`,
			summary: { inserted, updated, skipped },
			errors: errors.slice(0, 10)
		});
	} catch (err) {
		console.error('Error import Excel:', err);
		return json({ success: false, message: 'Gagal memproses file Excel.' }, { status: 500 });
	}
};
