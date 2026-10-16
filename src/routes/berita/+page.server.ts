import { db } from '#lib/server/db/index.js';
import { newsCategories, schoolProfile, schoolContacts } from '#lib/server/db/schema.js';
import { asc } from 'drizzle-orm';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async () => {
	const categories = await db
		.select({
			id: newsCategories.id,
			nama: newsCategories.nama,
			slug: newsCategories.slug
		})
		.from(newsCategories)
		.orderBy(asc(newsCategories.nama));

	const profile = (await db.select().from(schoolProfile).limit(1))[0] || null;
	const contacts = (await db.select().from(schoolContacts).limit(1))[0] || null;

	return {
		categories,
		profile,
		contacts
	};
};
