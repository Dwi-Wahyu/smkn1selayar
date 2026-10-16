import { fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types.js';
import { db } from '#lib/server/db/index.js';
import * as schema from '#lib/server/db/schema.js';
import { schoolProfileSchema } from '#lib/schemas/school.js';
import { ensureOptimizedUploadUrl } from '#lib/server/image-processor.js';
import { eq, sql } from 'drizzle-orm';
import type { ValidationError } from 'yup';

export const load: PageServerLoad = async () => {
	const profiles = await db.select().from(schema.schoolProfile).limit(1);
	return {
		profile: profiles[0] ?? null
	};
};

async function saveSchoolProfile(rawData: {
	namaSekolah: string;
	npsn: string;
	statusSekolah: string;
	akreditasi: string | null;
	nomorSkAkreditasi: string | null;
	tahunBerdiri: string | null;
	sejarah: string;
	visi: string;
	misi: string;
	tujuan: string | null;
	namaKepalaSekolah: string;
	nipKepalaSekolah: string | null;
	fotoKepalaSekolah: string | null;
	sambutanKepalaSekolah: string | null;
}) {
	const existing = await db.select().from(schema.schoolProfile).limit(1);

	if (existing.length > 0) {
		await db
			.update(schema.schoolProfile)
			.set({
				...rawData,
				updatedAt: new Date()
			})
			.where(eq(schema.schoolProfile.id, existing[0].id));
	} else {
		await db.insert(schema.schoolProfile).values(rawData);
	}
}

export const actions: Actions = {
	default: async ({ request }) => {
		const formData = await request.formData();

		const rawData = {
			namaSekolah: formData.get('namaSekolah')?.toString() ?? '',
			npsn: formData.get('npsn')?.toString() ?? '',
			statusSekolah: formData.get('statusSekolah')?.toString() ?? 'Negeri',
			akreditasi: formData.get('akreditasi')?.toString() || null,
			nomorSkAkreditasi: formData.get('nomorSkAkreditasi')?.toString() || null,
			tahunBerdiri: formData.get('tahunBerdiri')?.toString() || null,
			sejarah: formData.get('sejarah')?.toString() ?? '',
			visi: formData.get('visi')?.toString() ?? '',
			misi: formData.get('misi')?.toString() ?? '',
			tujuan: formData.get('tujuan')?.toString() || null,
			namaKepalaSekolah: formData.get('namaKepalaSekolah')?.toString() ?? '',
			nipKepalaSekolah: formData.get('nipKepalaSekolah')?.toString() || null,
			fotoKepalaSekolah: formData.get('fotoKepalaSekolah')?.toString() || null,
			sambutanKepalaSekolah: formData.get('sambutanKepalaSekolah')?.toString() || null
		};

		try {
			await schoolProfileSchema.validate(rawData, { abortEarly: false });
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
				message: 'Terdapat data formulir profil yang belum valid.'
			});
		}

		try {
			rawData.fotoKepalaSekolah = await ensureOptimizedUploadUrl(
				rawData.fotoKepalaSekolah,
				'profiles'
			);

			try {
				await saveSchoolProfile(rawData);
			} catch (dbErr: unknown) {
				const errCode =
					(dbErr as { code?: string; cause?: { code?: string } })?.code ||
					(dbErr as { cause?: { code?: string } })?.cause?.code;
				if (errCode === 'ER_DATA_TOO_LONG') {
					await db.execute(
						sql`ALTER TABLE \`school_profile\` MODIFY COLUMN \`akreditasi\` varchar(500) NULL`
					);
					await saveSchoolProfile(rawData);
				} else {
					throw dbErr;
				}
			}

			return {
				success: true,
				message: 'Profil sekolah berhasil diperbarui.'
			};
		} catch (err) {
			console.error('Error saat menyimpan profil sekolah:', err);
			return fail(500, {
				message: 'Terjadi kesalahan sistem saat menyimpan profil sekolah.'
			});
		}
	}
};
