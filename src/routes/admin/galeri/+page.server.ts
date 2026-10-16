import { fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types.js';
import { db } from '#lib/server/db/index.js';
import * as schema from '#lib/server/db/schema.js';
import { galleryItemSchema } from '#lib/schemas/school.js';
import { ensureOptimizedUploadUrl } from '#lib/server/image-processor.js';
import { eq, desc } from 'drizzle-orm';
import type { ValidationError } from 'yup';

export const load: PageServerLoad = async () => {
	const items = await db
		.select()
		.from(schema.galleryItems)
		.orderBy(desc(schema.galleryItems.createdAt));

	return {
		items
	};
};

export const actions: Actions = {
	save: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get('id') ? Number(formData.get('id')) : null;
		const tanggalRaw = formData.get('tanggalKegiatan')?.toString()?.trim();
		let parsedDate: Date | null = null;
		if (tanggalRaw && !isNaN(new Date(tanggalRaw).getTime())) {
			parsedDate = new Date(tanggalRaw);
		}

		const rawData = {
			judul: (formData.get('judul')?.toString() ?? '').trim(),
			deskripsi: formData.get('deskripsi')?.toString() || null,
			gambarUrl: (formData.get('gambarUrl')?.toString() ?? '').trim(),
			kategori: formData.get('kategori')?.toString() || 'Kegiatan',
			tanggalKegiatan: parsedDate,
			urutan: Number(formData.get('urutan') || 1),
			isFeatured: formData.get('isFeatured') === 'on' || formData.get('isFeatured') === 'true'
		};

		try {
			await galleryItemSchema.validate(rawData, { abortEarly: false });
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
				message: 'Mohon periksa kembali isian form galeri.'
			});
		}

		try {
			rawData.gambarUrl =
				(await ensureOptimizedUploadUrl(rawData.gambarUrl, 'gallery')) ?? rawData.gambarUrl;
			if (id) {
				await db
					.update(schema.galleryItems)
					.set({
						...rawData,
						updatedAt: new Date()
					})
					.where(eq(schema.galleryItems.id, id));
				return { success: true, message: 'Foto galeri berhasil diperbarui.' };
			} else {
				await db.insert(schema.galleryItems).values(rawData);
				return { success: true, message: 'Foto dokumentasi baru berhasil ditambahkan.' };
			}
		} catch (err) {
			console.error('Error saat menyimpan galeri:', err);
			return fail(500, { message: 'Gagal menyimpan data foto galeri.' });
		}
	},

	delete: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));

		if (!id) {
			return fail(400, { message: 'ID foto galeri tidak valid.' });
		}

		try {
			await db.delete(schema.galleryItems).where(eq(schema.galleryItems.id, id));
			return { success: true, message: 'Foto dokumentasi galeri berhasil dihapus.' };
		} catch (err) {
			console.error('Error saat menghapus galeri:', err);
			return fail(500, { message: 'Gagal menghapus foto galeri.' });
		}
	},

	toggleFeatured: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));

		if (!id) {
			return fail(400, { message: 'ID galeri tidak valid.' });
		}

		try {
			const item = await db.select().from(schema.galleryItems).where(eq(schema.galleryItems.id, id)).limit(1);
			if (item.length > 0) {
				await db
					.update(schema.galleryItems)
					.set({ isFeatured: !item[0].isFeatured })
					.where(eq(schema.galleryItems.id, id));
			}
			return { success: true, message: 'Status featured foto diperbarui.' };
		} catch (err) {
			return fail(500, { message: 'Gagal memperbarui status foto.' });
		}
	}
};
