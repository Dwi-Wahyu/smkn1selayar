/**
 * @file reveal.ts
 * @description Zero-dependency Web Animations API (WAAPI) + IntersectionObserver
 * scroll-reveal system for SvelteKit.
 */

import { prefersReducedMotion } from './prefers-reduced-motion.js';

export type RevealPreset =
	| 'fade'
	| 'slide-up'
	| 'slide-down'
	| 'slide-left'
	| 'slide-right'
	| 'zoom-in';

export interface RevealOptions {
	/**
	 * Preset animasi yang digunakan.
	 * @default 'slide-up'
	 */
	preset?: RevealPreset;

	/**
	 * Durasi animasi dalam milidetik.
	 * @default 600
	 */
	duration?: number;

	/**
	 * Penundaan sebelum animasi dimulai (ms), atau fungsi penghitung delay.
	 * @default 0
	 */
	delay?: number | ((index?: number) => number);

	/**
	 * Kurva transisi (timing function) Web Animations API.
	 * @default 'cubic-bezier(0.22, 1, 0.36, 1)'
	 */
	easing?: string;

	/**
	 * Ambang batas visibilitas sebelum animasi dipicu (0.0 - 1.0).
	 * @default 0.15
	 */
	threshold?: number;

	/**
	 * Margin root IntersectionObserver (misal '0px 0px -10% 0px').
	 * @default '0px 0px -10% 0px'
	 */
	rootMargin?: string;

	/**
	 * Apakah animasi hanya dipicu sekali atau setiap kali elemen masuk viewport.
	 * @default true
	 */
	once?: boolean;

	/**
	 * Nilai stagger (ms) jika diterapkan pada daftar anak.
	 * @default 0
	 */
	stagger?: number;

	/**
	 * Apakah menghormati preferensi reduced-motion pengguna.
	 * @default true
	 */
	respectReducedMotion?: boolean;

	/**
	 * Jika true, animasi berjalan langsung tanpa menunggu IntersectionObserver (misal untuk Hero section).
	 * @default false
	 */
	immediate?: boolean;
}

export interface RevealActionReturn {
	destroy: () => void;
	update?: (newOptions: RevealOptions) => void;
}

/**
 * Peta definisi keyframe awal dan akhir untuk tiap preset animasi.
 */
export const PRESET_KEYFRAMES: Record<
	RevealPreset,
	{ start: Keyframe; end: Keyframe }
> = {
	fade: {
		start: { opacity: 0 },
		end: { opacity: 1 }
	},
	'slide-up': {
		start: { opacity: 0, transform: 'translateY(24px)' },
		end: { opacity: 1, transform: 'translateY(0)' }
	},
	'slide-down': {
		start: { opacity: 0, transform: 'translateY(-24px)' },
		end: { opacity: 1, transform: 'translateY(0)' }
	},
	'slide-left': {
		start: { opacity: 0, transform: 'translateX(32px)' },
		end: { opacity: 1, transform: 'translateX(0)' }
	},
	'slide-right': {
		start: { opacity: 0, transform: 'translateX(-32px)' },
		end: { opacity: 1, transform: 'translateX(0)' }
	},
	'zoom-in': {
		start: { opacity: 0, transform: 'scale(0.94)' },
		end: { opacity: 1, transform: 'scale(1)' }
	}
};

/**
 * Menempelkan perilaku animasi scroll-reveal pada sebuah elemen HTML.
 * Dapat digunakan sebagai Svelte action `use:reveal={options}` atau dipanggil langsung.
 *
 * @param node Elemen HTML yang akan dianimasikan
 * @param options Konfigurasi animasi
 * @returns Objek dengan method destroy dan update untuk pembersihan
 */
export function reveal(
	node: HTMLElement,
	options: RevealOptions = {}
): RevealActionReturn & (() => void) {
	// Guard SSR: kembalikan no-op jika berjalan di server
	if (typeof window === 'undefined') {
		const noop = Object.assign(() => {}, { destroy: () => {} });
		return noop;
	}

	let currentOptions = { ...options };

	const shouldRespectReducedMotion = currentOptions.respectReducedMotion !== false;
	if (shouldRespectReducedMotion && prefersReducedMotion()) {
		// Aksesibilitas: biarkan elemen tampil normal tanpa animasi jika reduced-motion aktif
		const noop = Object.assign(() => {}, { destroy: () => {} });
		return noop;
	}

	// Progressive enhancement: jika IntersectionObserver tidak didukung, biarkan elemen tampil
	if (typeof window.IntersectionObserver === 'undefined') {
		const noop = Object.assign(() => {}, { destroy: () => {} });
		return noop;
	}

	let observer: IntersectionObserver | null = null;
	let currentAnimation: Animation | null = null;
	let hasAnimated = false;

	function getPresetConfig(presetName?: RevealPreset) {
		const key = presetName && PRESET_KEYFRAMES[presetName] ? presetName : 'slide-up';
		return PRESET_KEYFRAMES[key];
	}

	function applyInitialStyles(presetName?: RevealPreset) {
		const { start } = getPresetConfig(presetName);
		node.style.opacity = '0';
		if (typeof start.transform === 'string') {
			node.style.transform = start.transform;
		}
		node.style.willChange = 'opacity, transform';
	}

	function resetStyles() {
		node.style.opacity = '';
		node.style.transform = '';
		node.style.willChange = '';
	}

	function playAnimation() {
		if (hasAnimated && currentOptions.once !== false) return;
		hasAnimated = true;

		const { start, end } = getPresetConfig(currentOptions.preset);
		const duration = currentOptions.duration ?? 600;
		const delayValue =
			typeof currentOptions.delay === 'function'
				? currentOptions.delay()
				: (currentOptions.delay ?? 0);
		const easing = currentOptions.easing ?? 'cubic-bezier(0.22, 1, 0.36, 1)';

		currentAnimation?.cancel();

		try {
			currentAnimation = node.animate([start, end], {
				duration,
				delay: Math.max(0, delayValue),
				easing,
				fill: 'forwards'
			});

			currentAnimation.onfinish = () => {
				// Kembalikan kendali styling ke stylesheet agar pseudo-class hover/transform tetap berfungsi
				resetStyles();
				try {
					currentAnimation?.cancel();
				} catch {
					// Abaikan jika animasi sudah dibatalkan
				}
			};
		} catch (error) {
			// Fallback aman jika WAAPI gagal
			resetStyles();
		}
	}

	function cleanup() {
		if (observer) {
			observer.disconnect();
			observer = null;
		}
		if (currentAnimation) {
			try {
				currentAnimation.cancel();
			} catch {
				// Abaikan error saat membatalkan animasi
			}
			currentAnimation = null;
		}
		resetStyles();
	}

	function setup() {
		cleanup();
		hasAnimated = false;

		if (currentOptions.immediate) {
			// Animasi langsung (misal: hero banner pada initial load)
			applyInitialStyles(currentOptions.preset);
			// Jalankan pada frame berikutnya agar initial style diterapkan terlebih dahulu
			requestAnimationFrame(() => {
				playAnimation();
			});
			return;
		}

		applyInitialStyles(currentOptions.preset);

		const threshold = currentOptions.threshold ?? 0.15;
		const rootMargin = currentOptions.rootMargin ?? '0px 0px -10% 0px';

		observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						playAnimation();
						if (currentOptions.once !== false && observer) {
							observer.unobserve(node);
						}
					} else if (currentOptions.once === false && hasAnimated) {
						// Reset kembali jika once: false
						hasAnimated = false;
						applyInitialStyles(currentOptions.preset);
					}
				}
			},
			{ threshold, rootMargin }
		);

		observer.observe(node);
	}

	setup();

	const actionReturn = Object.assign(
		() => cleanup(),
		{
			destroy: () => cleanup(),
			update: (newOptions: RevealOptions) => {
				currentOptions = { ...newOptions };
				setup();
			}
		}
	);

	return actionReturn;
}
