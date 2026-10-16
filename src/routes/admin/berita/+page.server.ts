import { fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types.js';
import { db } from '#lib/server/db/index.js';
import * as schema from '#lib/server/db/schema.js';
import { eq, desc } from 'drizzle-orm';

export const load: PageServerLoad = async () => {
	const articles = await db
		.select({
			id: schema.newsArticles.id,
			judul: schema.newsArticles.judul,
			slug: schema.newsArticles.slug,
			thumbnail: schema.newsArticles.thumbnail,
			status: schema.newsArticles.status,
			isFeatured: schema.newsArticles.isFeatured,
			viewsCount: schema.newsArticles.viewsCount,
			createdAt: schema.newsArticles.createdAt,
			publishedAt: schema.newsArticles.publishedAt,
			categoryId: schema.newsArticles.categoryId,
			categoryName: schema.newsCategories.nama
		})
		.from(schema.newsArticles)
		.leftJoin(schema.newsCategories, eq(schema.newsArticles.categoryId, schema.newsCategories.id))
		.orderBy(desc(schema.newsArticles.createdAt));

	const categories = await db.select().from(schema.newsCategories);

	return {
		articles,
		categories
	};
};

export const actions: Actions = {
	delete: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));

		if (!id) {
			return fail(400, { message: 'ID artikel tidak valid.' });
		}

		try {
			await db.delete(schema.newsArticles).where(eq(schema.newsArticles.id, id));
			return { success: true, message: 'Artikel berita berhasil dihapus.' };
		} catch (err) {
			console.error('Error saat menghapus artikel:', err);
			return fail(500, { message: 'Gagal menghapus artikel berita.' });
		}
	},

	toggleFeatured: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));

		if (!id) {
			return fail(400, { message: 'ID artikel tidak valid.' });
		}

		try {
			const item = await db.select().from(schema.newsArticles).where(eq(schema.newsArticles.id, id)).limit(1);
			if (item.length > 0) {
				await db
					.update(schema.newsArticles)
					.set({ isFeatured: !item[0].isFeatured })
					.where(eq(schema.newsArticles.id, id));
			}
			return { success: true, message: 'Status featured artikel diperbarui.' };
		} catch (err) {
			return fail(500, { message: 'Gagal mengubah status artikel.' });
		}
	}
};
