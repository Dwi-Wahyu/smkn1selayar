import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types.js';
import { auth } from '#lib/server/auth.js';
import { db } from '#lib/server/db/index.js';
import * as schema from '#lib/server/db/schema.js';
import { eq, desc, sql } from 'drizzle-orm';

export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) {
		return redirect(302, '/login');
	}

	// 1. Metrik Berita
	const [articlesCount] = await db
		.select({ count: sql<number>`count(*)` })
		.from(schema.newsArticles);

	const [publishedArticlesCount] = await db
		.select({ count: sql<number>`count(*)` })
		.from(schema.newsArticles)
		.where(eq(schema.newsArticles.status, 'published'));

	const [draftArticlesCount] = await db
		.select({ count: sql<number>`count(*)` })
		.from(schema.newsArticles)
		.where(eq(schema.newsArticles.status, 'draft'));

	// 2. Metrik Program Keahlian
	const [programsCount] = await db
		.select({ count: sql<number>`count(*)` })
		.from(schema.studyPrograms);

	// 3. Metrik Mitra DU/DI
	const [partnersCount] = await db
		.select({ count: sql<number>`count(*)` })
		.from(schema.partners);

	// 4. Metrik Galeri Kegiatan
	const [galleryCount] = await db
		.select({ count: sql<number>`count(*)` })
		.from(schema.galleryItems);

	// 5. Status Profil & Kontak
	const profile = await db.select().from(schema.schoolProfile).limit(1);
	const contact = await db.select().from(schema.schoolContacts).limit(1);

	// 6. 5 Berita Terbaru
	const recentArticles = await db
		.select({
			id: schema.newsArticles.id,
			judul: schema.newsArticles.judul,
			slug: schema.newsArticles.slug,
			thumbnail: schema.newsArticles.thumbnail,
			status: schema.newsArticles.status,
			isFeatured: schema.newsArticles.isFeatured,
			viewsCount: schema.newsArticles.viewsCount,
			createdAt: schema.newsArticles.createdAt,
			categoryName: schema.newsCategories.nama
		})
		.from(schema.newsArticles)
		.leftJoin(schema.newsCategories, eq(schema.newsArticles.categoryId, schema.newsCategories.id))
		.orderBy(desc(schema.newsArticles.createdAt))
		.limit(5);

	return {
		user: event.locals.user,
		metrics: {
			totalArticles: Number(articlesCount?.count || 0),
			publishedArticles: Number(publishedArticlesCount?.count || 0),
			draftArticles: Number(draftArticlesCount?.count || 0),
			totalPrograms: Number(programsCount?.count || 0),
			totalPartners: Number(partnersCount?.count || 0),
			totalGallery: Number(galleryCount?.count || 0),
			hasProfile: profile.length > 0,
			hasContact: contact.length > 0
		},
		recentArticles
	};
};

export const actions: Actions = {
	signOut: async (event) => {
		await auth.api.signOut({
			headers: event.request.headers
		});
		return redirect(302, '/login');
	}
};
