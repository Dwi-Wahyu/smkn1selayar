import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '#lib/server/db/index.js';
import { teachers, studyGroupSummaries, studyPrograms } from '#lib/server/db/schema.js';
import { and, asc, count, eq, isNull, like, or, type SQL } from 'drizzle-orm';
import { PAGE_LIMIT_OPTIONS } from '#lib/utils/rombongan-belajar.js';

export const GET: RequestHandler = async ({ url }) => {
	const mode = url.searchParams.get('mode');

	if (mode === 'landing') {
		const [teachersList, rombelList] = await Promise.all([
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
				.orderBy(asc(studyGroupSummaries.tingkat), asc(studyPrograms.urutan))
		]);

		return json({
			teachers: teachersList,
			rombelSummaries: rombelList
		});
	}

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
			rombelSummaries: []
		});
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

	return json({
		tab,
		page,
		limit,
		total,
		totalPages: Math.max(1, Math.ceil(total / limit)),
		teachers: [],
		rombelSummaries: rows
	});
};
