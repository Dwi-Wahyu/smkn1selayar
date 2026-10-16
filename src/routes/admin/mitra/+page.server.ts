import { fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types.js';
import { db } from '#lib/server/db/index.js';
import * as schema from '#lib/server/db/schema.js';
import { partnerSchema } from '#lib/schemas/school.js';
import { ensureOptimizedUploadUrl } from '#lib/server/image-processor.js';
import { eq, asc } from 'drizzle-orm';
import type { ValidationError } from 'yup';

export const load: PageServerLoad = async () => {
	const partners = await db
		.select()
		.from(schema.partners)
		.orderBy(asc(schema.partners.urutan));

	return {
		partners
	};
};

export const actions: Actions = {
	save: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get('id') ? Number(formData.get('id')) : null;

		const rawData = {
			nama: (formData.get('nama')?.toString() ?? '').trim(),
			bidangKerjasama: (formData.get('bidangKerjasama')?.toString() ?? '').trim(),
			deskripsi: formData.get('deskripsi')?.toString() || null,
			logo: formData.get('logo')?.toString() || null,
			websiteUrl: formData.get('websiteUrl')?.toString() || null,
			urutan: Number(formData.get('urutan') || 1),
			statusAktif: formData.get('statusAktif') === 'on' || formData.get('statusAktif') === 'true'
		};

		try {
			await partnerSchema.validate(rawData, { abortEarly: false });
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
				message: 'Mohon periksa kembali isian data mitra industri.'
			});
		}

		try {
			rawData.logo = await ensureOptimizedUploadUrl(rawData.logo, 'partners');
			if (id) {
				await db
					.update(schema.partners)
					.set({
						...rawData,
						updatedAt: new Date()
					})
					.where(eq(schema.partners.id, id));
				return { success: true, message: 'Data mitra industri berhasil diperbarui.' };
			} else {
				await db.insert(schema.partners).values(rawData);
				return { success: true, message: 'Mitra industri baru berhasil ditambahkan.' };
			}
		} catch (err) {
			console.error('Error saat menyimpan data mitra:', err);
			return fail(500, { message: 'Gagal menyimpan data mitra industri.' });
		}
	},

	delete: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));

		if (!id) {
			return fail(400, { message: 'ID mitra tidak valid.' });
		}

		try {
			await db.delete(schema.partners).where(eq(schema.partners.id, id));
			return { success: true, message: 'Data mitra industri berhasil dihapus.' };
		} catch (err) {
			console.error('Error saat menghapus mitra:', err);
			return fail(500, { message: 'Gagal menghapus data mitra industri.' });
		}
	},

	toggleActive: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));

		if (!id) {
			return fail(400, { message: 'ID mitra tidak valid.' });
		}

		try {
			const item = await db.select().from(schema.partners).where(eq(schema.partners.id, id)).limit(1);
			if (item.length > 0) {
				await db
					.update(schema.partners)
					.set({ statusAktif: !item[0].statusAktif })
					.where(eq(schema.partners.id, id));
			}
			return { success: true, message: 'Status keaktifan kemitraan diperbarui.' };
		} catch (err) {
			return fail(500, { message: 'Gagal memperbarui status kemitraan.' });
		}
	}
};
