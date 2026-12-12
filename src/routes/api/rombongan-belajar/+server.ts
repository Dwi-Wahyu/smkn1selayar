import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '#lib/server/db/index.js';
import { teachers, students, studyPrograms } from '#lib/server/db/schema.js';
import { and, asc, count, eq, isNull, like, or, type SQL } from 'drizzle-orm';
import { PAGE_LIMIT_OPTIONS } from '#lib/utils/rombongan-belajar.js';

export const GET: RequestHandler = async ({ url }) => {
	const mode = url.searchParams.get('mode');

	if (mode === 'landing') {
		const [teachersList, studentsList] = await Promise.all([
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
				.orderBy(asc(teachers.nama)),
			db
				.select({
					id: students.id,
					nama: students.nama,
					studyProgramId: students.studyProgramId,
					programNama: studyPrograms.nama,
					programKode: studyPrograms.kode,
					kelas: students.kelas,
					jenisKelamin: students.jenisKelamin,
					tahunAjaran: students.tahunAjaran
				})
				.from(students)
				.leftJoin(studyPrograms, eq(students.studyProgramId, studyPrograms.id))
				.orderBy(asc(students.kelas), asc(students.nama))
		]);

		return json({
			teachers: teachersList,
			students: studentsList
		});
	}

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

		return json({
			tab,
			page,
			limit,
			total,
			totalPages: Math.max(1, Math.ceil(total / limit)),
			teachers: rows,
			students: []
		});
	}

	const conditions: SQL[] = [];
	if (search) {
		const q = `%${search}%`;
		conditions.push(or(like(students.nama, q), like(students.kelas, q))!);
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

	return json({
		tab,
		page,
		limit,
		total,
		totalPages: Math.max(1, Math.ceil(total / limit)),
		teachers: [],
		students: rows
	});
};
