export type ImageCategory =
	| 'news'
	| 'programs'
	| 'gallery'
	| 'profiles'
	| 'partners'
	| 'hero'
	| 'logo'
	| 'vokasi';

const CATEGORY_WIDTHS: Record<ImageCategory, { subsets: number[]; max: number }> = {
	news: { subsets: [400, 800], max: 1200 },
	programs: { subsets: [400, 800], max: 1200 },
	gallery: { subsets: [400, 800], max: 1280 },
	profiles: { subsets: [400], max: 800 },
	partners: { subsets: [160], max: 320 },
	hero: { subsets: [400, 800], max: 1200 },
	logo: { subsets: [64, 96, 160], max: 300 },
	vokasi: { subsets: [80, 120, 240], max: 480 }
};

const OPTIMIZED_ROOT_ASSETS = new Set(['/hero.webp', '/logo.webp', '/smk-bisa-hebat.webp']);

/**
 * Mengonversi URL gambar lokal di `/uploads/` yang masih berekstensi `.jpg`, `.jpeg`, atau `.png`
 * menjadi `.webp` karena pipeline optimasi telah menghasilkan versi `.webp` untuk seluruh aset.
 */
export function getOptimizedImageUrl(url: string | null | undefined, fallback = '/hero.webp'): string {
	if (!url) return fallback;
	if (url.startsWith('/uploads/')) {
		return url.replace(/\.(jpe?g|png)$/i, '.webp');
	}
	return url;
}

/**
 * Menghasilkan nilai atribut `srcset` responsif dari URL gambar lokal.
 * Mengikuti konvensi `<nama>-<lebar>w.webp` yang dihasilkan oleh `image-processor.ts`.
 */
export function getResponsiveSrcSet(
	url: string | null | undefined,
	category: ImageCategory = 'news'
): string | undefined {
	if (!url) return undefined;
	const normalizedUrl = getOptimizedImageUrl(url, '');
	if (!normalizedUrl.endsWith('.webp')) return undefined;
	if (!normalizedUrl.startsWith('/uploads/') && !OPTIMIZED_ROOT_ASSETS.has(normalizedUrl)) {
		return undefined;
	}

	const base = normalizedUrl.slice(0, -5); // hapus '.webp'
	// Jika url sudah berupa varian subset (-400w), jangan gandakan
	if (/-\d+w$/i.test(base)) return undefined;

	const config = CATEGORY_WIDTHS[category] ?? CATEGORY_WIDTHS.news;
	const entries = config.subsets.map((w) => `${base}-${w}w.webp ${w}w`);
	entries.push(`${normalizedUrl} ${config.max}w`);
	return entries.join(', ');
}
