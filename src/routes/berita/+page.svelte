<script lang="ts">
	import type { PageProps } from './$types.js';
	import Navbar from '#lib/components/landing/Navbar.svelte';
	import Footer from '#lib/components/landing/Footer.svelte';
	import CardSelect from '#lib/components/ui/CardSelect.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';
	import {
		IconSearch,
		IconCalendar,
		IconEye,
		IconArrowRight,
		IconNews,
		IconSparkles,
		IconFilter,
		IconReload,
		IconChevronRight
	} from '@tabler/icons-svelte';

	interface Article {
		id: number;
		judul: string;
		slug: string;
		ringkasan?: string | null;
		konten: string;
		thumbnail?: string | null;
		isFeatured?: boolean | null;
		viewsCount?: number | null;
		publishedAt?: string | Date | null;
		categoryId?: number | null;
		kategoriNama?: string | null;
		kategoriSlug?: string | null;
	}

	let { data }: PageProps = $props();

	let selectedCategory = $state<string>('all');
	let searchQuery = $state<string>('');
	let searchTimeout: ReturnType<typeof setTimeout> | null = null;

	// Client-side promise untuk lazy loading CSR via {#await}
	let articlesPromise = $state<Promise<Article[]>>(fetchArticles('all', ''));

	async function fetchArticles(cat: string, q: string): Promise<Article[]> {
		const params = new URLSearchParams();
		if (cat && cat !== 'all') params.set('category', cat);
		if (q && q.trim()) params.set('q', q.trim());

		const res = await fetch(`/api/berita?${params.toString()}`);
		if (!res.ok) {
			throw new Error('Gagal mengambil data warta dari server');
		}
		const json = await res.json();
		return json.articles || [];
	}

	function handleCategoryChange(newCat: string) {
		selectedCategory = newCat;
		articlesPromise = fetchArticles(newCat, searchQuery);
	}

	function handleSearchInput(e: Event) {
		const val = (e.target as HTMLInputElement).value;
		searchQuery = val;
		if (searchTimeout) clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			articlesPromise = fetchArticles(selectedCategory, val);
		}, 300);
	}

	function resetFilters() {
		selectedCategory = 'all';
		searchQuery = '';
		articlesPromise = fetchArticles('all', '');
	}

	const categoryOptions = $derived([
		{ value: 'all', label: m.news_all_categories() },
		...data.categories.map((c) => ({
			value: c.slug,
			label: c.nama
		}))
	]);

	function formatDate(val: string | Date | null | undefined): string {
		if (!val) return '';
		const d = new Date(val);
		const loc = getLocale() === 'en' ? 'en-US' : 'id-ID';
		return d.toLocaleDateString(loc, {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>{m.news_archive_page_title()} - {data.profile?.namaSekolah || 'SMK Negeri 5 Selayar'}</title>
	<meta
		name="description"
		content={m.news_archive_page_desc()}
	/>
</svelte:head>

<div class="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased selection:bg-blue-600 selection:text-white">
	<!-- Navbar -->
	<Navbar contacts={data.contacts} />

	<main class="flex-1">
		<!-- Header Banner -->
		<section class="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white pt-12 sm:pt-16 pb-14 sm:pb-20 border-b border-slate-800">
			<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<!-- Breadcrumb -->
				<nav class="flex items-center gap-1.5 text-xs text-slate-400 mb-6" aria-label="Breadcrumb">
					<a href="/" class="hover:text-white transition-colors">{m.nav_home()}</a>
					<IconChevronRight size={14} class="text-slate-500" />
					<span class="text-blue-400 font-semibold">{m.news_archive_breadcrumb()}</span>
				</nav>

				<div class="max-w-3xl space-y-3">
					<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30">
						<IconSparkles size={14} />
						<span>{m.news_archive_badge()}</span>
					</div>
					<h1 class="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
						{m.news_archive_hero_title()}
					</h1>
					<p class="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
						{m.news_archive_hero_desc()}
					</p>
				</div>
			</div>
		</section>

		<!-- Main Content Area: Filter & Lazy Loaded News Grid -->
		<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
			<!-- Filter & Search Toolbar -->
			<div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs mb-10">
				<div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
					<!-- Search Box -->
					<div class="relative flex-1">
						<IconSearch size={18} class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
						<input
							type="text"
							value={searchQuery}
							oninput={handleSearchInput}
							placeholder={m.news_search_placeholder()}
							class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
						/>
					</div>

					<!-- Category Select with Smooth Card Popover -->
					<div class="flex items-center gap-3 shrink-0">
						<CardSelect
							options={categoryOptions}
							value={selectedCategory}
							onChange={handleCategoryChange}
							placeholder={m.news_filter_category()}
						/>

						{#if selectedCategory !== 'all' || searchQuery}
							<button
								type="button"
								onclick={resetFilters}
								title={m.news_reset_filter()}
								aria-label={m.news_reset_filter()}
								class="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
							>
								<IconReload size={18} />
							</button>
						{/if}
					</div>
				</div>
			</div>

			<!-- Lazy Loading via await Client Side Rendering -->
			{#await articlesPromise}
				<!-- Skeleton Loader (Shimmering Cards) -->
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
					{#each Array(6) as _, i}
						<div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs animate-pulse">
							<!-- Skeleton Thumbnail -->
							<div class="aspect-[16/10] w-full bg-slate-200 dark:bg-slate-800"></div>

							<!-- Skeleton Content -->
							<div class="p-6 space-y-4">
								<div class="flex items-center gap-2">
									<div class="h-4 w-20 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
									<div class="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
								</div>
								<div class="h-6 w-5/6 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
								<div class="space-y-2">
									<div class="h-3.5 w-full bg-slate-200 dark:bg-slate-800 rounded"></div>
									<div class="h-3.5 w-4/5 bg-slate-200 dark:bg-slate-800 rounded"></div>
								</div>
								<div class="pt-2">
									<div class="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded"></div>
								</div>
							</div>
						</div>
					{/each}
				</div>
			{:then articles}
				<!-- Data Siap: Dianimasikan Masuk dengan Smooth Stagger Cascade -->
				{#if articles.length === 0}
					<div class="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-xs max-w-lg mx-auto">
						<div class="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-4">
							<IconNews size={32} />
						</div>
						<h3 class="text-lg font-bold text-slate-800 dark:text-slate-200">
							{m.news_empty_title()}
						</h3>
						<p class="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm mx-auto leading-relaxed">
							{m.news_empty_desc()}
						</p>
						<button
							type="button"
							onclick={resetFilters}
							class="mt-6 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
						>
							{m.news_show_all()}
						</button>
					</div>
				{:else}
					<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
						{#each articles as article, index (article.id)}
							<article
								class="news-card-reveal group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-2xl hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all duration-300 flex flex-col justify-between"
								style="--card-index: {index};"
							>
								<div>
									<!-- Thumbnail Card Image -->
									<a
										href="/berita/{article.slug}"
										class="relative aspect-[16/10] w-full overflow-hidden bg-slate-900 block"
									>
										<img
											src={getOptimizedImageUrl(article.thumbnail)}
											srcset={getResponsiveSrcSet(
												article.thumbnail || '/hero.webp',
												article.thumbnail ? 'news' : 'hero'
											)}
											sizes="(max-width: 768px) 92vw, (max-width: 1024px) 45vw, 380px"
											width="400"
											height="250"
											alt={article.judul}
											class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
											loading="lazy"
											decoding="async"
											onerror={(e) => {
												const target = e.currentTarget as HTMLImageElement;
												target.removeAttribute('srcset');
												target.src = '/hero.webp';
											}}
										/>
										<div class="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity"></div>

										<!-- Badges -->
										<div class="absolute top-3.5 left-3.5 flex items-center gap-2">
											{#if article.kategoriNama}
												<span class="px-2.5 py-1 rounded-md text-[11px] font-bold bg-blue-600 text-white shadow-xs">
													{article.kategoriNama}
												</span>
											{/if}
											{#if article.isFeatured}
												<span class="px-2 py-1 rounded-md text-[10px] font-extrabold bg-amber-400 text-slate-950 uppercase">
													{m.news_featured_badge()}
												</span>
											{/if}
										</div>
									</a>

									<!-- Body Artikel -->
									<div class="p-6 space-y-3">
										<div class="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
											<span class="flex items-center gap-1">
												<IconCalendar size={14} class="text-blue-600 dark:text-blue-400" />
												{formatDate(article.publishedAt)}
											</span>
											{#if article.viewsCount !== null && article.viewsCount !== undefined}
												<span>•</span>
												<span class="flex items-center gap-1">
													<IconEye size={14} />
													{m.news_readers_count({ count: article.viewsCount })}
												</span>
											{/if}
										</div>

										<h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug line-clamp-2">
											<a href="/berita/{article.slug}">
												{article.judul}
											</a>
										</h2>

										<p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
											{article.ringkasan}
										</p>
									</div>
								</div>

								<!-- Action Button Link -->
								<div class="p-6 pt-0">
									<a
										href="/berita/{article.slug}"
										class="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 group-hover:translate-x-0.5 transition-transform"
									>
										<span>{m.news_read_more()}</span>
										<IconArrowRight size={14} />
									</a>
								</div>
							</article>
						{/each}
					</div>
				{/if}
			{:catch error}
				<div class="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-red-200 dark:border-red-900/50 p-8 shadow-xs max-w-lg mx-auto">
					<p class="text-sm font-bold text-red-600 dark:text-red-400">
						{error.message || m.news_load_error()}
					</p>
					<button
						type="button"
						onclick={() => (articlesPromise = fetchArticles(selectedCategory, searchQuery))}
						class="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-900 cursor-pointer"
					>
						{m.news_try_again()}
					</button>
				</div>
			{/await}
		</section>
	</main>

	<!-- Footer -->
	<Footer profile={data.profile} contacts={data.contacts} />
</div>

<style>
	@keyframes cardEntrance {
		from {
			opacity: 0;
			transform: translateY(18px) scale(0.98);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	.news-card-reveal {
		animation: cardEntrance 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
		animation-delay: calc(var(--card-index, 0) * 75ms);
	}

	@media (prefers-reduced-motion: reduce) {
		.news-card-reveal {
			animation: none !important;
		}
	}
</style>
