import { fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types.js';
import { db } from '#lib/server/db/index.js';
import * as schema from '#lib/server/db/schema.js';
import { schoolContactsSchema } from '#lib/schemas/school.js';
import { eq } from 'drizzle-orm';
import type { ValidationError } from 'yup';

export const load: PageServerLoad = async () => {
	try {
		const contacts = await db.select().from(schema.schoolContacts).limit(1);
		return {
			contact: contacts[0] ?? null
		};
	} catch (err) {
		console.error('[Admin Kontak Load Error]:', err);
		return {
			contact: null
		};
	}
};

export const actions: Actions = {
	default: async ({ request }) => {
		const formData = await request.formData();

		const latitude = formData.get('latitude')?.toString().trim() || null;
		const longitude = formData.get('longitude')?.toString().trim() || null;

		let mapsEmbedUrl = formData.get('mapsEmbedUrl')?.toString() || null;
		let googleMapsUrl = formData.get('googleMapsUrl')?.toString() || null;

		if (latitude && longitude) {
			mapsEmbedUrl = `https://maps.google.com/maps?q=${latitude},${longitude}&hl=id&z=16&output=embed`;
			googleMapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
		}

		const rawData = {
			alamat: formData.get('alamat')?.toString() ?? '',
			kelurahanDesa: formData.get('kelurahanDesa')?.toString() || null,
			kecamatan: formData.get('kecamatan')?.toString() || null,
			kabupatenKota: formData.get('kabupatenKota')?.toString() ?? 'Kabupaten Kepulauan Selayar',
			provinsi: formData.get('provinsi')?.toString() ?? 'Sulawesi Selatan',
			kodePos: formData.get('kodePos')?.toString() || null,
			telepon: formData.get('telepon')?.toString() || null,
			whatsapp: formData.get('whatsapp')?.toString() || null,
			email: formData.get('email')?.toString() ?? '',
			jamOperasional: formData.get('jamOperasional')?.toString() || null,
			latitude,
			longitude,
			mapsEmbedUrl,
			googleMapsUrl,
			facebookUrl: formData.get('facebookUrl')?.toString() || null,
			instagramUrl: formData.get('instagramUrl')?.toString() || null,
			youtubeUrl: formData.get('youtubeUrl')?.toString() || null,
			tiktokUrl: formData.get('tiktokUrl')?.toString() || null
		};

		try {
			await schoolContactsSchema.validate(rawData, { abortEarly: false });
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
				message: 'Terdapat data kontak yang belum valid.'
			});
		}

		try {
			const existing = await db.select().from(schema.schoolContacts).limit(1);

			if (existing.length > 0) {
				await db
					.update(schema.schoolContacts)
					.set({
						...rawData,
						updatedAt: new Date()
					})
					.where(eq(schema.schoolContacts.id, existing[0].id));
			} else {
				await db.insert(schema.schoolContacts).values(rawData);
			}

			return {
				success: true,
				message: 'Informasi kontak sekolah berhasil diperbarui.'
			};
		} catch (err) {
			console.error('Error saat menyimpan kontak sekolah:', err);
			return fail(500, {
				message: 'Terjadi kesalahan sistem saat menyimpan kontak sekolah.'
			});
		}
	}
};
