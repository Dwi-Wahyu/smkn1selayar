<script lang="ts">
	import type { PageProps } from './$types.js';
	import Navbar from '#lib/components/landing/Navbar.svelte';
	import Footer from '#lib/components/landing/Footer.svelte';
	import Reveal from '#lib/components/Reveal.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';
	import {
		IconCalendar,
		IconEye,
		IconArrowLeft,
		IconShare,
		IconBrandWhatsapp,
		IconCopy,
		IconCheck,
		IconNews,
		IconChevronRight
	} from '@tabler/icons-svelte';

	let { data }: PageProps = $props();

	let isCopied = $state(false);

	const pageTitle = $derived(
		`${data.article.judul} - ${data.profile?.namaSekolah || 'SMK Negeri 1 Selayar'}`
	);
	const pageDesc = $derived(
		data.article.ringkasan ||
			'Berita dan publikasi resmi dari SMK Negeri 1 Selayar, Kepulauan Selayar.'
	);

	function formatDate(val: string | Date | null | undefined): string {
		if (!val) return '';
		const d = new Date(val);
		const loc = getLocale() === 'en' ? 'en-US' : 'id-ID';
		return d.toLocaleDateString(loc, {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	}

	function shareToWhatsApp() {
		if (typeof window === 'undefined') return;
		const url = window.location.href;
		const text = `Baca: "${data.article.judul}" di Website Resmi SMK Negeri 1 Selayar:\n${url}`;
		window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
	}

	async function copyLink() {
		if (typeof window === 'undefined') return;
		try {
			await navigator.clipboard.writeText(window.location.href);
			isCopied = true;
			setTimeout(() => {
				isCopied = false;
			}, 2500);
		} catch (err) {
			console.error('Gagal menyalin tautan:', err);
		}
	}
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="description" content={pageDesc} />
	<meta property="og:title" content={data.article.judul} />
	<meta property="og:description" content={pageDesc} />
	<meta property="og:image" content={data.article.thumbnail || '/hero.webp'} />
	<meta property="og:type" content="article" />
</svelte:head>

<div class="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased selection:bg-blue-600 selection:text-white">
	<!-- Official Top Header & Navbar -->
	<Navbar contacts={data.contacts} />

	<main class="flex-1">
		<!-- Article Container -->
		<article class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 lg:pt-40 pb-16 sm:pb-24">
			<!-- Breadcrumb & Back Button -->
			<div class="flex items-center justify-between gap-4 mb-6">
				<nav class="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 overflow-x-auto whitespace-nowrap" aria-label="Breadcrumb">
					<a href="/" class="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">{m.nav_home()}</a>
					<IconChevronRight size={14} class="shrink-0 text-slate-400" />
					<a href="/berita" class="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">{m.news_archive_breadcrumb()}</a>
					<IconChevronRight size={14} class="shrink-0 text-slate-400" />
					<span class="text-slate-800 dark:text-slate-200 font-semibold truncate max-w-[200px] sm:max-w-xs">
						{data.article.judul}
					</span>
				</nav>

				<a
					href="/berita"
					class="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500 transition-colors shrink-0 shadow-xs"
				>
					<IconArrowLeft size={14} />
					<span>{m.news_back_to_list()}</span>
				</a>
			</div>

			<!-- Header Artikel -->
			<Reveal preset="slide-up" duration={600} class="space-y-4">
				<div class="flex flex-wrap items-center gap-2.5">
					{#if data.article.kategoriNama}
						<span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300">
							{data.article.kategoriNama}
						</span>
					{/if}
					{#if data.article.isFeatured}
						<span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-950">
							{m.news_featured_main()}
						</span>
					{/if}
				</div>

				<h1 class="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
					{data.article.judul}
				</h1>

				<!-- Meta Bar (Tanggal, Penulis, Views) -->
				<div class="flex flex-wrap items-center gap-4 py-3 border-y border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
					<span class="flex items-center gap-1.5">
						<IconCalendar size={15} class="text-blue-600 dark:text-blue-400" />
						{formatDate(data.article.publishedAt)}
					</span>
					<span>•</span>
					<span class="flex items-center gap-1.5">
						<IconEye size={15} class="text-slate-400" />
						{m.news_readers_count({ count: data.article.viewsCount })}
					</span>
					<span>•</span>
					<span class="font-medium text-slate-700 dark:text-slate-300">
						{m.news_public_relations()}
					</span>
				</div>
			</Reveal>

			<!-- Gambar Sampul Artikel -->
			<Reveal preset="slide-up" delay={150} duration={650} class="mt-8 mb-10">
				<div class="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-slate-200 dark:border-slate-800 bg-slate-900">
					<img
						src={getOptimizedImageUrl(data.article.thumbnail)}
						srcset={getResponsiveSrcSet(
							data.article.thumbnail || '/hero.webp',
							data.article.thumbnail ? 'news' : 'hero'
						)}
						sizes="(max-width: 1024px) 95vw, 896px"
						width="1200"
						height="675"
						fetchpriority="high"
						decoding="async"
						alt={data.article.judul}
						class="w-full h-full object-cover"
						onerror={(e) => {
							const target = e.currentTarget as HTMLImageElement;
							target.removeAttribute('srcset');
							target.src = '/hero.webp';
						}}
					/>
				</div>
				{#if data.article.ringkasan}
					<p class="mt-4 text-base sm:text-lg font-medium text-slate-700 dark:text-slate-300 leading-relaxed italic border-l-4 border-blue-600 pl-4 py-1">
						{data.article.ringkasan}
					</p>
				{/if}
			</Reveal>

			<!-- Konten Utama Artikel -->
			<Reveal preset="slide-up" delay={200} duration={650}>
				<div class="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-xs">
					<div class="prose prose-slate dark:prose-invert lg:prose-lg max-w-none text-slate-700 dark:text-slate-300 leading-relaxed space-y-4">
						<!-- eslint-disable-next-line svelte/no-at-html-tags -->
						{@html data.article.konten}
					</div>

					<!-- Bagikan Artikel -->
					<div class="mt-10 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
						<div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
							<IconShare size={16} />
							<span>{m.news_share_title()}</span>
						</div>

						<div class="flex items-center gap-2.5">
							<button
								type="button"
								onclick={shareToWhatsApp}
								class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all active:scale-95 cursor-pointer"
							>
								<IconBrandWhatsapp size={16} />
								<span>{m.news_share_whatsapp()}</span>
							</button>

							<button
								type="button"
								onclick={copyLink}
								class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all active:scale-95 cursor-pointer"
							>
								{#if isCopied}
									<IconCheck size={16} class="text-emerald-500" />
									<span class="text-emerald-600 dark:text-emerald-400">{m.news_copied()}</span>
								{:else}
									<IconCopy size={16} />
									<span>{m.news_copy_link()}</span>
								{/if}
							</button>
						</div>
					</div>
				</div>
			</Reveal>

			<!-- Berita Terkait Lainnya -->
			{#if data.relatedArticles.length > 0}
				<section class="mt-16 sm:mt-20">
					<div class="flex items-center justify-between mb-8">
						<div class="space-y-1">
							<h3 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
								{m.news_related_title()}
							</h3>
							<p class="text-xs text-slate-500 dark:text-slate-400">
								{m.news_related_desc()}
							</p>
						</div>
						<a
							href="/berita"
							class="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
						>
							{m.news_view_all()} &rarr;
						</a>
					</div>

					<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
						{#each data.relatedArticles as rel}
							<a
								href="/berita/{rel.slug}"
								class="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-xl hover:border-blue-500/40 transition-all flex flex-col justify-between"
							>
								<div>
									<div class="relative aspect-[16/10] w-full overflow-hidden bg-slate-800">
										<img
											src={getOptimizedImageUrl(rel.thumbnail)}
											srcset={getResponsiveSrcSet(
												rel.thumbnail || '/hero.webp',
												rel.thumbnail ? 'news' : 'hero'
											)}
											sizes="(max-width: 768px) 92vw, 280px"
											width="400"
											height="250"
											loading="lazy"
											decoding="async"
											alt={rel.judul}
											class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
											onerror={(e) => {
												const target = e.currentTarget as HTMLImageElement;
												target.removeAttribute('srcset');
												target.src = '/hero.webp';
											}}
										/>
									</div>
									<div class="p-4 space-y-2">
										{#if rel.kategoriNama}
											<span class="text-[11px] font-bold text-blue-600 dark:text-blue-400">
												{rel.kategoriNama}
											</span>
										{/if}
										<h4 class="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug">
											{rel.judul}
										</h4>
									</div>
								</div>
								<div class="px-4 pb-4 text-[11px] text-slate-400">
									{formatDate(rel.publishedAt)}
								</div>
							</a>
						{/each}
					</div>
				</section>
			{/if}
		</article>
	</main>

	<!-- Footer -->
	<Footer profile={data.profile} contacts={data.contacts} />
</div>
