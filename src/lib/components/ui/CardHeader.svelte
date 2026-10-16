<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		children?: Snippet;
		class?: string;
	}

	let { children, class: className = '', ...restProps }: Props = $props();
</script>

<div class="p-6 pb-3 flex flex-col space-y-1.5 {className}" {...restProps}>
	{#if children}
		{@render children()}
	{/if}
</div>
