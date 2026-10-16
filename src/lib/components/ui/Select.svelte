<script lang="ts">
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';
	import { IconAlertCircle } from '@tabler/icons-svelte';

	interface Props extends HTMLSelectAttributes {
		label?: string;
		error?: string;
		helperText?: string;
		value?: any;
		class?: string;
		containerClass?: string;
		children?: Snippet;
	}

	let {
		label,
		error,
		helperText,
		value = $bindable(''),
		id,
		class: className = '',
		containerClass = '',
		children,
		...restProps
	}: Props = $props();

	const selectId = $derived(id || (restProps.name ? `select-${restProps.name}` : undefined));
</script>

<div class="w-full {containerClass}">
	{#if label}
		<label
			for={selectId}
			class="block text-sm font-semibold mb-1 {error ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-200'}"
		>
			{label}
		</label>
	{/if}

	<div class="relative">
		<select
			id={selectId}
			bind:value
			aria-invalid={error ? 'true' : 'false'}
			aria-describedby={error ? `${selectId}-error` : helperText ? `${selectId}-helper` : undefined}
			class="block w-full px-3.5 py-2.5 rounded-lg border text-sm transition-all focus:outline-none {error
				? 'border-red-500 bg-red-50/20 text-red-900 dark:text-red-200 focus:border-red-500 focus:ring-2 focus:ring-red-400/30'
				: 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20'} {className}"
			{...restProps}
		>
			{#if children}
				{@render children()}
			{/if}
		</select>
	</div>

	{#if error}
		<p id="{selectId}-error" class="mt-1.5 text-xs sm:text-sm text-red-600 dark:text-red-400 font-medium flex items-center gap-1.5">
			<IconAlertCircle size={16} class="shrink-0" />
			<span>{error}</span>
		</p>
	{:else if helperText}
		<p id="{selectId}-helper" class="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
			{helperText}
		</p>
	{/if}
</div>
