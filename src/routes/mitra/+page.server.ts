import { db } from '#lib/server/db/index.js';
import { schoolProfile, schoolContacts } from '#lib/server/db/schema.js';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async () => {
	const profile = (await db.select().from(schoolProfile).limit(1))[0] || null;
	const contacts = (await db.select().from(schoolContacts).limit(1))[0] || null;

	return {
		profile,
		contacts
	};
};
