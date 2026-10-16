import { fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types.js';
import { db } from '#lib/server/db/index.js';
import * as schema from '#lib/server/db/schema.js';
import { eq, asc } from 'drizzle-orm';

export const load: PageServerLoad = async () => {
	const programs = await db
		.select()
		.from(schema.studyPrograms)
		.orderBy(asc(schema.studyPrograms.urutan));

	return {
		programs
	};
};

export const actions: Actions = {
	delete: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));

		if (!id) {
			return fail(400, { message: 'ID jurusan tidak valid.' });
		}

		try {
			await db.delete(schema.studyPrograms).where(eq(schema.studyPrograms.id, id));
			return { success: true, message: 'Program keahlian berhasil dihapus.' };
		} catch (err) {
			console.error('Error saat menghapus program keahlian:', err);
			return fail(500, { message: 'Gagal menghapus program keahlian.' });
		}
	},

	toggleActive: async ({ request }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));

		if (!id) {
			return fail(400, { message: 'ID jurusan tidak valid.' });
		}

		try {
			const item = await db.select().from(schema.studyPrograms).where(eq(schema.studyPrograms.id, id)).limit(1);
			if (item.length > 0) {
				await db
					.update(schema.studyPrograms)
					.set({ statusAktif: !item[0].statusAktif })
					.where(eq(schema.studyPrograms.id, id));
			}
			return { success: true, message: 'Status keaktifan jurusan diperbarui.' };
		} catch (err) {
			return fail(500, { message: 'Gagal mengubah status keaktifan.' });
		}
	}
};
