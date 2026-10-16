<script lang="ts">
	import {
		IconUpload,
		IconFileTypePdf,
		IconTrash,
		IconLoader2,
		IconAlertCircle,
		IconExternalLink,
		IconEye,
		IconEyeOff
	} from '@tabler/icons-svelte';

	interface Props {
		label?: string;
		value?: string;
		folder?: 'profiles' | 'news' | 'programs' | 'partners' | 'gallery' | 'documents';
		name?: string;
		error?: string;
		helperText?: string;
		class?: string;
		onUploadSuccess?: (url: string) => void;
	}

	let {
		label,
		value = $bindable(''),
		folder = 'profiles',
		name,
		error,
		helperText = 'Format berkas: PDF (Maksimal 10 MB)',
		class: className = '',
		onUploadSuccess
	}: Props = $props();

	let fileInput = $state<HTMLInputElement>();
	let isUploading = $state(false);
	let uploadError = $state<string | null>(null);
	let showInlinePreview = $state(false);

	async function handleFileChange(e: Event) {
		const target = e.target as HTMLInputElement;
		const file = target.files?.[0];
		if (!file) return;

		if (file.type !== 'application/pdf') {
			uploadError = 'Harap pilih berkas dengan format PDF.';
			if (fileInput) fileInput.value = '';
			return;
		}

		uploadError = null;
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
				uploadError = data.message || 'Gagal mengunggah berkas PDF.';
			} else {
				value = data.url;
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

	function removeFile() {
		value = '';
		uploadError = null;
		showInlinePreview = false;
	}

	const fileName = $derived.by(() => {
		if (!value) return '';
		const parts = value.split('/');
		return parts[parts.length - 1] || value;
	});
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
		accept="application/pdf"
		bind:this={fileInput}
		onchange={handleFileChange}
		class="hidden"
	/>

	{#if value}
		<div class="space-y-3">
			<div class="relative group rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
				<div class="flex items-center gap-3 min-w-0">
					<div class="w-12 h-12 rounded-lg bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 shrink-0 flex items-center justify-center">
						<IconFileTypePdf size={28} stroke={1.75} />
					</div>

					<div class="min-w-0">
						<p class="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">
							{fileName}
						</p>
						<p class="text-xs font-mono text-gray-500 dark:text-gray-400 truncate">
							{value}
						</p>
					</div>
				</div>

				<div class="flex flex-wrap items-center gap-2 self-end sm:self-center shrink-0">
					<button
						type="button"
						onclick={() => (showInlinePreview = !showInlinePreview)}
						class="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors cursor-pointer flex items-center gap-1.5"
						title={showInlinePreview ? 'Tutup pratinjau' : 'Buka pratinjau'}
					>
						{#if showInlinePreview}
							<IconEyeOff size={14} />
							<span>Tutup Pratinjau</span>
						{:else}
							<IconEye size={14} />
							<span>Pratinjau Dokumen</span>
						{/if}
					</button>

					<a
						href={value}
						target="_blank"
						rel="noopener noreferrer"
						class="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors cursor-pointer flex items-center gap-1.5"
					>
						<IconExternalLink size={14} />
						<span>Tab Baru</span>
					</a>

					<button
						type="button"
						onclick={() => fileInput?.click()}
						disabled={isUploading}
						class="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors cursor-pointer flex items-center gap-1.5"
					>
						<IconUpload size={14} />
						<span>Ganti PDF</span>
					</button>

					<button
						type="button"
						onclick={removeFile}
						disabled={isUploading}
						class="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors cursor-pointer flex items-center gap-1.5"
					>
						<IconTrash size={14} />
						<span>Hapus</span>
					</button>
				</div>
			</div>

			{#if showInlinePreview}
				<div class="rounded-xl overflow-hidden border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-900 shadow-inner">
					<div class="bg-gray-200 dark:bg-gray-800 px-4 py-2 text-xs font-medium text-gray-600 dark:text-gray-300 flex items-center justify-between">
						<span>Pratinjau Iframe Dokumen PDF</span>
						<a href={value} target="_blank" rel="noopener noreferrer" class="hover:underline flex items-center gap-1 text-blue-600 dark:text-blue-400">
							Buka di tab penuh <IconExternalLink size={12} />
						</a>
					</div>
					<iframe
						src={value}
						title="Pratinjau Sertifikat Akreditasi"
						class="w-full h-96 border-0"
					></iframe>
				</div>
			{/if}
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
					<p class="text-xs font-semibold text-gray-700 dark:text-gray-300">Sedang mengunggah berkas PDF...</p>
				</div>
			{:else}
				<div class="flex flex-col items-center justify-center">
					<div class="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mb-2">
						<IconFileTypePdf size={22} stroke={2} />
					</div>
					<p class="text-sm font-semibold text-gray-700 dark:text-gray-200">
						Klik untuk memilih berkas PDF Akreditasi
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
