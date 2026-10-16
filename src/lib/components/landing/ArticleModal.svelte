<script lang="ts">
	import { IconX, IconCalendar, IconTag, IconEye } from '@tabler/icons-svelte';

	interface Article {
		id: number;
		judul: string;
		slug: string;
		ringkasan?: string | null;
		konten: string;
		thumbnail?: string | null;
		publishedAt?: string | Date | null;
		kategoriNama?: string | null;
		viewsCount?: number | null;
	}

	interface Props {
		isOpen: boolean;
		article: Article | null;
		onClose: () => void;
	}

	let { isOpen, article, onClose }: Props = $props();

	function formatDate(val: string | Date | null | undefined): string {
		if (!val) return '';
		const d = new Date(val);
		return d.toLocaleDateString('id-ID', {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	}

	function handleKeydown(e: KeyboardEvent) {
		if (isOpen && e.key === 'Escape') {
			onClose();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if isOpen && article}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm transition-opacity duration-200"
		role="dialog"
		aria-modal="true"
		aria-labelledby="article-modal-title"
	>
		<!-- Backdrop -->
		<div
			class="absolute inset-0"
			onclick={onClose}
			role="button"
			tabindex="0"
			onkeydown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') onClose();
			}}
			aria-label="Tutup modal artikel"
		></div>

		<!-- Dialog Panel -->
		<div class="relative z-10 w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-150">
			<!-- Header -->
			<div class="flex items-start justify-between p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90 gap-4">
				<div class="space-y-2">
					<div class="flex flex-wrap items-center gap-2">
						{#if article.kategoriNama}
							<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300">
								<IconTag size={13} stroke={2} />
								{article.kategoriNama}
							</span>
						{/if}
						{#if article.publishedAt}
							<span class="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
								<IconCalendar size={13} stroke={1.5} />
								{formatDate(article.publishedAt)}
							</span>
						{/if}
						{#if article.viewsCount !== null && article.viewsCount !== undefined}
							<span class="inline-flex items-center gap-1 text-xs text-slate-400">
								<IconEye size={13} stroke={1.5} />
								{article.viewsCount} dilihat
							</span>
						{/if}
					</div>
					<h2 id="article-modal-title" class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
						{article.judul}
					</h2>
				</div>

				<button
					type="button"
					onclick={onClose}
					class="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
					aria-label="Tutup artikel"
				>
					<IconX size={20} stroke={2} />
				</button>
			</div>

			<!-- Body (Scrollable) -->
			<div class="p-6 sm:p-8 overflow-y-auto space-y-6">
				{#if article.thumbnail}
					<div class="rounded-xl overflow-hidden max-h-80 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800">
						<img
							src={article.thumbnail}
							alt={article.judul}
							class="w-full h-full object-cover"
							onerror={(e) => {
								(e.currentTarget as HTMLImageElement).src = '/hero.webp';
							}}
						/>
					</div>
				{/if}

				{#if article.ringkasan}
					<div class="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/40 border-l-4 border-blue-600 text-slate-700 dark:text-slate-300 text-sm italic leading-relaxed">
						{article.ringkasan}
					</div>
				{/if}

				<!-- Rich Text Content -->
				<div class="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-headings:text-slate-900 dark:prose-headings:text-white prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-img:rounded-xl">
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					{@html article.konten}
				</div>
			</div>

			<!-- Footer -->
			<div class="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 flex justify-end">
				<button
					type="button"
					onclick={onClose}
					class="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
				>
					Tutup
				</button>
			</div>
		</div>
	</div>
{/if}
