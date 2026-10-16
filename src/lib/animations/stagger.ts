/**
 * @file stagger.ts
 * @description Helper composable untuk menganimasikan elemen-elemen anak (children)
 * dengan penundaan bertingkat (stagger delay) otomatis.
 */

import { prefersReducedMotion } from './prefers-reduced-motion.js';
import { PRESET_KEYFRAMES, type RevealOptions, type RevealPreset } from './reveal.js';

/**
 * Menganimasikan anak-anak langsung dari elemen parent secara bertahap (stagger).
 *
 * @param parent Elemen parent yang membawahi elemen-elemen anak
 * @param baseOptions Konfigurasi dasar animasi (preset, duration, stagger, delay, dll.)
 * @returns Fungsi cleanup untuk membersihkan observer dan animasi
 */
export function staggerChildren(
	parent: HTMLElement,
	baseOptions: RevealOptions = {}
): () => void {
	// Guard SSR: aman saat dijalankan di server
	if (typeof window === 'undefined') {
		return () => {};
	}

	const shouldRespectReducedMotion = baseOptions.respectReducedMotion !== false;
	if (shouldRespectReducedMotion && prefersReducedMotion()) {
		return () => {};
	}

	if (typeof window.IntersectionObserver === 'undefined') {
		return () => {};
	}

	const children = Array.from(parent.children) as HTMLElement[];
	if (children.length === 0) {
		return () => {};
	}

	const presetName: RevealPreset = baseOptions.preset ?? 'slide-up';
	const key = PRESET_KEYFRAMES[presetName] ? presetName : 'slide-up';
	const { start, end } = PRESET_KEYFRAMES[key];

	const duration = baseOptions.duration ?? 600;
	const staggerStep = baseOptions.stagger && baseOptions.stagger > 0 ? baseOptions.stagger : 80;
	const baseDelay =
		typeof baseOptions.delay === 'function'
			? baseOptions.delay()
			: (baseOptions.delay ?? 0);
	const easing = baseOptions.easing ?? 'cubic-bezier(0.22, 1, 0.36, 1)';

	let observer: IntersectionObserver | null = null;
	const animations: Animation[] = [];
	let hasAnimated = false;

	function applyInitialChildStyles() {
		for (const child of children) {
			child.style.opacity = '0';
			if (typeof start.transform === 'string') {
				child.style.transform = start.transform;
			}
			child.style.willChange = 'opacity, transform';
		}
	}

	function resetChildStyles(child: HTMLElement) {
		child.style.opacity = '';
		child.style.transform = '';
		child.style.willChange = '';
	}

	function resetAllChildStyles() {
		for (const child of children) {
			resetChildStyles(child);
		}
	}

	function playStaggeredAnimations() {
		if (hasAnimated && baseOptions.once !== false) return;
		hasAnimated = true;

		// Batalkan animasi sebelumnya jika ada
		for (const anim of animations) {
			try {
				anim.cancel();
			} catch {
				// Abaikan
			}
		}
		animations.length = 0;

		children.forEach((child, index) => {
			const delay = baseDelay + index * staggerStep;
			try {
				const anim = child.animate([start, end], {
					duration,
					delay,
					easing,
					fill: 'forwards'
				});

				anim.onfinish = () => {
					// Kembalikan kendali ke stylesheet agar hover CSS tetap aktif
					resetChildStyles(child);
					try {
						anim.cancel();
					} catch {
						// Abaikan
					}
				};

				animations.push(anim);
			} catch {
				resetChildStyles(child);
			}
		});
	}

	function cleanup() {
		if (observer) {
			observer.disconnect();
			observer = null;
		}
		for (const anim of animations) {
			try {
				anim.cancel();
			} catch {
				// Abaikan
			}
		}
		animations.length = 0;
		resetAllChildStyles();
	}

	if (baseOptions.immediate) {
		applyInitialChildStyles();
		requestAnimationFrame(() => {
			playStaggeredAnimations();
		});
		return cleanup;
	}

	applyInitialChildStyles();

	const threshold = baseOptions.threshold ?? 0.15;
	const rootMargin = baseOptions.rootMargin ?? '0px 0px -10% 0px';

	observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					playStaggeredAnimations();
					if (baseOptions.once !== false && observer) {
						observer.unobserve(parent);
					}
				} else if (baseOptions.once === false && hasAnimated) {
					hasAnimated = false;
					applyInitialChildStyles();
				}
			}
		},
		{ threshold, rootMargin }
	);

	observer.observe(parent);

	return cleanup;
}
