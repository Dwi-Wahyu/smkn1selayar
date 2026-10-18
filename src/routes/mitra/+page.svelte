<script lang="ts">
	import type { PageProps } from './$types.js';
	import Navbar from '#lib/components/landing/Navbar.svelte';
	import Footer from '#lib/components/landing/Footer.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';
	import {
		IconSearch,
		IconBuildingSkyscraper,
		IconExternalLink,
		IconBriefcase,
		IconReload,
		IconChevronRight,
		IconBrandWhatsapp,
		IconArrowRight
	} from '@tabler/icons-svelte';

	interface Partner {
		id: number;
		nama: string;
		bidangKerjasama: string;
		deskripsi?: string | null;
		logo?: string | null;
		websiteUrl?: string | null;
		urutan: number;
		statusAktif?: boolean;
	}

	let { data }: PageProps = $props();

	let searchQuery = $state('');
	let debouncedQuery = $state('');
	let searchTimeout: ReturnType<typeof setTimeout> | null = null;
	let reloadTrigger = $state(0);

	let currentPromise = $derived.by<Promise<Partner[]>>(() => {
		// Re-trigger if reloadTrigger changes or debouncedQuery changes
		const q = debouncedQuery;
		const _ = reloadTrigger;
		return fetchPartners(q);
	});

	async function fetchPartners(q: string): Promise<Partner[]> {
		const params = new URLSearchParams();
		if (q && q.trim()) params.set('q', q.trim());
		const res = await fetch(`/api/mitra?${params.toString()}`);
		if (!res.ok) {
			throw new Error('Gagal memuat data mitra industri');
		}
		const json = await res.json();
		return json.partners || [];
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
</script>

<svelte:head>
	<title>{m.partners_archive_page_title()} - {data.profile?.namaSekolah || 'SMKN 1 Selayar'}</title>
	<meta
		name="description"
		content={m.partners_archive_page_desc()}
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
					<span class="text-blue-400 font-semibold">{m.partners_archive_page_title()}</span>
				</nav>

				<div class="max-w-3xl space-y-3">
					<h1 class="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
						{m.partners_title()}
					</h1>
					<p class="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
						{m.partners_archive_page_desc()}
					</p>
				</div>
			</div>
		</section>

		<!-- Main Content Area: Search Toolbar & Partners Grid -->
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
							placeholder={m.partners_search_placeholder()}
							class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all shadow-xs"
						/>
					</div>

					{#if searchQuery}
						<div class="flex items-center gap-3 shrink-0">
							<button
								type="button"
								onclick={resetFilter}
								title="Reset pencarian"
								aria-label="Reset pencarian"
								class="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer shadow-xs"
							>
								<IconReload size={18} />
							</button>
						</div>
					{/if}
				</div>
			</div>

			<!-- Lazy Loading Container via {#await} with Skeleton Loader -->
			{#await currentPromise}
				<!-- Skeleton Loader Grid -->
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8" aria-label="Memuat mitra industri">
					{#each Array(6) as _}
						<div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs animate-pulse flex flex-col justify-between space-y-6">
							<div class="space-y-4">
								<div class="w-14 h-14 rounded-2xl bg-slate-200 dark:bg-slate-800"></div>
								<div class="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
								<div class="h-6 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
								<div class="space-y-2 pt-1">
									<div class="h-3.5 w-full bg-slate-200 dark:bg-slate-800 rounded"></div>
									<div class="h-3.5 w-5/6 bg-slate-200 dark:bg-slate-800 rounded"></div>
								</div>
							</div>
							<div class="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
								<div class="h-4 w-28 bg-slate-200 dark:bg-slate-800 rounded"></div>
							</div>
						</div>
					{/each}
				</div>
			{:then partnersList}
				{#if partnersList.length === 0}
					<!-- Empty State -->
					<div class="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-xs max-w-lg mx-auto">
						<div class="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-4">
							<IconBuildingSkyscraper size={32} />
						</div>
						<h3 class="text-lg font-bold text-slate-800 dark:text-slate-200">
							{m.partners_empty_title()}
						</h3>
						<p class="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm mx-auto leading-relaxed">
							{m.partners_empty_desc()}
						</p>
						<button
							type="button"
							onclick={resetFilter}
							class="mt-6 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
						>
							{m.partners_show_all()}
						</button>
					</div>
				{:else}
					<!-- Partners Cards Grid -->
					<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
						{#each partnersList as partner (partner.id)}
							<div class="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-xs hover:shadow-xl hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all duration-300 flex flex-col justify-between">
								<div class="space-y-4">
									<!-- Logo & Icon Header -->
									<div class="flex items-center justify-between">
										<div class="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 p-2 flex items-center justify-center overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
											{#if partner.logo}
												<img
													src={getOptimizedImageUrl(partner.logo)}
													srcset={getResponsiveSrcSet(partner.logo, 'partners')}
													sizes="56px"
													width="56"
													height="56"
													alt={partner.nama}
													class="w-full h-full object-contain"
													loading="lazy"
													decoding="async"
													onerror={(e) => {
														const target = e.currentTarget as HTMLImageElement;
														target.style.display = 'none';
													}}
												/>
											{:else}
												<IconBuildingSkyscraper size={28} class="text-blue-600 dark:text-blue-400" />
											{/if}
										</div>
									</div>

									<!-- Title & Description -->
									<div>
										<h3 class="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
											{partner.nama}
										</h3>

										{#if partner.deskripsi}
											<p class="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
												{partner.deskripsi}
											</p>
										{/if}
									</div>
								</div>

								<!-- Card Footer -->
								<div class="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
									<span class="text-slate-400 font-medium">Mitra Resmi DU/DI</span>
									{#if partner.websiteUrl}
										<a
											href={partner.websiteUrl}
											target="_blank"
											rel="noopener noreferrer"
											class="inline-flex items-center gap-1.5 font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline transition-colors"
										>
											<span>{m.partners_visit_website()}</span>
											<IconExternalLink size={14} />
										</a>
									{/if}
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
						{error?.message || 'Terjadi gangguan jaringan saat memuat daftar mitra industri.'}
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

			<!-- Bottom CTA Partnership Banner -->
			<div class="mt-16 sm:mt-20 relative overflow-hidden bg-linear-to-r from-blue-900 via-indigo-950 to-slate-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl border border-blue-800/70">
				<!-- Decorative Ambient Glow -->
				<div class="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" aria-hidden="true"></div>
				<div class="absolute -left-20 -top-20 w-60 h-60 rounded-full bg-indigo-500/15 blur-2xl pointer-events-none" aria-hidden="true"></div>

				<div class="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8">
					<div class="space-y-3 text-center lg:text-left max-w-2xl">
						<h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight">
							{m.partners_cta_title()}
						</h2>
						<p class="text-sm sm:text-base text-slate-300 leading-relaxed">
							{m.partners_cta_desc()}
						</p>
					</div>

					<div class="shrink-0 flex flex-wrap items-center justify-center gap-3">
						{#if data.contacts?.whatsapp}
							<a
								href="https://wa.me/{data.contacts.whatsapp.replace(/\D/g, '')}?text=Halo%20Humas%20SMKN%201%20Selayar,%20kami%20tertarik%20menjalin%20kemitraan%20industri"
								target="_blank"
								rel="noopener noreferrer"
								class="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md transition-all active:scale-95"
							>
								<IconBrandWhatsapp size={18} />
								<span>{m.partners_cta_btn()}</span>
								<IconArrowRight size={16} />
							</a>
						{:else}
							<a
								href="/#kontak"
								class="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md transition-all active:scale-95"
							>
								<span>{m.partners_cta_btn()}</span>
								<IconArrowRight size={16} />
							</a>
						{/if}
					</div>
				</div>
			</div>
		</section>
	</main>

	<!-- Footer -->
	<Footer profile={data.profile} contacts={data.contacts} />
</div>
