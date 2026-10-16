<script lang="ts">
	import { IconTag, IconCalendar, IconZoomIn, IconPhoto } from '@tabler/icons-svelte';
	import LightboxModal from './LightboxModal.svelte';
	import Reveal from '#lib/components/Reveal.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';

	interface GalleryItem {
		id: number;
		judul: string;
		deskripsi?: string | null;
		gambarUrl: string;
		kategori: string;
		tanggalKegiatan?: string | Date | null;
		isFeatured?: boolean | null;
	}

	interface Props {
		gallery?: GalleryItem[];
	}

	let { gallery = [] }: Props = $props();

	let activeCategory = $state<string>('all');
	let activeIndex = $state<number>(-1);

	const categories = $derived([
		'all',
		...Array.from(new Set(gallery.map((i) => i.kategori))).filter(Boolean)
	]);

	const filteredItems = $derived(
		activeCategory === 'all'
			? gallery
			: gallery.filter((i) => i.kategori === activeCategory)
	);

	const activeItem = $derived(
		activeIndex >= 0 && activeIndex < filteredItems.length
			? filteredItems[activeIndex]
			: null
	);

	function openLightbox(idx: number) {
		activeIndex = idx;
	}

	function closeLightbox() {
		activeIndex = -1;
	}

	function nextImage() {
		if (activeIndex < filteredItems.length - 1) {
			activeIndex += 1;
		}
	}

	function prevImage() {
		if (activeIndex > 0) {
			activeIndex -= 1;
		}
	}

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

<section id="galeri" class="py-16 sm:py-24 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200/80 dark:border-slate-800">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<!-- Section Header (Scroll Reveal) -->
		<Reveal preset="slide-up" duration={600} class="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
			<h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
				{m.gallery_title()}
			</h2>
			<p class="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
				{m.gallery_desc()}
			</p>
		</Reveal>

		{#if gallery.length === 0}
			<div class="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
				<IconPhoto size={48} class="mx-auto text-slate-400 mb-2" />
				<p class="text-base font-semibold">Dokumentasi galeri sedang dipersiapkan.</p>
			</div>
		{:else}
			<!-- Category Filter Buttons (Fade Reveal) -->
			<Reveal preset="fade" delay={100} duration={600} class="flex flex-wrap items-center justify-center gap-2 mb-10">
				{#each categories as cat}
					<button
						type="button"
						onclick={() => (activeCategory = cat)}
						class="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer {activeCategory === cat ? 'bg-blue-600 text-white shadow-md' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'}"
					>
						{cat === 'all' ? m.news_all_categories() : cat}
					</button>
				{/each}
			</Reveal>

			<!-- Gallery Grid with Staggered Zoom-in Reveal -->
			<Reveal
				preset="zoom-in"
				stagger={60}
				duration={500}
				threshold={0.08}
				class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
			>
				{#each filteredItems as item, idx}
					<div
						class="group relative rounded-2xl overflow-hidden bg-slate-800 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-2xl transition-all duration-300 cursor-pointer h-72 flex flex-col justify-end"
						onclick={() => openLightbox(idx)}
						role="button"
						tabindex="0"
						onkeydown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') openLightbox(idx);
						}}
						aria-label="Lihat foto: {item.judul}"
					>
						<!-- Image Background -->
						<img
							src={getOptimizedImageUrl(item.gambarUrl)}
							srcset={getResponsiveSrcSet(item.gambarUrl, 'gallery')}
							sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 280px"
							width="400"
							height="300"
							alt={item.judul}
							loading="lazy"
							decoding="async"
							class="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
							onerror={(e) => {
								const target = e.currentTarget as HTMLImageElement;
								target.removeAttribute('srcset');
								target.src = '/hero.webp';
							}}
						/>

						<!-- Subtle Default Shadow -->
						<div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent group-hover:from-slate-950/95 group-hover:via-slate-950/60 transition-all duration-300"></div>

						<!-- Floating Category Tag -->
						<div class="absolute top-3 left-3 z-10">
							<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-900/85 text-white backdrop-blur-xs border border-white/20">
								<IconTag size={12} />
								{item.kategori}
							</span>
						</div>

						<!-- Zoom Icon on Hover -->
						<div class="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-8 h-8 rounded-lg bg-blue-600/90 text-white flex items-center justify-center shadow-md">
							<IconZoomIn size={18} />
						</div>

						<!-- Caption Information -->
						<div class="relative z-10 p-4 space-y-1 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
							{#if item.tanggalKegiatan}
								<div class="flex items-center gap-1 text-[11px] font-medium text-slate-300">
									<IconCalendar size={13} />
									<span>{formatDate(item.tanggalKegiatan)}</span>
								</div>
							{/if}

							<h3 class="text-sm font-bold text-white line-clamp-2 leading-snug group-hover:text-blue-300 transition-colors">
								{item.judul}
							</h3>
						</div>
					</div>
				{/each}
			</Reveal>

			<!-- Bottom Note -->
			<div class="mt-12 text-center text-xs text-slate-500 dark:text-slate-400">
				<span>Klik foto mana saja untuk memperbesar tampilan dan membaca keterangan dokumentasi lengkap.</span>
			</div>
		{/if}
	</div>
</section>

<!-- Lightbox Modal -->
<LightboxModal
	isOpen={activeIndex >= 0}
	item={activeItem}
	onClose={closeLightbox}
	onPrev={prevImage}
	onNext={nextImage}
	hasPrev={activeIndex > 0}
	hasNext={activeIndex < filteredItems.length - 1}
/>
