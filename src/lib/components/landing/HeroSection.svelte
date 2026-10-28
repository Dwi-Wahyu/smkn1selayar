<script lang="ts">
	import { IconArrowRight } from '@tabler/icons-svelte';
	import Reveal from '#lib/components/Reveal.svelte';
	import { prefersReducedMotion } from '#lib/animations/index.js';
	import { m } from '#lib/paraglide/messages.js';

	interface Profile {
		namaSekolah?: string;
		npsn?: string;
		statusSekolah?: string;
		akreditasi?: string | null;
		visi?: string;
		tahunBerdiri?: string | null;
	}

	interface Contacts {
		whatsapp?: string | null;
	}

	interface Props {
		profile?: Profile | null;
		contacts?: Contacts | null;
		programsCount?: number;
	}

	let { profile, programsCount = 0 }: Props = $props();

	let scrollY = $state(0);
	let isReducedMotion = $state(false);

	$effect(() => {
		isReducedMotion = prefersReducedMotion();
	});

	// Hitung pergeseran parallax halus (0.35x kecepatan scroll)
	const parallaxOffset = $derived.by(() => {
		if (isReducedMotion) return 0;
		const cleanScroll = Math.max(0, scrollY);
		// Dibatasi agar tidak melebihi batas area pergeseran aman
		return Math.min(Math.round(cleanScroll * 0.35), 400);
	});
</script>

<svelte:window bind:scrollY={scrollY} />

<section
	id="beranda"
	class="relative bg-slate-950 text-white min-h-[100vh] flex flex-col justify-between mb-16 sm:mb-20 lg:mb-24"
>
	<!-- Background Image dengan Foto Gedung / Lingkungan Kampus & Parallax Effect -->
	<div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
		<div
			class="absolute inset-x-0 -top-[20%] h-[140%] w-full will-change-transform"
			style="transform: translate3d(0, {parallaxOffset}px, 0);"
		>
			<img
				src="/hero.webp"
				srcset="/hero-400w.webp 400w, /hero-800w.webp 800w, /hero.webp 1200w"
				sizes="100vw"
				width="1200"
				height="857"
				alt="Kampus SMK Negeri 1 Selayar"
				class="w-full h-full object-cover object-center filter brightness-70 contrast-105"
				loading="eager"
				fetchpriority="high"
				decoding="async"
			/>
		</div>
		<!-- Multi-layer Gradient Overlay untuk Legibility & Kontras Maksimal -->
		<div class="absolute inset-0 bg-linear-to-b from-slate-950/90 via-slate-900/80 to-slate-950/95"></div>
	</div>

	<!-- Content Container (Seluruh Komponen & Teks Ditengah Secara Vertikal) -->
	<div
		class="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 lg:pt-36 pb-16 sm:pb-20 lg:pb-24 text-center flex-1 flex flex-col items-center justify-center"
	>
		<!-- Main Headline (Ditengah) - Dirender langsung tanpa blokir opacity JS untuk FCP & LCP instan -->
		<div class="max-w-4xl mx-auto">
			<h1 class="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
				{m.hero_headline_1()} <br class="hidden sm:inline" />
				<span>{m.hero_headline_2()}</span> {m.hero_headline_3()}
			</h1>
		</div>

		<!-- Sub-headline / Deskripsi Realistis (Ditengah) -->
		<div class="max-w-3xl mx-auto mt-6">
			<p class="text-base sm:text-lg lg:text-xl text-slate-200/90 leading-relaxed font-normal">
				{m.hero_description()}
			</p>
		</div>

		<!-- Satu-satunya CTA: "Informasi Terbaru" (Ditengah) -->
		<div class="mt-8 flex justify-center">
			<a
				href="#berita"
				class="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl font-bold text-base sm:text-lg bg-blue-600 hover:bg-blue-500 text-white shadow-xl hover:shadow-blue-500/30 transition-all transform active:scale-95"
			>
				<span>{m.hero_cta_ppdb()}</span>
				<IconArrowRight size={20} stroke={2.5} />
			</a>
		</div>
	</div>

	<!-- 4 Stat Counter Bar (Berada pas di tengah batas hero section dengan section berikutnya) -->
	<div class="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full translate-y-1/2">
		<Reveal preset="slide-up" delay={350} duration={650}>
			<div
				class="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xl shadow-slate-950/20 dark:shadow-black/70 p-6 sm:p-8 lg:p-10 backdrop-blur-sm"
			>
				<div class="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center">
					<!-- Stat 1: Program Keahlian Vokasi -->
					<div class="space-y-1.5 sm:px-3 flex flex-col items-center justify-center">
						<div class="text-3xl sm:text-4xl lg:text-5xl font-black text-amber-500 dark:text-amber-400 tracking-tight">{programsCount}</div>
						<div class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">Program Keahlian</div>
						<div class="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">Pilihan Konsentrasi Unggulan</div>
					</div>

					<!-- Stat 2: Uji Kompetensi Keahlian -->
					<div class="space-y-1.5 sm:px-3 border-l border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center">
						<div class="text-3xl sm:text-4xl lg:text-5xl font-black text-blue-600 dark:text-sky-400 tracking-tight">100%</div>
						<div class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">Uji Kompetensi Keahlian</div>
						<div class="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">Standar Dunia Industri</div>
					</div>

					<!-- Stat 3: Mitra Dunia Industri -->
					<div class="space-y-1.5 sm:px-3 pt-4 sm:pt-0 border-t sm:border-t-0 lg:border-l border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center">
						<div class="text-3xl sm:text-4xl lg:text-5xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">15+</div>
						<div class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">Mitra Dunia Industri</div>
						<div class="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">Penyaluran Magang &amp; PKL</div>
					</div>

					<!-- Stat 4: Tahun Berdiri -->
					<div class="space-y-1.5 sm:px-3 pt-4 sm:pt-0 border-t sm:border-t-0 border-l border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center">
						<div class="text-3xl sm:text-4xl lg:text-5xl font-black text-indigo-600 dark:text-indigo-400 tracking-tight">{profile?.tahunBerdiri || '2012'}</div>
						<div class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">Tahun Berdiri</div>
						<div class="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">Dedikasi Pendidikan Vokasi</div>
					</div>
				</div>
			</div>
		</Reveal>
	</div>
</section>
