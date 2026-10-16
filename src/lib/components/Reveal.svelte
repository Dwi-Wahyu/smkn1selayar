<!--
  @component Reveal
  @description Komponen wrapper zero-dependency scroll-reveal bertenaga Web Animations API (WAAPI)
  dan IntersectionObserver untuk Svelte 5 & SvelteKit.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { RevealPreset } from '#lib/animations/reveal.js';
	import { reveal } from '#lib/animations/reveal.js';
	import { staggerChildren } from '#lib/animations/stagger.js';

	interface Props extends HTMLAttributes<HTMLElement> {
		/**
		 * Preset gerakan animasi.
		 * @default 'slide-up'
		 */
		preset?: RevealPreset;

		/**
		 * Durasi animasi dalam milidetik.
		 * @default 600
		 */
		duration?: number;

		/**
		 * Penundaan sebelum animasi dimulai (milidetik).
		 * @default 0
		 */
		delay?: number;

		/**
		 * Kurva kecepatan (timing function).
		 * @default 'cubic-bezier(0.22, 1, 0.36, 1)'
		 */
		easing?: string;

		/**
		 * Ambang batas IntersectionObserver (0.0 - 1.0).
		 * @default 0.15
		 */
		threshold?: number;

		/**
		 * Margin root IntersectionObserver.
		 * @default '0px 0px -10% 0px'
		 */
		rootMargin?: string;

		/**
		 * Apakah animasi hanya dipicu satu kali saja.
		 * @default true
		 */
		once?: boolean;

		/**
		 * Jeda waktu bertingkat (ms) antar elemen anak langsung jika ingin stagger.
		 * @default 0
		 */
		stagger?: number;

		/**
		 * Menghormati preferensi prefers-reduced-motion pengguna.
		 * @default true
		 */
		respectReducedMotion?: boolean;

		/**
		 * Menjalankan animasi seketika tanpa menunggu IntersectionObserver.
		 * @default false
		 */
		immediate?: boolean;

		/**
		 * Tag HTML elemen root yang dihasilkan.
		 * @default 'div'
		 */
		as?: string;

		/**
		 * Class tambahan untuk elemen.
		 */
		class?: string;

		/**
		 * Slot konten anak.
		 */
		children?: Snippet;
	}

	let {
		preset = 'slide-up',
		duration = 600,
		delay = 0,
		easing,
		threshold,
		rootMargin,
		once = true,
		stagger = 0,
		respectReducedMotion = true,
		immediate = false,
		as = 'div',
		class: className = '',
		children,
		...restProps
	}: Props = $props();

	let element = $state<HTMLElement | null>(null);

	$effect(() => {
		if (!element) return;

		if (stagger > 0) {
			const cleanup = staggerChildren(element, {
				preset,
				duration,
				delay,
				easing,
				threshold,
				rootMargin,
				once,
				stagger,
				respectReducedMotion,
				immediate
			});
			return cleanup;
		} else {
			const actionReturn = reveal(element, {
				preset,
				duration,
				delay,
				easing,
				threshold,
				rootMargin,
				once,
				respectReducedMotion,
				immediate
			});

			return () => {
				actionReturn.destroy();
			};
		}
	});
</script>

<svelte:element this={as} bind:this={element} class={className} {...restProps}>
	{#if children}
		{@render children()}
	{/if}
</svelte:element>
