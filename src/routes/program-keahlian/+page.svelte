<script lang="ts">
	import type { PageProps } from './$types.js';
	import Navbar from '#lib/components/landing/Navbar.svelte';
	import Footer from '#lib/components/landing/Footer.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';
	import {
		IconSearch,
		IconShip,
		IconFish,
		IconDeviceLaptop,
		IconCertificate,
		IconArrowRight,
		IconCircleCheck,
		IconChevronRight,
		IconReload,
		IconSchool,
		IconExternalLink,
		IconX
	} from '@tabler/icons-svelte';

	interface StudyProgram {
		id: number;
		nama: string;
		kode: string;
		slug: string;
		deskripsiSingkat?: string | null;
		deskripsiLengkap: string;
		prospekKarir?: string | null;
		gambarSampul?: string | null;
		icon?: string | null;
		urutan: number;
		statusAktif?: boolean;
	}

	let { data }: PageProps = $props();

	let searchQuery = $state('');
	let debouncedQuery = $state('');
	let searchTimeout: ReturnType<typeof setTimeout> | null = null;
	let reloadTrigger = $state(0);
	let selectedProgram = $state<StudyProgram | null>(null);

	let currentPromise = $derived.by<Promise<StudyProgram[]>>(() => {
		if (reloadTrigger > 0 && !debouncedQuery) {
			return fetchPrograms('');
		}
		if (debouncedQuery) {
			return fetchPrograms(debouncedQuery);
		}
		return data.programsPromise;
	});

	async function fetchPrograms(q: string): Promise<StudyProgram[]> {
		const params = new URLSearchParams();
		if (q && q.trim()) params.set('q', q.trim());
		const res = await fetch(`/api/program-keahlian?${params.toString()}`);
		if (!res.ok) {
			throw new Error('Gagal memuat data program keahlian');
		}
		const json = await res.json();
		return json.programs || [];
	}

	function handleSearchInput(e: Event) {
		const val = (e.target as HTMLInputElement).value;
		searchQuery = val;
		if (searchTimeout) clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			debouncedQuery = val.trim();
		}, 300);
	}

	function resetFilter() {
		searchQuery = '';
		debouncedQuery = '';
		reloadTrigger++;
	}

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
					iconBox: 'bg-blue-600 text-white',
					gradient: 'from-blue-600 to-indigo-700'
				};
			case 'APAPL':
				return {
					badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900',
					iconBox: 'bg-emerald-600 text-white',
					gradient: 'from-emerald-600 to-teal-700'
				};
			case 'TKJ':
				return {
					badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-900',
					iconBox: 'bg-amber-600 text-white',
					gradient: 'from-amber-600 to-orange-700'
				};
			default:
				return {
					badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-900',
					iconBox: 'bg-blue-600 text-white',
					gradient: 'from-blue-600 to-blue-800'
				};
		}
	}

	function openModal(prog: StudyProgram) {
		selectedProgram = prog;
	}

	function closeModal() {
		selectedProgram = null;
	}
</script>

<svelte:head>
	<title>{m.programs_archive_page_title()} - {data.profile?.namaSekolah || 'SMKN 1 Selayar'}</title>
	<meta
		name="description"
		content={m.programs_archive_page_desc()}
	/>
</svelte:head>

<div class="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased selection:bg-blue-600 selection:text-white">
	<!-- Navbar -->
	<Navbar contacts={data.contacts} />

	<main class="flex-1">
		<!-- Header Banner -->
		<section class="bg-linear-to-b from-slate-900 via-slate-900 to-slate-950 text-white pt-32 sm:pt-36 lg:pt-40 pb-14 sm:pb-20 border-b border-slate-800">
			<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<!-- Breadcrumb -->
				<nav class="flex items-center gap-1.5 text-xs text-slate-400 mb-6" aria-label="Breadcrumb">
					<a href="/" class="hover:text-white transition-colors">{m.nav_home()}</a>
					<IconChevronRight size={14} class="text-slate-500" />
					<span class="text-blue-400 font-semibold">{m.programs_archive_page_title()}</span>
				</nav>

				<div class="max-w-3xl space-y-3">
					<h1 class="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
						{m.programs_title()}
					</h1>
					<p class="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
						{m.programs_archive_page_desc()}
					</p>
				</div>
			</div>
		</section>

		<!-- Main Content Area: Filter & Lazy Loaded Programs Grid -->
		<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
			<!-- Filter & Search Toolbar -->
			<div class="mb-10">
				<div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
					<!-- Search Box -->
					<div class="relative flex-1">
						<IconSearch size={18} class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
						<input
							type="text"
							value={searchQuery}
							oninput={handleSearchInput}
							placeholder={m.programs_search_placeholder()}
							class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
						/>
					</div>

					{#if searchQuery}
						<div class="flex items-center gap-3 shrink-0">
							<button
								type="button"
								onclick={resetFilter}
								title="Reset filter"
								aria-label="Reset filter"
								class="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
							>
								<IconReload size={18} />
							</button>
						</div>
					{/if}
				</div>
			</div>

			<!-- Lazy Loading Container via {#await} with Skeleton Loader -->
			{#await currentPromise}
				<!-- Full Skeleton Loader Shimmer Grid -->
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" aria-label="Memuat program keahlian">
					{#each Array(6) as _, i}
						<div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs animate-pulse flex flex-col justify-between">
							<div>
								<!-- Skeleton Thumbnail Image -->
								<div class="h-56 w-full bg-slate-200 dark:bg-slate-800"></div>

								<!-- Skeleton Body Content -->
								<div class="p-6 space-y-4">
									<div class="flex items-center justify-between">
										<div class="h-5 w-20 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
										<div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
									</div>

									<div class="h-7 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>

									<div class="space-y-2 pt-1">
										<div class="h-3.5 w-full bg-slate-200 dark:bg-slate-800 rounded"></div>
										<div class="h-3.5 w-5/6 bg-slate-200 dark:bg-slate-800 rounded"></div>
										<div class="h-3.5 w-2/3 bg-slate-200 dark:bg-slate-800 rounded"></div>
									</div>

									<!-- Skeleton Competency Points -->
									<div class="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
										<div class="h-3 w-4/5 bg-slate-200 dark:bg-slate-800 rounded"></div>
										<div class="h-3 w-3/5 bg-slate-200 dark:bg-slate-800 rounded"></div>
									</div>
								</div>
							</div>

							<!-- Skeleton Button -->
							<div class="p-6 pt-0">
								<div class="h-10 w-full bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
							</div>
						</div>
					{/each}
				</div>
			{:then programs}
				{#if programs.length === 0}
					<!-- Empty State -->
					<div class="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-xs max-w-lg mx-auto">
						<div class="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-4">
							<IconSchool size={32} />
						</div>
						<h3 class="text-lg font-bold text-slate-800 dark:text-slate-200">
							{m.programs_empty_title()}
						</h3>
						<p class="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm mx-auto leading-relaxed">
							{m.programs_empty_desc()}
						</p>
						<button
							type="button"
							onclick={resetFilter}
							class="mt-6 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
						>
							{m.programs_show_all()}
						</button>
					</div>
				{:else}
					<!-- Program Keahlian Cards Grid -->
					<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
						{#each programs as prog, index (prog.id)}
							{@const IconComponent = getProgramIcon(prog.kode)}
							{@const colors = getProgramColor(prog.kode)}
							<div
								class="program-card-reveal group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-2xl hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all duration-300 flex flex-col justify-between"
								style="--card-index: {index};"
							>
								<div>
									<!-- Cover Image with Overlay -->
									<a
										href="/program-keahlian/{prog.slug}"
										class="relative h-56 w-full overflow-hidden bg-slate-900 block"
									>
										<img
											src={getOptimizedImageUrl(prog.gambarSampul)}
											srcset={getResponsiveSrcSet(
												prog.gambarSampul || '/hero.webp',
												prog.gambarSampul ? 'programs' : 'hero'
											)}
											sizes="(max-width: 768px) 92vw, (max-width: 1024px) 45vw, 380px"
											width="400"
											height="224"
											alt={prog.nama}
											class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
											loading="lazy"
											decoding="async"
											onerror={(e) => {
												const target = e.currentTarget as HTMLImageElement;
												target.removeAttribute('srcset');
												target.src = '/hero.webp';
											}}
										/>
										<div class="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/30 to-transparent"></div>
									</a>

									<!-- Body Content -->
									<div class="p-6 space-y-3.5">
										<h2 class="text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
											<a href="/program-keahlian/{prog.slug}">
												{prog.nama}
											</a>
										</h2>

										<p class="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
											{prog.deskripsiSingkat}
										</p>

										<!-- Feature Checkpoints -->
										<div class="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2 text-xs text-slate-600 dark:text-slate-400 font-medium">
											<div class="flex items-center gap-2">
												<IconCircleCheck size={16} class="text-emerald-500 shrink-0" />
												<span>Kurikulum Berbasis Standar Industri</span>
											</div>
											<div class="flex items-center gap-2">
												<IconCircleCheck size={16} class="text-emerald-500 shrink-0" />
												<span>Uji Sertifikasi Kompetensi Resmi BNSP</span>
											</div>
										</div>
									</div>
								</div>

								<!-- Actions Buttons -->
								<div class="p-6 pt-0 grid grid-cols-2 gap-2">
									<button
										type="button"
										onclick={() => openModal(prog)}
										class="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
									>
										<span>Modal Info</span>
									</button>

									<a
										href="/program-keahlian/{prog.slug}"
										class="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-500 transition-colors shadow-2xs"
									>
										<span>{m.programs_detail_btn()}</span>
										<IconArrowRight size={14} />
									</a>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			{:catch error}
				<!-- Error State -->
				<div class="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-red-200 dark:border-red-900/50 p-8 shadow-xs max-w-lg mx-auto">
					<div class="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-500 flex items-center justify-center mx-auto mb-4">
						<IconReload size={30} />
					</div>
					<h3 class="text-lg font-bold text-slate-900 dark:text-white">
						Gagal Memuat Data
					</h3>
					<p class="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm mx-auto leading-relaxed">
						{error?.message || 'Terjadi gangguan jaringan saat memuat daftar program keahlian.'}
					</p>
					<button
						type="button"
						onclick={resetFilter}
						class="mt-6 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
					>
						Coba Muat Ulang
					</button>
				</div>
			{/await}
		</section>
	</main>

	<!-- Quick Detail Modal -->
	{#if selectedProgram}
		<div
			class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-xs"
			role="dialog"
			aria-modal="true"
			aria-label="Detail Program Keahlian"
		>
			<div
				class="absolute inset-0"
				onclick={closeModal}
				role="button"
				tabindex="0"
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') closeModal();
				}}
				aria-label="Tutup modal"
			></div>

			<div class="relative z-10 w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-5">
				<div class="flex items-start justify-between gap-4">
					<div>
						<span class="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold uppercase bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300">
							Kode: {selectedProgram.kode}
						</span>
						<h3 class="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">
							{selectedProgram.nama}
						</h3>
					</div>
					<button
						type="button"
						onclick={closeModal}
						class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
					>
						<IconX size={20} />
					</button>
				</div>

				{#if selectedProgram.gambarSampul}
					<div class="rounded-xl overflow-hidden max-h-64 border border-slate-200 dark:border-slate-800 bg-slate-900">
						<img
							src={getOptimizedImageUrl(selectedProgram.gambarSampul)}
							alt={selectedProgram.nama}
							class="w-full h-full object-cover"
							onerror={(e) => {
								(e.currentTarget as HTMLImageElement).src = '/hero.webp';
							}}
						/>
					</div>
				{/if}

				<div class="prose prose-slate dark:prose-invert max-w-none text-sm leading-relaxed">
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					{@html selectedProgram.deskripsiLengkap}
				</div>

				{#if selectedProgram.prospekKarir}
					<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
						<div class="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
							Peluang & Prospek Karir Lulusan
						</div>
						<div class="prose prose-slate dark:prose-invert max-w-none text-xs leading-relaxed">
							<!-- eslint-disable-next-line svelte/no-at-html-tags -->
							{@html selectedProgram.prospekKarir}
						</div>
					</div>
				{/if}

				<div class="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
					<a
						href="/program-keahlian/{selectedProgram.slug}"
						class="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
					>
						<span>Buka Halaman Penuh</span>
						<IconExternalLink size={14} />
					</a>

					<button
						type="button"
						onclick={closeModal}
						class="px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
					>
						Tutup
					</button>
				</div>
			</div>
		</div>
	{/if}

	<Footer profile={data.profile} contacts={data.contacts} />
</div>

<style>
	@keyframes cardFadeIn {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.program-card-reveal {
		animation: cardFadeIn 0.45s ease-out both;
		animation-delay: calc(var(--card-index, 0) * 0.08s);
	}
</style>
