import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types.js';
import { db } from '#lib/server/db/index.js';
import * as schema from '#lib/server/db/schema.js';
import { studyProgramSchema } from '#lib/schemas/school.js';
import { ensureOptimizedUploadUrl } from '#lib/server/image-processor.js';
import type { ValidationError } from 'yup';

export const actions: Actions = {
	default: async ({ request }) => {
		const formData = await request.formData();

		const rawData = {
			nama: (formData.get('nama')?.toString() ?? '').trim(),
			kode: (formData.get('kode')?.toString() ?? '').trim().toUpperCase(),
			slug: (formData.get('slug')?.toString() ?? '').trim().toLowerCase(),
			deskripsiSingkat: formData.get('deskripsiSingkat')?.toString() || null,
			deskripsiLengkap: (formData.get('deskripsiLengkap')?.toString() ?? '').trim(),
			prospekKarir: formData.get('prospekKarir')?.toString() || null,
			gambarSampul: formData.get('gambarSampul')?.toString() || null,
			icon: formData.get('icon')?.toString() || 'IconCertificate',
			urutan: Number(formData.get('urutan') || 1),
			statusAktif: formData.get('statusAktif') === 'on' || formData.get('statusAktif') === 'true'
		};

		try {
			await studyProgramSchema.validate(rawData, { abortEarly: false });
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
				message: 'Mohon lengkapi seluruh isian program keahlian dengan benar.'
			});
		}

		try {
			rawData.gambarSampul = await ensureOptimizedUploadUrl(rawData.gambarSampul, 'programs');
			await db.insert(schema.studyPrograms).values(rawData);
		} catch (err: any) {
			console.error('Error saat menambah program keahlian:', err);
			return fail(400, {
				errors: {},
				values: rawData,
				message: err.code === 'ER_DUP_ENTRY' ? 'Kode jurusan atau slug sudah terdaftar.' : 'Gagal menyimpan program keahlian.'
			});
		}

		return redirect(303, '/admin/program-keahlian');
	}
};
