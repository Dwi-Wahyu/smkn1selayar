<script lang="ts">
	import { IconX, IconChevronLeft, IconChevronRight, IconCalendar, IconTag } from '@tabler/icons-svelte';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';

	interface GalleryItem {
		id: number;
		judul: string;
		deskripsi?: string | null;
		gambarUrl: string;
		kategori: string;
		tanggalKegiatan?: string | Date | null;
	}

	interface Props {
		isOpen: boolean;
		item: GalleryItem | null;
		onClose: () => void;
		onPrev?: () => void;
		onNext?: () => void;
		hasPrev?: boolean;
		hasNext?: boolean;
	}

	let {
		isOpen,
		item,
		onClose,
		onPrev,
		onNext,
		hasPrev = false,
		hasNext = false
	}: Props = $props();

	function formatDate(val: string | Date | null | undefined): string {
		if (!val) return '';
		const d = new Date(val);
		return d.toLocaleDateString('id-ID', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!isOpen) return;
		if (e.key === 'Escape') onClose();
		if (e.key === 'ArrowLeft' && onPrev && hasPrev) onPrev();
		if (e.key === 'ArrowRight' && onNext && hasNext) onNext();
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if isOpen && item}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/90 backdrop-blur-md transition-opacity duration-200"
		role="dialog"
		aria-modal="true"
		aria-label="Preview Dokumentasi Foto"
	>
		<!-- Overlay Backdrop -->
		<div
			class="absolute inset-0 cursor-zoom-out"
			onclick={onClose}
			role="button"
			tabindex="0"
			onkeydown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') onClose();
			}}
			aria-label="Tutup preview"
		></div>

		<!-- Modal Container -->
		<div class="relative z-10 w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
			<!-- Header Bar -->
			<div class="flex items-center justify-between px-5 py-3 border-b border-slate-800/80 bg-slate-900/90 text-white">
				<div class="flex items-center gap-2.5 min-w-0">
					<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/20 text-blue-300 border border-blue-400/30">
						<IconTag size={13} stroke={2} />
						{item.kategori}
					</span>
					{#if item.tanggalKegiatan}
						<span class="hidden sm:inline-flex items-center gap-1 text-xs text-slate-400">
							<IconCalendar size={13} stroke={1.5} />
							{formatDate(item.tanggalKegiatan)}
						</span>
					{/if}
				</div>

				<button
					type="button"
					onclick={onClose}
					class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
					aria-label="Tutup foto"
				>
					<IconX size={20} stroke={2} />
				</button>
			</div>

			<!-- Image Content View -->
			<div class="relative flex-1 bg-black flex items-center justify-center overflow-hidden min-h-[300px] max-h-[65vh]">
				<img
					src={getOptimizedImageUrl(item.gambarUrl)}
					srcset={getResponsiveSrcSet(item.gambarUrl, 'gallery')}
					sizes="(max-width: 1024px) 95vw, 1024px"
					alt={item.judul}
					decoding="async"
					class="max-w-full max-h-full object-contain select-none"
					onerror={(e) => {
						const target = e.currentTarget as HTMLImageElement;
						target.removeAttribute('srcset');
						target.src = '/hero.webp';
					}}
				/>

				<!-- Navigation Buttons -->
				{#if hasPrev && onPrev}
					<button
						type="button"
						onclick={(e) => {
							e.stopPropagation();
							onPrev();
						}}
						class="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white border border-slate-700/60 transition-transform active:scale-95 cursor-pointer shadow-lg"
						aria-label="Foto sebelumnya"
					>
						<IconChevronLeft size={24} stroke={2.5} />
					</button>
				{/if}

				{#if hasNext && onNext}
					<button
						type="button"
						onclick={(e) => {
							e.stopPropagation();
							onNext();
						}}
						class="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white border border-slate-700/60 transition-transform active:scale-95 cursor-pointer shadow-lg"
						aria-label="Foto selanjutnya"
					>
						<IconChevronRight size={24} stroke={2.5} />
					</button>
				{/if}
			</div>

			<!-- Caption & Details -->
			<div class="p-4 sm:p-5 bg-slate-900 text-slate-200 border-t border-slate-800">
				<h3 class="text-base sm:text-lg font-semibold text-white leading-snug">
					{item.judul}
				</h3>
				{#if item.deskripsi}
					<p class="mt-1 text-sm text-slate-300 line-clamp-3 leading-relaxed">
						{item.deskripsi}
					</p>
				{/if}
				{#if item.tanggalKegiatan}
					<p class="mt-2 text-xs text-slate-400 sm:hidden flex items-center gap-1">
						<IconCalendar size={13} stroke={1.5} />
						{formatDate(item.tanggalKegiatan)}
					</p>
				{/if}
			</div>
		</div>
	</div>
{/if}
