import { json, type RequestHandler } from '@sveltejs/kit';
import { db } from '#lib/server/db/index.js';
import { newsArticles, newsCategories } from '#lib/server/db/schema.js';
import { eq, desc, and, like, or } from 'drizzle-orm';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const categorySlug = url.searchParams.get('category');
		const searchQuery = url.searchParams.get('q');
		const limitParam = url.searchParams.get('limit');
		const limit = limitParam ? Math.min(Math.max(parseInt(limitParam, 10), 1), 50) : 50;

		const conditions = [eq(newsArticles.status, 'published')];

		if (categorySlug && categorySlug !== 'all') {
			conditions.push(eq(newsCategories.slug, categorySlug));
		}

		if (searchQuery && searchQuery.trim()) {
			const term = `%${searchQuery.trim()}%`;
			conditions.push(or(like(newsArticles.judul, term), like(newsArticles.ringkasan, term))!);
		}

		const articles = await db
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
				categoryId: newsArticles.categoryId,
				kategoriNama: newsCategories.nama,
				kategoriSlug: newsCategories.slug
			})
			.from(newsArticles)
			.leftJoin(newsCategories, eq(newsArticles.categoryId, newsCategories.id))
			.where(and(...conditions))
			.orderBy(desc(newsArticles.isFeatured), desc(newsArticles.publishedAt))
			.limit(limit);

		const categories = await db
			.select({
				id: newsCategories.id,
				nama: newsCategories.nama,
				slug: newsCategories.slug
			})
			.from(newsCategories);

		return json({
			success: true,
			articles,
			categories
		});
	} catch (err: any) {
		console.error('Error fetching articles via API:', err);
		return json(
			{
				success: false,
				error: 'Gagal memuat berita',
				articles: [],
				categories: []
			},
			{ status: 500 }
		);
	}
};
