import type { PageServerLoad } from './$types.js';
import { db } from '#lib/server/db/index.js';
import {
	schoolProfile,
	schoolContacts,
	studyPrograms,
	studyGroupSummaries
} from '#lib/server/db/schema.js';
import { asc, eq } from 'drizzle-orm';

export const load: PageServerLoad = async () => {
	const [profileList, contactsList, programs, allRombelSummaries] = await Promise.all([
		db.select().from(schoolProfile).limit(1),
		db.select().from(schoolContacts).limit(1),
		db
			.select()
			.from(studyPrograms)
			.where(eq(studyPrograms.statusAktif, true))
			.orderBy(asc(studyPrograms.urutan)),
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

	return {
		profile: profileList[0] ?? null,
		contacts: contactsList[0] ?? null,
		programs,
		allRombelSummaries
	};
};
