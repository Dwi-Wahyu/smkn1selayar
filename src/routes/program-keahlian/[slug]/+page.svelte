<script lang="ts">
	import type { PageProps } from './$types.js';
	import Navbar from '#lib/components/landing/Navbar.svelte';
	import Footer from '#lib/components/landing/Footer.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';
	import {
		IconChevronRight,
		IconArrowLeft,
		IconShip,
		IconFish,
		IconDeviceLaptop,
		IconCertificate,
		IconCircleCheck,
		IconBriefcase,
		IconSchool,
		IconClock,
		IconAward,
		IconArrowRight
	} from '@tabler/icons-svelte';

	let { data }: PageProps = $props();

	function getProgramIcon(kode: string) {
		switch (kode?.toUpperCase()) {
			case 'NKPI':
				return IconShip;
			case 'APAPL':
				return IconFish;
			case 'TKJ':
				return IconDeviceLaptop;
			default:
				return IconCertificate;
		}
	}

	function getProgramColor(kode: string) {
		switch (kode?.toUpperCase()) {
			case 'NKPI':
				return {
					badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-900',
					iconBox: 'bg-blue-600 text-white'
				};
			case 'APAPL':
				return {
					badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900',
					iconBox: 'bg-emerald-600 text-white'
				};
			case 'TKJ':
				return {
					badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-900',
					iconBox: 'bg-amber-600 text-white'
				};
			default:
				return {
					badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-900',
					iconBox: 'bg-blue-600 text-white'
				};
		}
	}

	const colors = $derived(getProgramColor(data.program.kode));
	const IconComp = $derived(getProgramIcon(data.program.kode));
</script>

<svelte:head>
	<title>{data.program.nama} - {data.profile?.namaSekolah || 'SMK Negeri 1 Selayar'}</title>
	<meta
		name="description"
		content={data.program.deskripsiSingkat || `Program Keahlian ${data.program.nama} di SMK Negeri 1 Selayar.`}
	/>
</svelte:head>

<div class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 flex flex-col justify-between">
	<Navbar />

	<main class="grow pt-28 pb-20 md:pt-38">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<!-- Breadcrumbs -->
			<nav class="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-6 flex-wrap" aria-label="Breadcrumb">
				<a href="/" class="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
					{m.nav_home()}
				</a>
				<IconChevronRight size={14} class="text-slate-400" />
				<a href="/program-keahlian" class="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
					{m.programs_archive_page_title()}
				</a>
				<IconChevronRight size={14} class="text-slate-400" />
				<span class="text-slate-800 dark:text-slate-200 font-bold truncate max-w-xs sm:max-w-md">
					{data.program.nama}
				</span>
			</nav>

			<!-- Back Button -->
			<div class="mb-6">
				<a
					href="/program-keahlian"
					class="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
				>
					<IconArrowLeft size={16} />
					<span>{m.programs_back_to_list()}</span>
				</a>
			</div>

			<!-- Main Detail Grid -->
			<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
				<!-- Content Column (8 cols) -->
				<div class="lg:col-span-8 space-y-8">
					<!-- Hero Header Card -->
					<div class="relative overflow-hidden rounded-3xl bg-linear-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-8 sm:p-10 border border-slate-800 shadow-xl">
						<div class="flex items-center gap-3 mb-4">
							<span class="inline-flex items-center px-3 py-1 rounded-lg text-xs font-extrabold uppercase border backdrop-blur-md shadow-xs {colors.badge}">
								Kode: {data.program.kode}
							</span>
							<div class="w-8 h-8 rounded-lg flex items-center justify-center {colors.iconBox}">
								<IconComp size={18} />
							</div>
						</div>

						<h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
							{data.program.nama}
						</h1>

						{#if data.program.deskripsiSingkat}
							<p class="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
								{data.program.deskripsiSingkat}
							</p>
						{/if}
					</div>

					<!-- Cover Image Banner -->
					<div class="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 shadow-md">
						<img
							src={getOptimizedImageUrl(data.program.gambarSampul)}
							srcset={getResponsiveSrcSet(
								data.program.gambarSampul || '/hero.webp',
								data.program.gambarSampul ? 'programs' : 'hero'
							)}
							sizes="(max-width: 1024px) 100vw, 800px"
							width="800"
							height="450"
							alt={data.program.nama}
							class="w-full h-auto aspect-16/9 object-cover"
							loading="lazy"
							decoding="async"
							onerror={(e) => {
								const target = e.currentTarget as HTMLImageElement;
								target.removeAttribute('srcset');
								target.src = '/hero.webp';
							}}
						/>
					</div>

					<!-- Full Description Content -->
					<div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-10 shadow-xs space-y-6">
						<h2 class="text-xl font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-4">
							Kurikulum & Gambaran Program
						</h2>

						<div class="prose prose-slate dark:prose-invert max-w-none text-sm sm:text-base leading-relaxed">
							<!-- eslint-disable-next-line svelte/no-at-html-tags -->
							{@html data.program.deskripsiLengkap}
						</div>
					</div>

					<!-- Career Prospects Card -->
					{#if data.program.prospekKarir}
						<div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-10 shadow-xs space-y-4">
							<div class="flex items-center gap-3 text-blue-600 dark:text-blue-400">
								<div class="p-2.5 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
									<IconBriefcase size={22} />
								</div>
								<h2 class="text-xl font-bold text-slate-900 dark:text-white">
									Peluang & Prospek Karir Lulusan
								</h2>
							</div>

							<div class="prose prose-slate dark:prose-invert max-w-none text-sm sm:text-base leading-relaxed pl-1">
								<!-- eslint-disable-next-line svelte/no-at-html-tags -->
								{@html data.program.prospekKarir}
							</div>
						</div>
					{/if}
				</div>

				<!-- Sidebar Column (4 cols) -->
				<aside class="lg:col-span-4 space-y-6">
					<!-- Quick Specs Card -->
					<div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-xs space-y-5">
						<h3 class="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
							<IconSchool size={18} class="text-blue-600 dark:text-blue-400" />
							<span>Informasi Jurusan</span>
						</h3>

						<div class="space-y-4 text-xs sm:text-sm">
							<div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/60">
								<span class="text-slate-500 dark:text-slate-400">Kode Jurusan</span>
								<span class="font-bold text-slate-800 dark:text-slate-200 uppercase">{data.program.kode}</span>
							</div>

							<div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/60">
								<span class="text-slate-500 dark:text-slate-400">Jenjang</span>
								<span class="font-bold text-slate-800 dark:text-slate-200">SMK (3 Tahun)</span>
							</div>

							<div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/60">
								<span class="text-slate-500 dark:text-slate-400">Kurikulum</span>
								<span class="font-bold text-slate-800 dark:text-slate-200">Kurikulum Merdeka</span>
							</div>

							<div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/60">
								<span class="text-slate-500 dark:text-slate-400">Sertifikasi</span>
								<span class="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
									<IconAward size={16} />
									<span>BNSP / Standar Industri</span>
								</span>
							</div>
						</div>

						<div class="pt-2">
							<a
								href="/#kontak"
								class="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white transition-colors shadow-md"
							>
								<span>Konsultasi Pendaftaran PPDB</span>
								<IconArrowRight size={16} />
							</a>
						</div>
					</div>

					<!-- Other Programs Card -->
					{#if data.otherPrograms.length > 0}
						<div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-xs space-y-4">
							<h3 class="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
								{m.programs_other_title()}
							</h3>

							<div class="space-y-3">
								{#each data.otherPrograms as other}
									{@const otherColor = getProgramColor(other.kode)}
									<a
										href="/program-keahlian/{other.slug}"
										class="group flex items-center gap-3.5 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/60 border border-transparent hover:border-slate-200 dark:hover:border-slate-700/60 transition-all"
									>
										<div class="relative w-16 h-14 rounded-xl overflow-hidden bg-slate-800 shrink-0">
											<img
												src={getOptimizedImageUrl(other.gambarSampul)}
												alt={other.nama}
												class="w-full h-full object-cover group-hover:scale-105 transition-transform"
												onerror={(e) => {
													(e.currentTarget as HTMLImageElement).src = '/hero.webp';
												}}
											/>
										</div>

										<div class="min-w-0 grow">
											<span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase mb-0.5 {otherColor.badge}">
												{other.kode}
											</span>
											<h4 class="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
												{other.nama}
											</h4>
										</div>
									</a>
								{/each}
							</div>
						</div>
					{/if}
				</aside>
			</div>
		</div>
	</main>

	<Footer profile={data.profile} contacts={data.contacts} />
</div>
