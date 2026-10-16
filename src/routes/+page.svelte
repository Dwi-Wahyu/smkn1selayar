<script lang="ts">
	import type { PageProps } from './$types.js';
	import Navbar from '#lib/components/landing/Navbar.svelte';
	import HeroSection from '#lib/components/landing/HeroSection.svelte';
	// import QuickActionSection from '#lib/components/landing/QuickActionSection.svelte';
	// import PpdbBannerSection from '#lib/components/landing/PpdbBannerSection.svelte';
	import StudyProgramsSection from '#lib/components/landing/StudyProgramsSection.svelte';
	import PrincipalGreetingSection from '#lib/components/landing/PrincipalGreetingSection.svelte';
	import VisionMissionSection from '#lib/components/landing/VisionMissionSection.svelte';
	import NewsSection from '#lib/components/landing/NewsSection.svelte';
	import GallerySection from '#lib/components/landing/GallerySection.svelte';
	import PartnersSection from '#lib/components/landing/PartnersSection.svelte';
	import Footer from '#lib/components/landing/Footer.svelte';
	import { getResponsiveSrcSet } from '#lib/utils/image.js';

	let { data }: PageProps = $props();

	const pageTitle = $derived(
		`${data.profile?.namaSekolah || 'SMK Negeri 5 Selayar'} - Keunggulan Vokasi Maritim & Teknologi`
	);
	const pageDesc = $derived(
		`Website Resmi ${data.profile?.namaSekolah || 'SMK Negeri 5 Selayar'}, sekolah kejuruan kemaritiman dan teknologi di Kabupaten Kepulauan Selayar. Program keahlian NKPI, APAPL, dan TKJ.`
	);
	const heroSrcSet = getResponsiveSrcSet('/hero.webp', 'hero');
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="description" content={pageDesc} />
	<meta property="og:title" content={pageTitle} />
	<meta property="og:description" content={pageDesc} />
	<meta property="og:image" content="/hero.webp" />
	<meta property="og:type" content="website" />
	<link
		rel="preload"
		as="image"
		href="/hero.webp"
		imagesrcset={heroSrcSet}
		imagesizes="100vw"
		fetchpriority="high"
	/>
</svelte:head>

<div class="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased selection:bg-blue-600 selection:text-white">
	<!-- Official Top Header & Navbar -->
	<Navbar contacts={data.contacts} />

	<!-- Main Content Sections -->
	<main class="flex-1">
		<!-- 1. Hero Section (dengan 4 floating stat counters di tengah border vertikal) -->
		<HeroSection profile={data.profile} contacts={data.contacts} />

		<!-- 2. Quick Action Section (Belum dibutuhkan pada landing page, dikomentari terlebih dahulu) -->
		<!-- <QuickActionSection contacts={data.contacts} /> -->

		<!-- 2. Warta Penerimaan Siswa Baru (Dikomentari terlebih dahulu atas permintaan user) -->
		<!-- <PpdbBannerSection contacts={data.contacts} /> -->

		<!-- 3. Study Programs (3 Jurusan Vokasi) -->
		<!-- <StudyProgramsSection programs={data.programs} /> -->

		<!-- 4. Sambutan Kepala Sekolah (Slogan & Foto Asli di Kiri, Sambutan di Kanan) -->
		<PrincipalGreetingSection profile={data.profile} />

		<!-- 5. Visi, Misi & Tujuan Sekolah (Section Mandiri) -->
		<VisionMissionSection profile={data.profile} />

		<!-- 6. Berita, Pengumuman & Prestasi Siswa -->
		<NewsSection news={data.news} categories={data.categories} />

		<!-- 6. Galeri Dokumentasi Aktivitas Sekolah -->
		<GallerySection gallery={data.gallery} />

		<!-- 7. Kemitraan DU/DI Industri -->
		<PartnersSection partners={data.partners} />
	</main>

	<!-- Official Institutional Footer -->
	<Footer contacts={data.contacts} profile={data.profile} />
</div>
