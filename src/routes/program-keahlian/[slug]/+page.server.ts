import { error } from '@sveltejs/kit';
import { db } from '#lib/server/db/index.js';
import { studyPrograms, schoolProfile, schoolContacts } from '#lib/server/db/schema.js';
import { eq, and, ne, asc } from 'drizzle-orm';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async ({ params }) => {
	const { slug } = params;

	// 1. Ambil data program keahlian berdasarkan slug
	const programResult = await db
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
			urutan: studyPrograms.urutan
		})
		.from(studyPrograms)
		.where(and(eq(studyPrograms.slug, slug), eq(studyPrograms.statusAktif, true)))
		.limit(1);

	const program = programResult[0];

	if (!program) {
		throw error(404, {
			message: 'Program keahlian yang Anda tuju tidak ditemukan atau sedang tidak aktif.'
		});
	}

	// 2. Ambil program keahlian lainnya sebagai rekomendasi/eksplorasi
	const otherPrograms = await db
		.select({
			id: studyPrograms.id,
			nama: studyPrograms.nama,
			kode: studyPrograms.kode,
			slug: studyPrograms.slug,
			deskripsiSingkat: studyPrograms.deskripsiSingkat,
			gambarSampul: studyPrograms.gambarSampul
		})
		.from(studyPrograms)
		.where(and(ne(studyPrograms.slug, slug), eq(studyPrograms.statusAktif, true)))
		.orderBy(asc(studyPrograms.urutan))
		.limit(3);

	const profile = (await db.select().from(schoolProfile).limit(1))[0] || null;
	const contacts = (await db.select().from(schoolContacts).limit(1))[0] || null;

	return {
		program,
		otherPrograms,
		profile,
		contacts
	};
};
