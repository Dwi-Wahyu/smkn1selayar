import fs from 'node:fs/promises';
import path from 'node:path';
import { optimizeExistingFile, type AssetCategory } from '../../image-processor.js';

const SUPPORTED_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const UPLOAD_FOLDER_CATEGORIES: Array<{ folder: string; category: AssetCategory }> = [
	{ folder: 'profiles', category: 'profiles' },
	{ folder: 'news', category: 'news' },
	{ folder: 'programs', category: 'programs' },
	{ folder: 'partners', category: 'partners' },
	{ folder: 'gallery', category: 'gallery' }
];

const ROOT_STATIC_ASSETS: Array<{ filename: string; category: AssetCategory }> = [
	{ filename: 'hero.webp', category: 'hero' },
	{ filename: 'logo.webp', category: 'logo' },
	{ filename: 'smk-bisa-hebat.webp', category: 'vokasi' }
];

export async function optimizeAllSeedAssets(): Promise<void> {
	console.log('--- MENGOPTIMASI ASET GAMBAR & MEMBUAT SUBSET UKURAN RESPONSIF ---');

	// 1. Optimasi aset root static (hero.webp, logo.webp, smk-bisa-hebat.webp)
	for (const item of ROOT_STATIC_ASSETS) {
		const targetPath = path.resolve('static', item.filename);
		try {
			await fs.access(targetPath);
			const res = await optimizeExistingFile(targetPath, item.category);
			console.log(`Aset statis dioptimasi: /${res.mainFile} -> [${res.variants.join(', ')}]`);
		} catch {
			// Lewati jika berkas tidak ditemukan
		}
	}

	// 2. Optimasi seluruh folder di static/uploads/
	for (const { folder, category } of UPLOAD_FOLDER_CATEGORIES) {
		const folderPath = path.resolve('static', 'uploads', folder);
		let entries: string[] = [];
		try {
			entries = await fs.readdir(folderPath);
		} catch {
			continue;
		}

		for (const entry of entries) {
			const ext = path.extname(entry).toLowerCase();
			if (!SUPPORTED_IMAGE_EXTENSIONS.has(ext)) continue;

			const baseName = path.basename(entry, ext);
			// Jangan memproses ulang file varian subset (-400w, -800w, dll.)
			if (/-\d+w$/i.test(baseName)) continue;

			const fullPath = path.join(folderPath, entry);
			try {
				const res = await optimizeExistingFile(fullPath, category);
				console.log(
					`Aset upload [${folder}] dioptimasi: ${res.mainFile} -> [${res.variants.join(', ')}]`
				);
			} catch (err) {
				console.error(`Gagal mengoptimasi ${fullPath}:`, err);
			}
		}
	}

	console.log('--- OPTIMASI ASET GAMBAR SELESAI ---');
}

if (import.meta.main) {
	optimizeAllSeedAssets()
		.then(() => {
			console.log('Seluruh aset berhasil dioptimasi.');
		})
		.catch((err) => {
			console.error('Gagal mengoptimasi aset:', err);
			process.exit(1);
		});
}
