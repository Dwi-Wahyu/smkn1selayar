<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLParagraphElement> {
		children?: Snippet;
		class?: string;
	}

	let { children, class: className = '', ...restProps }: Props = $props();
</script>

<p class="text-sm text-gray-500 dark:text-gray-400 {className}" {...restProps}>
	{#if children}
		{@render children()}
	{/if}
</p>
