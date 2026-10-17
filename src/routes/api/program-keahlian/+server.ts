import { json, type RequestHandler } from '@sveltejs/kit';
import { db } from '#lib/server/db/index.js';
import { studyPrograms } from '#lib/server/db/schema.js';
import { eq, asc, and, like, or } from 'drizzle-orm';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const searchQuery = url.searchParams.get('q');
		const conditions = [eq(studyPrograms.statusAktif, true)];

		if (searchQuery && searchQuery.trim()) {
			const term = `%${searchQuery.trim()}%`;
			conditions.push(
				or(
					like(studyPrograms.nama, term),
					like(studyPrograms.kode, term),
					like(studyPrograms.deskripsiSingkat, term),
					like(studyPrograms.prospekKarir, term)
				)!
			);
		}

		const programs = await db
			.select({
				id: studyPrograms.id,
				nama: studyPrograms.nama,
				kode: studyPrograms.kode,
				slug: studyPrograms.slug,
				deskripsiSingkat: studyPrograms.deskripsiSingkat,
				deskripsiLengkap: studyPrograms.deskripsiLengkap,
				prospekKarir: studyPrograms.prospekKarir,
				gambarSampul: studyPrograms.gambarSampul,
				icon: studyPrograms.icon,
				urutan: studyPrograms.urutan,
				statusAktif: studyPrograms.statusAktif
			})
			.from(studyPrograms)
			.where(and(...conditions))
			.orderBy(asc(studyPrograms.urutan));

		return json({
			success: true,
			programs
		});
	} catch (err: any) {
		console.error('Error fetching study programs via API:', err);
		return json(
			{
				success: false,
				message: 'Terjadi kesalahan saat mengambil data program keahlian',
				programs: []
			},
			{ status: 500 }
		);
	}
};
