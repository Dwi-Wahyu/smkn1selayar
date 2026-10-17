<script lang="ts">
	import {
		IconUpload,
		IconPhoto,
		IconTrash,
		IconLoader2,
		IconAlertCircle,
		IconSparkles
	} from '@tabler/icons-svelte';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';

	interface Props {
		label?: string;
		value?: string;
		folder?: 'profiles' | 'news' | 'programs' | 'partners' | 'gallery';
		name?: string;
		error?: string;
		helperText?: string;
		class?: string;
		onUploadSuccess?: (url: string) => void;
	}

	let {
		label,
		value = $bindable(''),
		folder = 'news',
		name,
		error,
		helperText = 'Format: JPG, PNG, WebP, atau AVIF (Otomatis dioptimasi ke WebP Responsif)',
		class: className = '',
		onUploadSuccess
	}: Props = $props();

	let fileInput = $state<HTMLInputElement>();
	let isUploading = $state(false);
	let uploadError = $state<string | null>(null);
	let optimizationInfo = $state<string | null>(null);

	function formatKiB(bytes: number): string {
		return `${(bytes / 1024).toFixed(1)} KiB`;
	}

	async function handleFileChange(e: Event) {
		const target = e.target as HTMLInputElement;
		const file = target.files?.[0];
		if (!file) return;

		uploadError = null;
		optimizationInfo = null;
		isUploading = true;

		try {
			const formData = new FormData();
			formData.append('file', file);
			formData.append('folder', folder);

			const res = await fetch('/api/upload', {
				method: 'POST',
				body: formData
			});

			const data = await res.json();

			if (!res.ok || !data.success) {
				uploadError = data.message || 'Gagal mengunggah berkas gambar.';
			} else {
				value = data.url;
				if (data.originalSizeBytes && data.optimizedSizeBytes) {
					const variantCount = Array.isArray(data.variants) ? data.variants.length + 1 : 1;
					optimizationInfo = `Dioptimasi: ${formatKiB(data.originalSizeBytes)} → ${formatKiB(data.optimizedSizeBytes)} (${variantCount} ukuran WebP responsif)`;
				} else {
					optimizationInfo = 'Gambar telah dioptimasi ke WebP & subset ukuran responsif.';
				}
				if (onUploadSuccess) {
					onUploadSuccess(data.url);
				}
			}
		} catch (err) {
			uploadError = 'Terjadi kesalahan jaringan saat mengunggah.';
		} finally {
			isUploading = false;
			if (fileInput) fileInput.value = '';
		}
	}

	function removeImage() {
		value = '';
		uploadError = null;
		optimizationInfo = null;
	}
</script>

<div class="w-full {className}">
	{#if label}
		<span class="block text-sm font-semibold mb-1 {error || uploadError ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-200'}">
			{label}
		</span>
	{/if}

	<!-- Hidden input to store value in regular form submit -->
	{#if name}
		<input type="hidden" {name} value={value} />
	{/if}

	<input
		type="file"
		accept="image/jpeg,image/png,image/webp,image/avif"
		bind:this={fileInput}
		onchange={handleFileChange}
		class="hidden"
	/>

	{#if value}
		<div class="relative group rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden bg-gray-50 dark:bg-gray-800/60 p-2.5 flex items-center gap-4">
			<div class="w-24 h-24 rounded-lg bg-gray-200 dark:bg-gray-700 overflow-hidden shrink-0 flex items-center justify-center">
				<img
					src={getOptimizedImageUrl(value)}
					srcset={getResponsiveSrcSet(value, folder)}
					sizes="96px"
					width="96"
					height="96"
					loading="lazy"
					decoding="async"
					alt="Pratinjau media"
					class="w-full h-full object-cover"
					onerror={(e) => {
						const target = e.currentTarget as HTMLImageElement;
						target.removeAttribute('srcset');
						target.style.display = 'none';
					}}
				/>
			</div>

			<div class="flex-1 min-w-0">
				<!-- <p class="text-xs font-mono text-gray-500 dark:text-gray-400 truncate mb-1">
					{getOptimizedImageUrl(value)}
				</p> -->

				<div class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 mb-2">
					<IconSparkles size={12} />
					<span>{optimizationInfo || 'WebP & Subset Responsif Aktif'}</span>
				</div>

				<div class="flex items-center gap-2">
					<button
						type="button"
						onclick={() => fileInput?.click()}
						disabled={isUploading}
						class="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors cursor-pointer flex items-center gap-1.5"
					>
						<IconUpload size={14} />
						<span>Ganti Gambar</span>
					</button>

					<button
						type="button"
						onclick={removeImage}
						disabled={isUploading}
						class="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors cursor-pointer flex items-center gap-1.5"
					>
						<IconTrash size={14} />
						<span>Hapus</span>
					</button>
				</div>
			</div>
		</div>
	{:else}
		<div
			onclick={() => fileInput?.click()}
			onkeydown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') fileInput?.click();
			}}
			role="button"
			tabindex="0"
			class="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors {error || uploadError
				? 'border-red-400 bg-red-50/20'
				: 'border-gray-300 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 bg-gray-50/50 dark:bg-gray-800/30'}"
		>
			{#if isUploading}
				<div class="flex flex-col items-center justify-center py-2">
					<IconLoader2 size={32} class="animate-spin text-blue-600 dark:text-blue-400 mb-2" />
					<p class="text-xs font-semibold text-gray-700 dark:text-gray-300">
						Mengunggah & mengoptimasi ukuran gambar...
					</p>
				</div>
			{:else}
				<div class="flex flex-col items-center justify-center">
					<div class="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-2">
						<IconPhoto size={20} stroke={2} />
					</div>
					<p class="text-sm font-semibold text-gray-700 dark:text-gray-200">
						Klik untuk memilih gambar
					</p>
					<p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
						{helperText}
					</p>
				</div>
			{/if}
		</div>
	{/if}

	{#if uploadError}
		<p class="mt-1.5 text-xs text-red-600 dark:text-red-400 font-medium flex items-center gap-1.5">
			<IconAlertCircle size={16} class="shrink-0" />
			<span>{uploadError}</span>
		</p>
	{:else if error}
		<p class="mt-1.5 text-xs text-red-600 dark:text-red-400 font-medium flex items-center gap-1.5">
			<IconAlertCircle size={16} class="shrink-0" />
			<span>{error}</span>
		</p>
	{/if}
</div>
