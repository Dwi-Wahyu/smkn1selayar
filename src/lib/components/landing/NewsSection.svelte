<script lang="ts">
	import {
		IconCalendar,
		IconArrowRight,
		IconEye,
		IconNews
	} from '@tabler/icons-svelte';
	import Reveal from '#lib/components/Reveal.svelte';
	import CardSelect from '#lib/components/ui/CardSelect.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';

	interface Article {
		id: number;
		judul: string;
		slug: string;
		ringkasan?: string | null;
		konten?: string;
		thumbnail?: string | null;
		isFeatured?: boolean | null;
		viewsCount?: number | null;
		publishedAt?: string | Date | null;
		categoryId?: number | null;
		kategoriNama?: string | null;
		kategoriSlug?: string | null;
	}

	interface Category {
		id: number;
		nama: string;
		slug: string;
	}

	interface Props {
		news?: Article[];
		categories?: Category[];
	}

	let { news = [], categories = [] }: Props = $props();

	let selectedCategory = $state<string>('all');

	const categoryOptions = $derived([
		{ value: 'all', label: m.news_all_categories() },
		...categories.map((c) => ({
			value: c.slug,
			label: c.nama
		}))
	]);

	const filteredArticles = $derived(
		selectedCategory === 'all'
			? news
			: news.filter((item) => item.kategoriSlug === selectedCategory)
	);

	const featuredArticle = $derived(
		filteredArticles.find((item) => item.isFeatured) || filteredArticles[0]
	);

	const regularArticles = $derived(
		featuredArticle
			? filteredArticles.filter((item) => item.id !== featuredArticle.id)
			: filteredArticles
	);

	function formatDate(val: string | Date | null | undefined): string {
		if (!val) return '';
		const d = new Date(val);
		return d.toLocaleDateString('id-ID', {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		});
	}
</script>

<section id="berita" class="py-16 sm:py-24 bg-white dark:bg-slate-950">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<!-- Section Header (Scroll Reveal) -->
		<Reveal preset="slide-up" duration={600} class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
			<div class="max-w-2xl">
				<h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
					{m.news_title()}
				</h2>
				<p class="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300">
					{m.news_desc()}
				</p>
			</div>

			<!-- Filter Kategori dengan CardSelect Popover & Link ke Halaman Arsip -->
			<div class="flex flex-wrap items-center gap-3">
				{#if categories.length > 0}
					<CardSelect
						options={categoryOptions}
						bind:value={selectedCategory}
						placeholder={m.news_filter_category()}
					/>
				{/if}

				<a
					href="/berita"
					class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white shadow-xs transition-colors"
				>
					<span>{m.news_view_all()}</span>
					<IconArrowRight size={16} />
				</a>
			</div>
		</Reveal>

		{#if filteredArticles.length === 0}
			<div class="text-center py-16 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
				<IconNews size={48} class="mx-auto mb-3 text-slate-400" />
				<h3 class="text-base font-bold text-slate-800 dark:text-slate-200">{m.news_empty_title()}</h3>
				<p class="text-sm mt-1">{m.news_empty_desc()}</p>
				<button
					type="button"
					onclick={() => (selectedCategory = 'all')}
					class="mt-3 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
				>
					{m.news_view_all()}
				</button>
			</div>
		{:else}
			<div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
				<!-- Highlight Card: Featured Article (Scroll Reveal) -->
				{#if featuredArticle}
					<Reveal preset="slide-up" duration={650} class="lg:col-span-7">
						<div class="group bg-slate-50 dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-2xl transition-all duration-300 flex flex-col h-full justify-between">
							<div>
								<a
									href="/berita/{featuredArticle.slug}"
									class="relative h-64 sm:h-80 w-full overflow-hidden bg-slate-800 block"
								>
									<img
										src={getOptimizedImageUrl(featuredArticle.thumbnail)}
										srcset={getResponsiveSrcSet(
											featuredArticle.thumbnail || '/hero.webp',
											featuredArticle.thumbnail ? 'news' : 'hero'
										)}
										sizes="(max-width: 1024px) 92vw, 55vw"
										width="800"
										height="450"
										loading="lazy"
										decoding="async"
										alt={featuredArticle.judul}
										class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
										onerror={(e) => {
											const target = e.currentTarget as HTMLImageElement;
											target.removeAttribute('srcset');
											target.src = '/hero.webp';
										}}
									/>
									<div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
								</a>

								<div class="p-6 sm:p-7 space-y-3">
									<div class="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
										<span class="flex items-center gap-1">
											<IconCalendar size={14} class="text-blue-600 dark:text-blue-400" />
											{formatDate(featuredArticle.publishedAt)}
										</span>
										{#if featuredArticle.viewsCount !== null && featuredArticle.viewsCount !== undefined}
											<span>•</span>
											<span class="flex items-center gap-1">
												<IconEye size={14} />
												{featuredArticle.viewsCount} pembaca
											</span>
										{/if}
									</div>

									<h3 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
										<a href="/berita/{featuredArticle.slug}">
											{featuredArticle.judul}
										</a>
									</h3>

									<p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
										{featuredArticle.ringkasan}
									</p>
								</div>
							</div>

							<div class="p-6 sm:p-7 pt-0 flex items-center gap-3">
								<a
									href="/berita/{featuredArticle.slug}"
									class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-xs transition-colors"
								>
									<span>{m.news_read_more()}</span>
									<IconArrowRight size={16} />
								</a>
							</div>
						</div>
					</Reveal>
				{/if}

				<!-- Secondary Articles Grid with Staggered Reveal -->
				{#if regularArticles.length > 0}
					<Reveal preset="slide-up" stagger={100} duration={600} class="lg:col-span-5 flex flex-col gap-6">
						{#each regularArticles as article}
							<div
								class="group bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs hover:shadow-xl hover:border-blue-500/40 transition-all flex flex-col sm:flex-row gap-4 justify-between"
							>
								<a
									href="/berita/{article.slug}"
									class="relative w-full sm:w-36 h-36 sm:h-auto rounded-xl overflow-hidden bg-slate-800 shrink-0 block"
								>
									<img
										src={getOptimizedImageUrl(article.thumbnail)}
										srcset={getResponsiveSrcSet(
											article.thumbnail || '/hero.webp',
											article.thumbnail ? 'news' : 'hero'
										)}
										sizes="(max-width: 640px) 92vw, 160px"
										width="400"
										height="267"
										loading="lazy"
										decoding="async"
										alt={article.judul}
										class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
										onerror={(e) => {
											const target = e.currentTarget as HTMLImageElement;
											target.removeAttribute('srcset');
											target.src = '/hero.webp';
										}}
									/>
								</a>

								<div class="flex-1 flex flex-col justify-between space-y-2">
									<div>
										<div class="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
											{#if article.kategoriNama}
												<span class="font-semibold text-blue-600 dark:text-blue-400">
													{article.kategoriNama}
												</span>
												<span>•</span>
											{/if}
											<span>{formatDate(article.publishedAt)}</span>
										</div>

										<h4 class="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug">
											<a href="/berita/{article.slug}">
												{article.judul}
											</a>
										</h4>

										<p class="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
											{article.ringkasan}
										</p>
									</div>

									<div class="pt-2 flex items-center gap-3">
										<a
											href="/berita/{article.slug}"
											class="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
										>
											<span>{m.news_read_more()}</span>
											<IconArrowRight size={13} />
										</a>
									</div>
								</div>
							</div>
						{/each}
					</Reveal>
				{/if}
			</div>
		{/if}
	</div>
</section>
