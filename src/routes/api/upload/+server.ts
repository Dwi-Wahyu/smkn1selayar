import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import { processImageBuffer, type AssetCategory } from '#lib/server/image-processor.js';

export const POST: RequestHandler = async ({ request, locals }) => {
	// 1. Otorisasi admin aktif
	if (!locals.user) {
		return json(
			{ success: false, message: 'Akses tidak diizinkan. Silakan login terlebih dahulu.' },
			{ status: 401 }
		);
	}

	try {
		const formData = await request.formData();
		const file = formData.get('file');
		const folder = (formData.get('folder')?.toString() || 'news').toLowerCase().trim();

		if (!file || !(file instanceof File)) {
			return json({ success: false, message: 'Tidak ada berkas yang diunggah.' }, { status: 400 });
		}

		// 2. Validasi whitelist folder
		const allowedFolders = ['profiles', 'news', 'programs', 'partners', 'gallery', 'documents'];
		if (!allowedFolders.includes(folder)) {
			return json({ success: false, message: 'Folder tujuan tidak diizinkan.' }, { status: 400 });
		}

		// 3. Validasi whitelist MIME type
		const allowedTypes: Record<string, string> = {
			'image/jpeg': 'jpg',
			'image/png': 'png',
			'image/webp': 'webp',
			'image/avif': 'avif',
			'application/pdf': 'pdf'
		};

		if (!allowedTypes[file.type]) {
			return json(
				{
					success: false,
					message: 'Format berkas tidak didukung. Harap gunakan JPEG, PNG, WebP, AVIF, atau PDF.'
				},
				{ status: 400 }
			);
		}

		// 4. Validasi ukuran berkas (maksimal 10 MB untuk PDF maupun gambar mentah sebelum kompresi)
		const isPdf = file.type === 'application/pdf';
		const maxSizeBytes = 10 * 1024 * 1024;
		if (file.size > maxSizeBytes) {
			return json(
				{
					success: false,
					message: 'Ukuran berkas melebihi batas maksimum 10 MB.'
				},
				{ status: 400 }
			);
		}

		// 5. Sanitasi nama berkas unik & pemrosesan mandiri
		const baseName = `${folder}_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
		const targetDir = path.resolve('static', 'uploads', folder);
		await fs.mkdir(targetDir, { recursive: true });

		const buffer = Buffer.from(await file.arrayBuffer());

		if (isPdf) {
			const sanitizedName = `${baseName}.pdf`;
			const targetPath = path.join(targetDir, sanitizedName);
			await fs.writeFile(targetPath, buffer);

			return json({
				success: true,
				url: `/uploads/${folder}/${sanitizedName}`
			});
		}

		// Konversi gambar ke WebP teroptimasi & buat subset ukuran responsif (-400w, -800w, dst.)
		const category = (folder === 'documents' ? 'news' : folder) as AssetCategory;
		const processed = await processImageBuffer(buffer, category, targetDir, baseName);

		return json({
			success: true,
			url: `/uploads/${folder}/${processed.mainFile}`,
			variants: processed.variants.map((v) => `/uploads/${folder}/${v}`),
			originalSizeBytes: file.size,
			optimizedSizeBytes: processed.optimizedSizeBytes
		});
	} catch (err) {
		console.error('Error saat menyimpan unggahan berkas:', err);
		return json({ success: false, message: 'Gagal memproses unggahan di server.' }, { status: 500 });
	}
};
