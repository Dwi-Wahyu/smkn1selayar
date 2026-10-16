import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import fs from 'node:fs/promises';
import path from 'node:path';

export const POST: RequestHandler = async ({ request, locals }) => {
	// 1. Otorisasi admin aktif
	if (!locals.user) {
		return json({ success: false, message: 'Akses tidak diizinkan. Silakan login terlebih dahulu.' }, { status: 401 });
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
			'application/pdf': 'pdf'
		};

		if (!allowedTypes[file.type]) {
			return json({ success: false, message: 'Format berkas tidak didukung. Harap gunakan JPEG, PNG, WebP, atau PDF.' }, { status: 400 });
		}

		// 4. Validasi ukuran berkas (maksimal 10 MB untuk PDF, 5 MB untuk gambar)
		const isPdf = file.type === 'application/pdf';
		const maxSizeBytes = isPdf ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
		if (file.size > maxSizeBytes) {
			return json({
				success: false,
				message: `Ukuran berkas melebihi batas maksimum ${isPdf ? '10 MB' : '5 MB'}.`
			}, { status: 400 });
		}

		// 5. Sanitasi nama berkas unik
		const ext = allowedTypes[file.type];
		const sanitizedName = `${folder}_${Date.now()}_${crypto.randomUUID().slice(0, 8)}.${ext}`;

		const targetDir = path.resolve('static', 'uploads', folder);
		await fs.mkdir(targetDir, { recursive: true });
		const targetPath = path.join(targetDir, sanitizedName);

		const buffer = Buffer.from(await file.arrayBuffer());
		await fs.writeFile(targetPath, buffer);

		return json({
			success: true,
			url: `/uploads/${folder}/${sanitizedName}`
		});
	} catch (err) {
		console.error('Error saat menyimpan unggahan berkas:', err);
		return json({ success: false, message: 'Gagal memproses unggahan di server.' }, { status: 500 });
	}
};
