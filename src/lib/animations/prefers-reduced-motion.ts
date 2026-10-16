/**
 * @file prefers-reduced-motion.ts
 * @description Utility SSR-aman untuk mendeteksi preferensi pengguna terhadap reduced-motion.
 */

/**
 * Memeriksa apakah pengguna mengaktifkan preferensi "prefers-reduced-motion: reduce".
 * Aman dipanggil di server (mengembalikan false jika di lingkungan SSR).
 *
 * @returns boolean true jika reduced motion aktif, false jika tidak atau saat SSR.
 */
export function prefersReducedMotion(): boolean {
	if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
		return false;
	}
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
