<script lang="ts">
	import { IconAlertTriangle, IconX } from '@tabler/icons-svelte';
	import Button from './Button.svelte';

	interface Props {
		isOpen: boolean;
		title?: string;
		description?: string;
		confirmText?: string;
		cancelText?: string;
		confirmVariant?: 'danger' | 'primary';
		loading?: boolean;
		onConfirm: () => void;
		onClose: () => void;
	}

	let {
		isOpen,
		title = 'Konfirmasi Tindakan',
		description = 'Apakah Anda yakin ingin melanjutkan tindakan ini? Data yang dihapus tidak dapat dipulihkan kembali.',
		confirmText = 'Ya, Hapus Data',
		cancelText = 'Batal',
		confirmVariant = 'danger',
		loading = false,
		onConfirm,
		onClose
	}: Props = $props();

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && isOpen && !loading) {
			onClose();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if isOpen}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
		onclick={(e) => {
			if (e.target === e.currentTarget && !loading) onClose();
		}}
		onkeydown={(e) => {
			if (e.key === 'Escape' && !loading) onClose();
		}}
		role="dialog"
		tabindex="-1"
		aria-modal="true"
		aria-labelledby="modal-title"
	>
		<div class="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700 space-y-4">
			<div class="flex items-start gap-3">
				<div class="p-2.5 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 shrink-0">
					<IconAlertTriangle size={24} stroke={2} />
				</div>
				<div class="flex-1 min-w-0">
					<h3 id="modal-title" class="text-lg font-bold text-gray-900 dark:text-white">
						{title}
					</h3>
					<p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
						{description}
					</p>
				</div>
				<button
					type="button"
					onclick={onClose}
					disabled={loading}
					class="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
					aria-label="Tutup modal"
				>
					<IconX size={20} />
				</button>
			</div>

			<div class="flex items-center justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
				<Button
					variant="secondary"
					size="md"
					disabled={loading}
					onclick={onClose}
				>
					{cancelText}
				</Button>
				<Button
					variant={confirmVariant}
					size="md"
					{loading}
					onclick={onConfirm}
				>
					{confirmText}
				</Button>
			</div>
		</div>
	</div>
{/if}
