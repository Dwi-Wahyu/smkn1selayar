import { fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types.js';
import { db } from '#lib/server/db/index.js';
import { teachers, studyGroupSummaries, studyPrograms } from '#lib/server/db/schema.js';
import { teacherSchema, studyGroupSummarySchema } from '#lib/schemas/school.js';
import { and, asc, count, eq, isNull, like, or, type SQL } from 'drizzle-orm';
import { PAGE_LIMIT_OPTIONS } from '#lib/utils/rombongan-belajar.js';
import type { ValidationError } from 'yup';

function cleanStr(val: FormDataEntryValue | null): string | null {
	const s = String(val ?? '').trim();
	return s.length > 0 ? s : null;
}

function extractYupErrors(err: ValidationError): Record<string, string> {
	const fieldErrors: Record<string, string> = {};
	if (err.inner) {
		for (const issue of err.inner) {
			if (issue.path && !fieldErrors[issue.path]) {
				fieldErrors[issue.path] = issue.message;
			}
		}
	}
	return fieldErrors;
}

export const load: PageServerLoad = async ({ url }) => {
	const rawTab = url.searchParams.get('tab');
	const tab = rawTab === 'rombel' || rawTab === 'murid' ? 'rombel' : 'guru';
	const search = (url.searchParams.get('q') ?? '').trim();
	const programFilter = (url.searchParams.get('program') ?? '').trim();
	const rawLimit = Number(url.searchParams.get('limit') ?? 10);
	const limit = PAGE_LIMIT_OPTIONS.includes(rawLimit as (typeof PAGE_LIMIT_OPTIONS)[number])
		? rawLimit
		: 10;
	const rawPage = Number(url.searchParams.get('page') ?? 1);
	const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
	const offset = (page - 1) * limit;

	const programs = await db.select().from(studyPrograms).orderBy(asc(studyPrograms.urutan));

	if (tab === 'guru') {
		const conditions: SQL[] = [];
		if (search) {
			const q = `%${search}%`;
			conditions.push(
				or(
					like(teachers.nama, q),
					like(teachers.nip, q),
					like(teachers.jabatan, q),
					like(teachers.pangkat, q)
				)!
			);
		}
		if (programFilter === 'umum') {
			conditions.push(isNull(teachers.studyProgramId));
		} else if (programFilter && Number(programFilter) > 0) {
			conditions.push(eq(teachers.studyProgramId, Number(programFilter)));
		}

		const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

		const [totalResult, rows] = await Promise.all([
			db.select({ total: count() }).from(teachers).where(whereClause),
			db
				.select({
					id: teachers.id,
					nama: teachers.nama,
					nip: teachers.nip,
					studyProgramId: teachers.studyProgramId,
					programNama: studyPrograms.nama,
					programKode: studyPrograms.kode,
					pangkat: teachers.pangkat,
					golongan: teachers.golongan,
					jabatan: teachers.jabatan
				})
				.from(teachers)
				.leftJoin(studyPrograms, eq(teachers.studyProgramId, studyPrograms.id))
				.where(whereClause)
				.orderBy(asc(teachers.nama))
				.limit(limit)
				.offset(offset)
		]);

		const total = totalResult[0]?.total ?? 0;

		return {
			tab,
			search,
			programFilter,
			page,
			limit,
			total,
			totalPages: Math.max(1, Math.ceil(total / limit)),
			programs,
			teachers: rows,
			rombelSummaries: []
		};
	}

	const conditions: SQL[] = [];
	if (search) {
		const q = `%${search}%`;
		conditions.push(
			or(
				like(studyPrograms.nama, q),
				like(studyPrograms.kode, q),
				like(studyGroupSummaries.tingkat, q),
				like(studyGroupSummaries.tahunAjaran, q)
			)!
		);
	}
	if (programFilter && Number(programFilter) > 0) {
		conditions.push(eq(studyGroupSummaries.studyProgramId, Number(programFilter)));
	}

	const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

	const [totalResult, rows] = await Promise.all([
		db
			.select({ total: count() })
			.from(studyGroupSummaries)
			.leftJoin(studyPrograms, eq(studyGroupSummaries.studyProgramId, studyPrograms.id))
			.where(whereClause),
		db
			.select({
				id: studyGroupSummaries.id,
				studyProgramId: studyGroupSummaries.studyProgramId,
				programNama: studyPrograms.nama,
				programKode: studyPrograms.kode,
				tingkat: studyGroupSummaries.tingkat,
				jumlahRombel: studyGroupSummaries.jumlahRombel,
				jumlahMurid: studyGroupSummaries.jumlahMurid,
				tahunAjaran: studyGroupSummaries.tahunAjaran
			})
			.from(studyGroupSummaries)
			.leftJoin(studyPrograms, eq(studyGroupSummaries.studyProgramId, studyPrograms.id))
			.where(whereClause)
			.orderBy(asc(studyGroupSummaries.tingkat), asc(studyPrograms.urutan))
			.limit(limit)
			.offset(offset)
	]);

	const total = totalResult[0]?.total ?? 0;

	return {
		tab,
		search,
		programFilter,
		page,
		limit,
		total,
		totalPages: Math.max(1, Math.ceil(total / limit)),
		programs,
		teachers: [],
		rombelSummaries: rows
	};
};

export const actions: Actions = {
	saveTeacher: async ({ request }) => {
		const fd = await request.formData();
		const id = Number(fd.get('id') ?? 0);
		const rawProgramId = cleanStr(fd.get('studyProgramId'));

		const rawData = {
			nama: (fd.get('nama')?.toString() ?? '').trim(),
			nip: cleanStr(fd.get('nip')),
			studyProgramId: rawProgramId ? Number(rawProgramId) : null,
			pangkat: cleanStr(fd.get('pangkat')),
			golongan: cleanStr(fd.get('golongan')),
			jabatan: cleanStr(fd.get('jabatan'))
		};

		try {
			await teacherSchema.validate(rawData, { abortEarly: false });
		} catch (validationErr) {
			return fail(400, {
				errors: extractYupErrors(validationErr as ValidationError),
				message: 'Mohon periksa kembali isian data guru.'
			});
		}

		try {
			if (id > 0) {
				await db
					.update(teachers)
					.set({ ...rawData, updatedAt: new Date() })
					.where(eq(teachers.id, id));
				return { success: true, message: 'Data guru berhasil diperbarui.' };
			}

			await db.insert(teachers).values(rawData);
			return { success: true, message: 'Data guru berhasil ditambahkan.' };
		} catch (err: any) {
			if (err?.code === 'ER_DUP_ENTRY') {
				return fail(400, {
					errors: { nip: 'NIP sudah terdaftar pada data guru lain.' },
					message: 'NIP sudah terdaftar pada data guru lain.'
				});
			}
			console.error('Error saveTeacher:', err);
			return fail(500, { message: 'Gagal menyimpan data guru.' });
		}
	},

	deleteTeacher: async ({ request }) => {
		const fd = await request.formData();
		const id = Number(fd.get('id') ?? 0);
		if (!id) return fail(400, { message: 'ID guru tidak valid.' });

		try {
			await db.delete(teachers).where(eq(teachers.id, id));
			return { success: true, message: 'Data guru berhasil dihapus.' };
		} catch (err) {
			console.error('Error deleteTeacher:', err);
			return fail(500, { message: 'Gagal menghapus data guru.' });
		}
	},

	saveRombel: async ({ request }) => {
		const fd = await request.formData();
		const id = Number(fd.get('id') ?? 0);

		const rawData = {
			studyProgramId: Number(fd.get('studyProgramId') ?? 0),
			tingkat: (fd.get('tingkat')?.toString() ?? '').trim(),
			jumlahRombel: Number(fd.get('jumlahRombel') ?? 0),
			jumlahMurid: Number(fd.get('jumlahMurid') ?? 0),
			tahunAjaran: cleanStr(fd.get('tahunAjaran'))
		};

		try {
			await studyGroupSummarySchema.validate(rawData, { abortEarly: false });
		} catch (validationErr) {
			return fail(400, {
				errors: extractYupErrors(validationErr as ValidationError),
				message: 'Mohon periksa kembali isian data rombongan belajar.'
			});
		}

		try {
			if (id > 0) {
				await db
					.update(studyGroupSummaries)
					.set({ ...rawData, updatedAt: new Date() })
					.where(eq(studyGroupSummaries.id, id));
				return { success: true, message: 'Data rombongan belajar berhasil diperbarui.' };
			}

			await db.insert(studyGroupSummaries).values(rawData);
			return { success: true, message: 'Data rombongan belajar berhasil ditambahkan.' };
		} catch (err) {
			console.error('Error saveRombel:', err);
			return fail(500, { message: 'Gagal menyimpan data rombongan belajar.' });
		}
	},

	deleteRombel: async ({ request }) => {
		const fd = await request.formData();
		const id = Number(fd.get('id') ?? 0);
		if (!id) return fail(400, { message: 'ID rombongan belajar tidak valid.' });

		try {
			await db.delete(studyGroupSummaries).where(eq(studyGroupSummaries.id, id));
			return { success: true, message: 'Data rombongan belajar berhasil dihapus.' };
		} catch (err) {
			console.error('Error deleteRombel:', err);
			return fail(500, { message: 'Gagal menghapus data rombongan belajar.' });
		}
	}
};