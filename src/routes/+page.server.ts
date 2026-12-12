import { db } from '#lib/server/db/index.js';
import {
	schoolProfile,
	schoolContacts,
	newsArticles,
	newsCategories,
	studyPrograms,
	galleryItems,
	partners
} from '#lib/server/db/schema.js';
import { eq, desc, asc } from 'drizzle-orm';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async () => {
	try {
		const [
			profileList,
			contactsList,
			newsList,
			categoriesList,
			programsList,
			galleryList,
			partnersList
		] = await Promise.all([
			db.select().from(schoolProfile).limit(1),
			db.select().from(schoolContacts).limit(1),
			db
				.select({
					id: newsArticles.id,
					judul: newsArticles.judul,
					slug: newsArticles.slug,
					ringkasan: newsArticles.ringkasan,
					thumbnail: newsArticles.thumbnail,
					isFeatured: newsArticles.isFeatured,
					viewsCount: newsArticles.viewsCount,
					publishedAt: newsArticles.publishedAt,
					categoryId: newsArticles.categoryId,
					kategoriNama: newsCategories.nama,
					kategoriSlug: newsCategories.slug
				})
				.from(newsArticles)
				.leftJoin(newsCategories, eq(newsArticles.categoryId, newsCategories.id))
				.where(eq(newsArticles.status, 'published'))
				.orderBy(desc(newsArticles.isFeatured), desc(newsArticles.publishedAt))
				.limit(6),
			db.select().from(newsCategories).orderBy(asc(newsCategories.nama)),
			db
				.select()
				.from(studyPrograms)
				.where(eq(studyPrograms.statusAktif, true))
				.orderBy(asc(studyPrograms.urutan)),
			db
				.select()
				.from(galleryItems)
				.orderBy(asc(galleryItems.urutan), desc(galleryItems.id))
				.limit(12),
			db
				.select()
				.from(partners)
				.where(eq(partners.statusAktif, true))
				.orderBy(asc(partners.urutan))
		]);

		return {
			profile: profileList[0] || null,
			contacts: contactsList[0] || null,
			news: newsList,
			categories: categoriesList,
			programs: programsList,
			gallery: galleryList,
			partners: partnersList
		};
	} catch (error) {
		console.error('Error saat memuat data landing page dari database:', error);

		return {
			profile: null,
			contacts: null,
			news: [],
			categories: [],
			programs: [],
			gallery: [],
			partners: []
		};
	}
};