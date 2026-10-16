import { describe, expect, it } from 'vitest';
import { getOptimizedImageUrl, getResponsiveSrcSet } from './image.js';

describe('image responsive helpers', () => {
	it('converts legacy .jpg and .png upload URLs to .webp', () => {
		expect(getOptimizedImageUrl('/uploads/gallery/prestasi-juara-sulsel.jpg')).toBe(
			'/uploads/gallery/prestasi-juara-sulsel.webp'
		);
		expect(getOptimizedImageUrl('/uploads/partners/logo.png')).toBe('/uploads/partners/logo.webp');
		expect(getOptimizedImageUrl(null)).toBe('/hero.webp');
	});

	it('generates responsive srcset for hero, logo, vokasi, and upload categories', () => {
		expect(getResponsiveSrcSet('/hero.webp', 'hero')).toBe(
			'/hero-400w.webp 400w, /hero-800w.webp 800w, /hero.webp 1200w'
		);
		expect(getResponsiveSrcSet('/logo.webp', 'logo')).toBe(
			'/logo-64w.webp 64w, /logo-96w.webp 96w, /logo-160w.webp 160w, /logo.webp 300w'
		);
		expect(getResponsiveSrcSet('/smk-bisa-hebat.webp', 'vokasi')).toBe(
			'/smk-bisa-hebat-80w.webp 80w, /smk-bisa-hebat-120w.webp 120w, /smk-bisa-hebat-240w.webp 240w, /smk-bisa-hebat.webp 480w'
		);
		expect(getResponsiveSrcSet('/uploads/profiles/kepsek_default.webp', 'profiles')).toBe(
			'/uploads/profiles/kepsek_default-400w.webp 400w, /uploads/profiles/kepsek_default.webp 800w'
		);
		expect(getResponsiveSrcSet('/uploads/news/ppdb_2026.webp', 'news')).toBe(
			'/uploads/news/ppdb_2026-400w.webp 400w, /uploads/news/ppdb_2026-800w.webp 800w, /uploads/news/ppdb_2026.webp 1200w'
		);
		expect(getResponsiveSrcSet('/uploads/gallery/prestasi-juara-sulsel.jpg', 'gallery')).toBe(
			'/uploads/gallery/prestasi-juara-sulsel-400w.webp 400w, /uploads/gallery/prestasi-juara-sulsel-800w.webp 800w, /uploads/gallery/prestasi-juara-sulsel.webp 1280w'
		);
	});
});
