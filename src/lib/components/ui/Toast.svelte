<script lang="ts">
	import { toast } from '#lib/utils/toast.svelte.js';
	import { IconCheck, IconAlertCircle, IconInfoCircle, IconX } from '@tabler/icons-svelte';
</script>

<div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
	{#each toast.toasts as t (t.id)}
		<div
			class="pointer-events-auto flex items-center gap-3 p-4 rounded-xl shadow-lg border backdrop-blur-md transition-all animate-in slide-in-from-bottom-2 duration-200 {t.type === 'success'
				? 'bg-emerald-50/95 dark:bg-emerald-950/90 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
				: t.type === 'error'
					? 'bg-red-50/95 dark:bg-red-950/90 border-red-200 dark:border-red-800 text-red-900 dark:text-red-100'
					: 'bg-blue-50/95 dark:bg-blue-950/90 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100'}"
		>
			<div class="shrink-0">
				{#if t.type === 'success'}
					<IconCheck size={20} class="text-emerald-600 dark:text-emerald-400" stroke={2.5} />
				{:else if t.type === 'error'}
					<IconAlertCircle size={20} class="text-red-600 dark:text-red-400" stroke={2.5} />
				{:else}
					<IconInfoCircle size={20} class="text-blue-600 dark:text-blue-400" stroke={2.5} />
				{/if}
			</div>

			<p class="text-sm font-medium flex-1 min-w-0">
				{t.message}
			</p>

			<button
				type="button"
				onclick={() => toast.remove(t.id)}
				class="shrink-0 p-1 rounded-md opacity-70 hover:opacity-100 transition-opacity"
				aria-label="Tutup notifikasi"
			>
				<IconX size={16} />
			</button>
		</div>
	{/each}
</div>
