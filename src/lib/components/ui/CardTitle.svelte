<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLHeadingElement> {
		children?: Snippet;
		class?: string;
	}

	let { children, class: className = '', ...restProps }: Props = $props();
</script>

<h3 class="text-xl font-bold tracking-tight text-gray-900 dark:text-white {className}" {...restProps}>
	{#if children}
		{@render children()}
	{/if}
</h3>
