import { fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types.js';
import { db } from '#lib/server/db/index.js';
import { teachers, students, studyPrograms } from '#lib/server/db/schema.js';
import { teacherSchema, studentSchema } from '#lib/schemas/school.js';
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
	const tab = url.searchParams.get('tab') === 'murid' ? 'murid' : 'guru';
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
			students: []
		};
	}

	const conditions: SQL[] = [];
	if (search) {
		const q = `%${search}%`;
		conditions.push(
			or(like(students.nama, q), like(students.nisn, q), like(students.kelas, q))!
		);
	}
	if (programFilter && Number(programFilter) > 0) {
		conditions.push(eq(students.studyProgramId, Number(programFilter)));
	}

	const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

	const [totalResult, rows] = await Promise.all([
		db.select({ total: count() }).from(students).where(whereClause),
		db
			.select({
				id: students.id,
				nama: students.nama,
				nisn: students.nisn,
				studyProgramId: students.studyProgramId,
				programNama: studyPrograms.nama,
				programKode: studyPrograms.kode,
				kelas: students.kelas,
				jenisKelamin: students.jenisKelamin,
				tahunAjaran: students.tahunAjaran
			})
			.from(students)
			.leftJoin(studyPrograms, eq(students.studyProgramId, studyPrograms.id))
			.where(whereClause)
			.orderBy(asc(students.kelas), asc(students.nama))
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
		students: rows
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

	saveStudent: async ({ request }) => {
		const fd = await request.formData();
		const id = Number(fd.get('id') ?? 0);

		const rawData = {
			nama: (fd.get('nama')?.toString() ?? '').trim(),
			nisn: cleanStr(fd.get('nisn')),
			studyProgramId: Number(fd.get('studyProgramId') ?? 0),
			kelas: (fd.get('kelas')?.toString() ?? '').trim(),
			jenisKelamin: (fd.get('jenisKelamin')?.toString() ?? '').trim() as 'L' | 'P',
			tahunAjaran: cleanStr(fd.get('tahunAjaran'))
		};

		try {
			await studentSchema.validate(rawData, { abortEarly: false });
		} catch (validationErr) {
			return fail(400, {
				errors: extractYupErrors(validationErr as ValidationError),
				message: 'Mohon periksa kembali isian data murid.'
			});
		}

		try {
			if (id > 0) {
				await db
					.update(students)
					.set({ ...rawData, updatedAt: new Date() })
					.where(eq(students.id, id));
				return { success: true, message: 'Data murid berhasil diperbarui.' };
			}

			await db.insert(students).values(rawData);
			return { success: true, message: 'Data murid berhasil ditambahkan.' };
		} catch (err: any) {
			if (err?.code === 'ER_DUP_ENTRY') {
				return fail(400, {
					errors: { nisn: 'NISN sudah terdaftar pada data murid lain.' },
					message: 'NISN sudah terdaftar pada data murid lain.'
				});
			}
			console.error('Error saveStudent:', err);
			return fail(500, { message: 'Gagal menyimpan data murid.' });
		}
	},

	deleteStudent: async ({ request }) => {
		const fd = await request.formData();
		const id = Number(fd.get('id') ?? 0);
		if (!id) return fail(400, { message: 'ID murid tidak valid.' });

		try {
			await db.delete(students).where(eq(students.id, id));
			return { success: true, message: 'Data murid berhasil dihapus.' };
		} catch (err) {
			console.error('Error deleteStudent:', err);
			return fail(500, { message: 'Gagal menghapus data murid.' });
		}
	}
};