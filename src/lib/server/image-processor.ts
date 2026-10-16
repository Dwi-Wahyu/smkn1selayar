import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

export type AssetCategory =
	| 'news'
	| 'programs'
	| 'gallery'
	| 'profiles'
	| 'partners'
	| 'hero'
	| 'logo'
	| 'vokasi';

export interface CategoryPreset {
	/** Lebar maksimum untuk gambar utama (.webp) */
	maxWidth: number;
	/** Kualitas WebP untuk gambar utama (1-100) */
	mainQuality: number;
	/** Daftar lebar subset responsif yang dihasilkan (<base>-<width>w.webp) */
	subsets: Array<{ width: number; quality: number }>;
	/** Apakah mencegah upscale jika sumber lebih kecil */
	withoutEnlargement?: boolean;
}

export const CATEGORY_PRESETS: Record<AssetCategory, CategoryPreset> = {
	news: {
		maxWidth: 1200,
		mainQuality: 76,
		subsets: [
			{ width: 400, quality: 72 },
			{ width: 800, quality: 75 }
		],
		withoutEnlargement: true
	},
	programs: {
		maxWidth: 1200,
		mainQuality: 76,
		subsets: [
			{ width: 400, quality: 72 },
			{ width: 800, quality: 75 }
		],
		withoutEnlargement: true
	},
	gallery: {
		maxWidth: 1280,
		mainQuality: 76,
		subsets: [
			{ width: 400, quality: 72 },
			{ width: 800, quality: 75 }
		],
		withoutEnlargement: true
	},
	profiles: {
		maxWidth: 800,
		mainQuality: 74,
		subsets: [{ width: 400, quality: 70 }],
		withoutEnlargement: true
	},
	partners: {
		maxWidth: 320,
		mainQuality: 76,
		subsets: [{ width: 160, quality: 72 }],
		withoutEnlargement: true
	},
	hero: {
		maxWidth: 1200,
		mainQuality: 38,
		subsets: [
			{ width: 400, quality: 36 },
			{ width: 800, quality: 38 }
		],
		withoutEnlargement: true
	},
	logo: {
		maxWidth: 300,
		mainQuality: 70,
		subsets: [
			{ width: 64, quality: 65 },
			{ width: 96, quality: 68 },
			{ width: 160, quality: 70 }
		],
		withoutEnlargement: true
	},
	vokasi: {
		maxWidth: 480,
		mainQuality: 70,
		subsets: [
			{ width: 80, quality: 65 },
			{ width: 120, quality: 68 },
			{ width: 240, quality: 70 }
		],
		withoutEnlargement: true
	}
};

export interface ProcessedImageResult {
	mainFile: string;
	variants: string[];
	optimizedSizeBytes: number;
}

/**
 * Memproses buffer gambar menjadi WebP teroptimasi beserta subset ukuran responsifnya.
 *
 * @param inputBuffer Buffer gambar asli (JPEG/PNG/WebP/AVIF)
 * @param category Kategori aset untuk menentukan preset ukuran & kompresi
 * @param outputDir Direktori penyimpanan absolut
 * @param baseName Nama dasar berkas tanpa ekstensi (misal: "ppdb_2026")
 */
export async function processImageBuffer(
	inputBuffer: Buffer,
	category: AssetCategory,
	outputDir: string,
	baseName: string
): Promise<ProcessedImageResult> {
	const preset = CATEGORY_PRESETS[category] ?? CATEGORY_PRESETS.news;
	await fs.mkdir(outputDir, { recursive: true });

	const mainFilename = `${baseName}.webp`;
	const mainOutputPath = path.join(outputDir, mainFilename);

	// 1. Buat berkas utama (.webp) yang sudah dioptimasi & di-strip EXIF
	const mainInfo = await sharp(inputBuffer)
		.rotate() // pertahankan orientasi EXIF sebelum di-strip
		.resize({
			width: preset.maxWidth,
			withoutEnlargement: preset.withoutEnlargement ?? true
		})
		.webp({
			quality: preset.mainQuality,
			effort: 6,
			smartSubsample: true
		})
		.toFile(mainOutputPath);

	// 2. Buat subset ukuran responsif (<baseName>-<width>w.webp)
	const variants: string[] = [];
	for (const subset of preset.subsets) {
		const variantFilename = `${baseName}-${subset.width}w.webp`;
		const variantOutputPath = path.join(outputDir, variantFilename);

		await sharp(inputBuffer)
			.rotate()
			.resize({
				width: subset.width,
				withoutEnlargement: preset.withoutEnlargement ?? true
			})
			.webp({
				quality: subset.quality,
				effort: 6,
				smartSubsample: true
			})
			.toFile(variantOutputPath);

		variants.push(variantFilename);
	}

	return {
		mainFile: mainFilename,
		variants,
		optimizedSizeBytes: mainInfo.size
	};
}

/**
 * Mengoptimasi berkas gambar yang sudah ada di disk (misalnya dari static/ atau static/uploads/)
 * dan menghasilkan subset ukuran responsif di direktori yang sama.
 */
export async function optimizeExistingFile(
	filePath: string,
	category: AssetCategory
): Promise<ProcessedImageResult> {
	const resolvedPath = path.resolve(filePath);
	const dir = path.dirname(resolvedPath);
	const ext = path.extname(resolvedPath);
	const baseName = path.basename(resolvedPath, ext);

	// Abaikan jika berkas ini sendiri adalah file subset (berakhiran -<angka>w)
	if (/-\d+w$/i.test(baseName)) {
		return { mainFile: path.basename(resolvedPath), variants: [], optimizedSizeBytes: 0 };
	}

	const inputBuffer = await fs.readFile(resolvedPath);
	return processImageBuffer(inputBuffer, category, dir, baseName);
}

/**
 * Memastikan URL aset di `/uploads/...` yang disimpan melalui form Admin sudah terkonversi
 * ke `.webp` dan memiliki seluruh file subset ukuran responsif di disk.
 */
export async function ensureOptimizedUploadUrl(
	url: string | null | undefined,
	category: AssetCategory
): Promise<string | null> {
	if (!url || !url.trim()) return null;
	const cleanUrl = url.trim();
	if (!cleanUrl.startsWith('/uploads/')) return cleanUrl;

	// Hilangkan leading slash untuk digabungkan dengan 'static'
	const relativeFromStatic = cleanUrl.replace(/^\/+/, '');
	const fullOriginalPath = path.resolve('static', relativeFromStatic);
	const dir = path.dirname(fullOriginalPath);
	const ext = path.extname(fullOriginalPath);
	const baseName = path.basename(fullOriginalPath, ext).replace(/-\d+w$/i, '');

	const expectedMainWebpPath = path.join(dir, `${baseName}.webp`);
	const preset = CATEGORY_PRESETS[category] ?? CATEGORY_PRESETS.news;
	const expectedVariantPaths = preset.subsets.map((s) =>
		path.join(dir, `${baseName}-${s.width}w.webp`)
	);

	// Cek apakah file .webp utama dan semua subsetnya sudah ada
	let allExist = true;
	for (const p of [expectedMainWebpPath, ...expectedVariantPaths]) {
		try {
			await fs.access(p);
		} catch {
			allExist = false;
			break;
		}
	}

	if (!allExist) {
		// Cari file sumber yang ada (bisa berupa fullOriginalPath atau expectedMainWebpPath)
		let sourcePath: string | null = null;
		for (const candidate of [fullOriginalPath, expectedMainWebpPath]) {
			try {
				await fs.access(candidate);
				sourcePath = candidate;
				break;
			} catch {
				// lanjutkan
			}
		}

		if (sourcePath) {
			try {
				await optimizeExistingFile(sourcePath, category);
			} catch (err) {
				console.error(`Gagal mengoptimasi ulang aset ${sourcePath}:`, err);
				return cleanUrl;
			}
		}
	}

	const urlDir = path.posix.dirname(cleanUrl);
	return `${urlDir}/${baseName}.webp`;
}
