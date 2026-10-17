import { fail, error, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types.js';
import { db } from '#lib/server/db/index.js';
import * as schema from '#lib/server/db/schema.js';
import { newsArticleSchema } from '#lib/schemas/school.js';
import { ensureOptimizedUploadUrl } from '#lib/server/image-processor.js';
import { eq } from 'drizzle-orm';
import type { ValidationError } from 'yup';

export const load: PageServerLoad = async ({ params }) => {
	const id = Number(params.id);
	if (isNaN(id)) {
		throw error(404, 'Artikel tidak ditemukan.');
	}

	const articles = await db
		.select()
		.from(schema.newsArticles)
		.where(eq(schema.newsArticles.id, id))
		.limit(1);

	if (articles.length === 0) {
		throw error(404, 'Artikel tidak ditemukan.');
	}

	const categories = await db.select().from(schema.newsCategories);

	return {
		article: articles[0],
		categories
	};
};

export const actions: Actions = {
	default: async ({ request, params }) => {
		const id = Number(params.id);
		const formData = await request.formData();

		const rawData = {
			judul: (formData.get('judul')?.toString() ?? '').trim(),
			slug: (formData.get('slug')?.toString() ?? '').trim().toLowerCase(),
			ringkasan: formData.get('ringkasan')?.toString() || null,
			konten: (formData.get('konten')?.toString() ?? '').trim(),
			thumbnail: formData.get('thumbnail')?.toString() || null,
			categoryId: formData.get('categoryId') ? Number(formData.get('categoryId')) : null,
			status: formData.get('status')?.toString() || 'draft',
			isFeatured: formData.get('isFeatured') === 'on' || formData.get('isFeatured') === 'true'
		};

		try {
			await newsArticleSchema.validate(rawData, { abortEarly: false });
		} catch (validationErr) {
			const err = validationErr as ValidationError;
			const fieldErrors: Record<string, string> = {};
			if (err.inner) {
				for (const issue of err.inner) {
					if (issue.path && !fieldErrors[issue.path]) {
						fieldErrors[issue.path] = issue.message;
					}
				}
			}
			return fail(400, {
				errors: fieldErrors,
				values: rawData,
				message: 'Mohon periksa kembali kolom formulir yang belum valid.'
			});
		}

		try {
			rawData.thumbnail = await ensureOptimizedUploadUrl(rawData.thumbnail, 'news');
			
			await db
				.update(schema.newsArticles)
				.set({
					judul: rawData.judul,
					slug: rawData.slug,
					ringkasan: rawData.ringkasan,
					konten: rawData.konten,
					thumbnail: rawData.thumbnail,
					categoryId: rawData.categoryId,
					status: rawData.status,
					isFeatured: rawData.isFeatured,
					publishedAt: rawData.status === 'published' ? new Date() : null,
					updatedAt: new Date()
				})
				.where(eq(schema.newsArticles.id, id));
		} catch (err: any) {
			console.error('Error saat memperbarui berita:', err);
			return fail(400, {
				errors: {},
				values: rawData,
				message: err.code === 'ER_DUP_ENTRY' ? 'Slug URL artikel sudah digunakan.' : 'Gagal memperbarui berita.'
			});
		}

		return redirect(303, '/admin/berita');
	}
};
