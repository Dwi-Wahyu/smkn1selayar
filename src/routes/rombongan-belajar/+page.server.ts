import type { PageServerLoad } from './$types.js';
import { db } from '#lib/server/db/index.js';
import { schoolProfile, schoolContacts, studyPrograms } from '#lib/server/db/schema.js';
import { asc, eq } from 'drizzle-orm';

export const load: PageServerLoad = async () => {
	const [profileList, contactsList, programs] = await Promise.all([
		db.select().from(schoolProfile).limit(1),
		db.select().from(schoolContacts).limit(1),
		db
			.select()
			.from(studyPrograms)
			.where(eq(studyPrograms.statusAktif, true))
			.orderBy(asc(studyPrograms.urutan))
	]);

	return {
		profile: profileList[0] ?? null,
		contacts: contactsList[0] ?? null,
		programs
	};
};