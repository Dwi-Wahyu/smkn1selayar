import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import * as XLSX from 'xlsx';
import { db } from '#lib/server/db/index.js';
import { teachers, studyGroupSummaries, studyPrograms } from '#lib/server/db/schema.js';
import { and, asc, eq } from 'drizzle-orm';

function cleanStr(val: unknown): string | null {
	const s = String(val ?? '').trim();
	return s.length > 0 ? s : null;
}

function cleanNipOrDash(val: unknown): string | null {
	const s = cleanStr(val);
	if (!s || s === '-') return null;
	return s;
}

export const GET: RequestHandler = async ({ url, locals }) => {
	if (!locals.user) {
		throw error(401, 'Tidak memiliki akses.');
	}

	const rawType = url.searchParams.get('type');
	const type = rawType === 'rombel' || rawType === 'murid' ? 'rombel' : 'guru';
	const mode = url.searchParams.get('mode') === 'template' ? 'template' : 'export';

	const wb = XLSX.utils.book_new();
	const programs = await db.select().from(studyPrograms).orderBy(asc(studyPrograms.urutan));

	if (type === 'guru') {
		let rows: Record<string, string | number>[] = [];

		if (mode === 'template') {
			rows = [
				{
					No: 1,
					Nama: 'Contoh: Drs. Ahmad Fauzi, M.Pd.',
					'NIP/NPPPK': '19750412 200501 1 002',
					'Program Keahlian': programs[0]?.kode ?? 'TKJ',
					Pangkat: 'Pembina',
					Gol: 'IV/a',
					Mapel: `Produktif ${programs[0]?.kode ?? 'TKJ'}`
				},
				{
					No: 2,
					Nama: 'Contoh: Siti Rahmawati, S.Pd.',
					'NIP/NPPPK': '',
					'Program Keahlian': 'Umum',
					Pangkat: 'Ahli Pertama',
					Gol: 'IX',
					Mapel: 'Bahasa Indonesia'
				}
			];
		} else {
			const data = await db
				.select({
					nama: teachers.nama,
					nip: teachers.nip,
					kodeProgram: studyPrograms.kode,
					pangkat: teachers.pangkat,
					golongan: teachers.golongan,
					jabatan: teachers.jabatan
				})
				.from(teachers)
				.leftJoin(studyPrograms, eq(teachers.studyProgramId, studyPrograms.id))
				.orderBy(asc(teachers.nama));

			rows = data.map((item, idx) => ({
				No: idx + 1,
				Nama: item.nama,
				'NIP/NPPPK': item.nip ?? '',
				'Program Keahlian': item.kodeProgram ?? 'Umum',
				Pangkat: item.pangkat ?? '',
				Gol: item.golongan ?? '',
				Mapel: item.jabatan ?? ''
			}));
		}

		const ws = XLSX.utils.json_to_sheet(rows);
		XLSX.utils.book_append_sheet(wb, ws, 'Data Guru');
	} else {
		let rows: Record<string, string | number>[] = [];

		if (mode === 'template') {
			rows = [
				{
					No: 1,
					'Kode Program Keahlian': programs[0]?.kode ?? 'TKJ',
					'Program Keahlian': programs[0]?.nama ?? 'Teknik Komputer dan Jaringan',
					Tingkat: '10',
					'Jumlah Rombel': 2,
					'Jumlah Murid': 64,
					'Tahun Ajaran': '2025/2026'
				}
			];
		} else {
			const data = await db
				.select({
					kodeProgram: studyPrograms.kode,
					namaProgram: studyPrograms.nama,
					tingkat: studyGroupSummaries.tingkat,
					jumlahRombel: studyGroupSummaries.jumlahRombel,
					jumlahMurid: studyGroupSummaries.jumlahMurid,
					tahunAjaran: studyGroupSummaries.tahunAjaran
				})
				.from(studyGroupSummaries)
				.leftJoin(studyPrograms, eq(studyGroupSummaries.studyProgramId, studyPrograms.id))
				.orderBy(asc(studyGroupSummaries.tingkat), asc(studyPrograms.urutan));

			rows = data.map((item, idx) => ({
				No: idx + 1,
				'Kode Program Keahlian': item.kodeProgram ?? '',
				'Program Keahlian': item.namaProgram ?? '',
				Tingkat: item.tingkat,
				'Jumlah Rombel': item.jumlahRombel,
				'Jumlah Murid': item.jumlahMurid,
				'Tahun Ajaran': item.tahunAjaran ?? ''
			}));
		}

		const ws = XLSX.utils.json_to_sheet(rows);
		XLSX.utils.book_append_sheet(wb, ws, 'Rombongan Belajar');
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
	const rawType = formData.get('type');
	const type = rawType === 'rombel' || rawType === 'murid' ? 'rombel' : 'guru';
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
			return json(
				{ success: false, message: 'Tidak ada baris data pada file Excel.' },
				{ status: 400 }
			);
		}

		const programs = await db.select().from(studyPrograms);
		const programByCode = new Map(programs.map((p) => [p.kode.trim().toLowerCase(), p.id]));
		const programByName = new Map(programs.map((p) => [p.nama.trim().toLowerCase(), p.id]));

		const resolveProgramId = (rawCode: unknown, rawName?: unknown): number | null => {
			const code = cleanStr(rawCode)?.toLowerCase();
			if (code && code !== 'umum' && programByCode.has(code)) return programByCode.get(code)!;
			const name = cleanStr(rawName)?.toLowerCase();
			if (name && name !== 'umum') {
				if (programByCode.has(name)) return programByCode.get(name)!;
				if (programByName.has(name)) return programByName.get(name)!;
			}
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
				const nama = cleanStr(row['Nama'] ?? row['Nama Lengkap'] ?? row['nama']);
				if (!nama) {
					skipped++;
					errors.push(`Baris ${rowNum}: Nama wajib diisi.`);
					continue;
				}

				const nip = cleanNipOrDash(row['NIP/NPPPK'] ?? row['NIP'] ?? row['nip']);
				const studyProgramId = resolveProgramId(
					row['Kode Program Keahlian'] ?? row['kode_program'],
					row['Program Keahlian'] ?? row['program_keahlian']
				);
				const pangkat = cleanStr(row['Pangkat'] ?? row['pangkat']);
				const golongan = cleanNipOrDash(row['Gol'] ?? row['Golongan'] ?? row['golongan']);
				const jabatan = cleanStr(row['Mapel'] ?? row['Jabatan'] ?? row['jabatan']);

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
				const studyProgramId = resolveProgramId(
					row['Kode Program Keahlian'] ?? row['kode_program'],
					row['Program Keahlian'] ?? row['program_keahlian']
				);
				const tingkat = cleanStr(row['Tingkat'] ?? row['tingkat']);
				const jumlahRombel = Number(row['Jumlah Rombel'] ?? row['jumlah_rombel'] ?? 0);
				const jumlahMurid = Number(row['Jumlah Murid'] ?? row['jumlah_murid'] ?? 0);
				const tahunAjaran = cleanStr(row['Tahun Ajaran'] ?? row['tahun_ajaran']);

				if (!studyProgramId || !tingkat) {
					skipped++;
					errors.push(
						`Baris ${rowNum}: Kode/Nama Program Keahlian valid dan Tingkat wajib diisi.`
					);
					continue;
				}

				const existing = await db
					.select({ id: studyGroupSummaries.id })
					.from(studyGroupSummaries)
					.where(
						and(
							eq(studyGroupSummaries.studyProgramId, studyProgramId),
							eq(studyGroupSummaries.tingkat, tingkat)
						)
					)
					.limit(1);

				const payload = {
					studyProgramId,
					tingkat,
					jumlahRombel: Number.isFinite(jumlahRombel) ? Math.max(0, Math.floor(jumlahRombel)) : 0,
					jumlahMurid: Number.isFinite(jumlahMurid) ? Math.max(0, Math.floor(jumlahMurid)) : 0,
					tahunAjaran
				};

				if (existing.length > 0) {
					await db
						.update(studyGroupSummaries)
						.set(payload)
						.where(eq(studyGroupSummaries.id, existing[0].id));
					updated++;
				} else {
					await db.insert(studyGroupSummaries).values(payload);
					inserted++;
				}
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
