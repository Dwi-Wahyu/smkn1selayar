import { error } from '@sveltejs/kit';
import { db } from '#lib/server/db/index.js';
import {
	newsArticles,
	newsCategories,
	schoolProfile,
	schoolContacts
} from '#lib/server/db/schema.js';
import { eq, and, ne, desc, sql } from 'drizzle-orm';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async ({ params }) => {
	const { slug } = params;

	// 1. Ambil data artikel berita berdasarkan slug
	const articleResult = await db
		.select({
			id: newsArticles.id,
			judul: newsArticles.judul,
			slug: newsArticles.slug,
			ringkasan: newsArticles.ringkasan,
			konten: newsArticles.konten,
			thumbnail: newsArticles.thumbnail,
			isFeatured: newsArticles.isFeatured,
			viewsCount: newsArticles.viewsCount,
			publishedAt: newsArticles.publishedAt,
			createdAt: newsArticles.createdAt,
			updatedAt: newsArticles.updatedAt,
			categoryId: newsArticles.categoryId,
			kategoriNama: newsCategories.nama,
			kategoriSlug: newsCategories.slug
		})
		.from(newsArticles)
		.leftJoin(newsCategories, eq(newsArticles.categoryId, newsCategories.id))
		.where(and(eq(newsArticles.slug, slug), eq(newsArticles.status, 'published')))
		.limit(1);

	const article = articleResult[0];

	if (!article) {
		throw error(404, {
			message: 'Artikel berita yang Anda cari tidak ditemukan atau belum dipublikasikan.'
		});
	}

	// 2. Naikkan views_count secara asynchronous (non-blocking)
	try {
		await db
			.update(newsArticles)
			.set({
				viewsCount: sql`${newsArticles.viewsCount} + 1`
			})
			.where(eq(newsArticles.id, article.id));
	} catch (err) {
		console.error('Gagal memperbarui viewsCount:', err);
	}

	// 3. Ambil Berita Terkait (Kategori sama atau Berita Lainnya)
	const relatedArticles = await db
		.select({
			id: newsArticles.id,
			judul: newsArticles.judul,
			slug: newsArticles.slug,
			ringkasan: newsArticles.ringkasan,
			thumbnail: newsArticles.thumbnail,
			publishedAt: newsArticles.publishedAt,
			viewsCount: newsArticles.viewsCount,
			kategoriNama: newsCategories.nama,
			kategoriSlug: newsCategories.slug
		})
		.from(newsArticles)
		.leftJoin(newsCategories, eq(newsArticles.categoryId, newsCategories.id))
		.where(and(ne(newsArticles.id, article.id), eq(newsArticles.status, 'published')))
		.orderBy(desc(newsArticles.publishedAt))
		.limit(3);

	// 4. Profil dan Kontak Institusi
	const profile = (await db.select().from(schoolProfile).limit(1))[0] || null;
	const contacts = (await db.select().from(schoolContacts).limit(1))[0] || null;

	return {
		article: {
			...article,
			viewsCount: (article.viewsCount || 0) + 1
		},
		relatedArticles,
		profile,
		contacts
	};
};
