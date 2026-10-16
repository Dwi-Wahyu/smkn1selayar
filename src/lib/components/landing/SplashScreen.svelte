<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from '#lib/animations/prefers-reduced-motion.js';
	import { m } from '#lib/paraglide/messages.js';

	interface Profile {
		namaSekolah?: string | null;
		npsn?: string | null;
		akreditasi?: string | null;
	}

	interface Props {
		profile?: Profile | null;
		/**
		 * Durasi minimal tampilan splash screen dalam milidetik (default: 750ms).
		 * Memberikan waktu untuk apresiasi identitas sekolah dan transisi yang halus.
		 */
		minDurationMs?: number;
	}

	let { profile = null, minDurationMs = 750 }: Props = $props();

	// Rendered secara default saat SSR untuk mencegah flash of unstyled content (FOUC)
	let isVisible = $state(true);
	let isFadingOut = $state(false);
	let progress = $state(15);

	onMount(() => {
		// Hormati preferensi aksesibilitas pengguna (reduced motion)
		if (prefersReducedMotion()) {
			isVisible = false;
			return;
		}

		// Mulai animasi progress bar ke 100%
		requestAnimationFrame(() => {
			progress = 100;
		});

		// Timer untuk memulai fade-out setelah durasi minimal
		const fadeTimer = setTimeout(() => {
			isFadingOut = true;

			// Hapus dari DOM setelah durasi transisi CSS (500ms) selesai
			const unmountTimer = setTimeout(() => {
				isVisible = false;
			}, 500);

			return () => clearTimeout(unmountTimer);
		}, minDurationMs);

		return () => {
			clearTimeout(fadeTimer);
		};
	});

	function dismiss() {
		if (!isFadingOut) {
			isFadingOut = true;
			setTimeout(() => {
				isVisible = false;
			}, 300);
		}
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape' && isVisible) dismiss();
	}}
/>

{#if isVisible}
	<div
		role="status"
		aria-live="polite"
		aria-label="Memuat portal {profile?.namaSekolah || 'SMK Negeri 5 Selayar'}"
		class="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white dark:bg-slate-950 transition-all duration-500 motion-reduce:transition-none ease-out select-none {isFadingOut
			? 'opacity-0 scale-[1.02] pointer-events-none'
			: 'opacity-100 scale-100 pointer-events-auto'}"
	>
		<!-- Background Gradient Halus -->
		<div
			class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-50/50 via-white to-white dark:from-blue-950/20 dark:via-slate-950 dark:to-slate-950 pointer-events-none"
			aria-hidden="true"
		></div>

		<div class="relative z-10 flex flex-col items-center px-4 max-w-md mx-auto text-center">
			<!-- Logo Berdampingan (SMK Negeri 5 Selayar & Vokasi SMK Bisa Hebat) -->
			<div class="flex items-center justify-center gap-5 sm:gap-7">
				<!-- Logo Sekolah -->
				<div class="relative flex items-center justify-center">
					<img
						src="/logo.webp"
						alt="Logo {profile?.namaSekolah || 'SMK Negeri 5 Selayar'}"
						width="80"
						height="80"
						class="h-16 w-16 sm:h-20 sm:w-20 object-contain drop-shadow-sm transition-transform duration-700 hover:scale-105"
					/>
				</div>

				<!-- Garis Pemisah Vertikal Halus -->
				<div
					class="h-10 sm:h-12 w-px bg-slate-200 dark:bg-slate-800"
					aria-hidden="true"
				></div>

				<!-- Logo SMK Bisa Hebat Kemendikbud -->
				<div class="relative flex items-center justify-center">
					<img
						src="/smk-bisa-hebat.webp"
						alt="SMK Bisa SMK Hebat - Vokasi Kuat Menguatkan Indonesia"
						width="120"
						height="60"
						class="h-12 sm:h-14 w-auto object-contain drop-shadow-sm transition-transform duration-700 hover:scale-105"
					/>
				</div>
			</div>

			<!-- Teks Identitas Sekolah -->
			<div class="mt-6 space-y-1.5">
				<h2 class="text-sm sm:text-base font-bold tracking-wider text-slate-800 dark:text-slate-100 uppercase">
					{profile?.namaSekolah || 'SMK NEGERI 5 SELAYAR'}
				</h2>
				<p class="text-xs text-slate-500 dark:text-slate-400 font-medium">
					{m.splash_tagline()}
				</p>
			</div>
		</div>

		<!-- Skip Hint / Accessible Indicator -->
		<span class="sr-only">Halaman sedang dimuat. Tekan Escape untuk melewatinya.</span>
	</div>
{/if}
