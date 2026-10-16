import { fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types.js';
import { db } from '#lib/server/db/index.js';
import * as schema from '#lib/server/db/schema.js';
import { eq, desc } from 'drizzle-orm';

export const load: PageServerLoad = async () => {
	const categories = await db
		.select()
		.from(schema.newsCategories)
		.orderBy(desc(schema.newsCategories.createdAt));

	return {
		categories
	};
};

export const actions: Actions = {
	create: async ({ request }) => {
		const formData = await request.formData();
		const nama = (formData.get('nama')?.toString() ?? '').trim();
		const slug = (formData.get('slug')?.toString() ?? '')
			.trim()
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/(^-|-$)/g, '');
		const deskripsi = formData.get('deskripsi')?.toString() || null;

		if (!nama || !slug) {
			return fail(400, { message: 'Nama dan slug kategori wajib diisi.' });
		}

		try {
			await db.insert(schema.newsCategories).values({
				nama,
				slug,
				deskripsi
			});

			return { success: true, message: `Kategori "${nama}" berhasil ditambahkan.` };
		} catch (err: any) {
			console.error('Error saat membuat kategori:', err);
			return fail(400, {
				message: err.code === 'ER_DUP_ENTRY' ? 'Nama atau slug kategori sudah digunakan.' : 'Gagal menambahkan kategori.'
			});
		}
	},

	delete: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));

		if (!id) {
			return fail(400, { message: 'ID kategori tidak valid.' });
		}

		try {
			await db.delete(schema.newsCategories).where(eq(schema.newsCategories.id, id));
			return { success: true, message: 'Kategori berhasil dihapus.' };
		} catch (err) {
			console.error('Error saat menghapus kategori:', err);
			return fail(500, { message: 'Gagal menghapus kategori.' });
		}
	}
};
