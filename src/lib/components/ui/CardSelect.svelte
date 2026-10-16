<script module lang="ts">
	let selectCounter = 0;
</script>

<script lang="ts">
	import { IconChevronDown, IconCheck } from '@tabler/icons-svelte';
	import { onMount, tick } from 'svelte';

	interface Option {
		value: string;
		label: string;
		count?: number;
		icon?: any;
	}

	interface Props {
		options: Option[];
		value?: string;
		label?: string;
		placeholder?: string;
		class?: string;
		id?: string;
		onChange?: (value: string) => void;
	}

	let {
		options = [],
		value = $bindable(''),
		label,
		placeholder = 'Pilih Kategori...',
		class: className = '',
		id,
		onChange
	}: Props = $props();

	let isOpen = $state(false);
	let selectRef = $state<HTMLDivElement | null>(null);
	let buttonRef = $state<HTMLButtonElement | null>(null);
	let listboxRef = $state<HTMLDivElement | null>(null);

	const defaultId = `card-select-${++selectCounter}`;
	const selectId = $derived(id || defaultId);
	const labelId = $derived(`${selectId}-label`);
	const listboxId = $derived(`${selectId}-listbox`);

	const selectedOption = $derived(options.find((opt) => opt.value === value));
	const displayLabel = $derived(selectedOption ? selectedOption.label : placeholder);

	function toggle() {
		isOpen = !isOpen;
	}

	function select(optValue: string) {
		value = optValue;
		isOpen = false;
		if (onChange) {
			onChange(optValue);
		}
		buttonRef?.focus();
	}

	async function openAndFocusFirst() {
		isOpen = true;
		await tick();
		const firstOption = listboxRef?.querySelector<HTMLButtonElement>('button[role="option"]');
		firstOption?.focus();
	}

	function handleTriggerKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			isOpen = false;
		} else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			if (!isOpen) {
				openAndFocusFirst();
			} else {
				const firstOption = listboxRef?.querySelector<HTMLButtonElement>('button[role="option"]');
				firstOption?.focus();
			}
		}
	}

	function handleOptionKeydown(e: KeyboardEvent, index: number) {
		if (e.key === 'Escape') {
			e.stopPropagation();
			isOpen = false;
			buttonRef?.focus();
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			const buttons = listboxRef?.querySelectorAll<HTMLButtonElement>('button[role="option"]');
			if (buttons && buttons.length > 0) {
				const nextIndex = (index + 1) % buttons.length;
				buttons[nextIndex]?.focus();
			}
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			const buttons = listboxRef?.querySelectorAll<HTMLButtonElement>('button[role="option"]');
			if (buttons && buttons.length > 0) {
				const prevIndex = (index - 1 + buttons.length) % buttons.length;
				buttons[prevIndex]?.focus();
			}
		} else if (e.key === 'Tab') {
			isOpen = false;
		}
	}

	onMount(() => {
		function handleClickOutside(e: MouseEvent) {
			if (selectRef && !selectRef.contains(e.target as Node)) {
				isOpen = false;
			}
		}

		document.addEventListener('click', handleClickOutside);
		return () => {
			document.removeEventListener('click', handleClickOutside);
		};
	});
</script>

<div class="relative inline-block text-left {className}" bind:this={selectRef}>
	{#if label}
		<label
			id={labelId}
			for={selectId}
			class="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5"
		>
			{label}
		</label>
	{/if}

	<!-- Trigger Button (Sleek Card Design) -->
	<button
		bind:this={buttonRef}
		id={selectId}
		type="button"
		onclick={toggle}
		onkeydown={handleTriggerKeydown}
		aria-haspopup="listbox"
		aria-expanded={isOpen}
		aria-controls={isOpen ? listboxId : undefined}
		aria-labelledby={label ? `${labelId} ${selectId}` : undefined}
		aria-label={label ? undefined : displayLabel}
		class="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-200 shadow-xs hover:border-blue-500/60 dark:hover:border-blue-500/60 hover:shadow-md transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/30"
	>
		<div class="flex items-center gap-2 truncate">
			{#if selectedOption?.icon}
				{@const IconComp = selectedOption.icon}
				<IconComp size={16} class="text-blue-600 dark:text-blue-400 shrink-0" />
			{/if}
			<span class="truncate">{displayLabel}</span>
			{#if selectedOption?.count !== undefined}
				<span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
					{selectedOption.count}
				</span>
			{/if}
		</div>

		<span class="text-slate-400 transition-transform duration-200 shrink-0 inline-flex items-center {isOpen ? 'rotate-180' : ''}">
			<IconChevronDown size={18} />
		</span>
	</button>

	<!-- Popover Card (Smooth Card Design) -->
	{#if isOpen}
		<div
			bind:this={listboxRef}
			id={listboxId}
			role="listbox"
			aria-labelledby={label ? labelId : undefined}
			tabindex="-1"
			class="absolute left-0 right-0 w-full sm:min-w-[220px] mt-2 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-1.5 space-y-0.5 origin-top animate-in fade-in zoom-in-95 duration-150 transition-all focus:outline-none"
		>
			{#each options as opt, idx}
				{@const isSelected = opt.value === value}
				<button
					type="button"
					role="option"
					aria-selected={isSelected}
					onclick={() => select(opt.value)}
					onkeydown={(e) => handleOptionKeydown(e, idx)}
					class="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/40 {isSelected
						? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold'
						: 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80'}"
				>
					<div class="flex items-center gap-2 truncate">
						{#if opt.icon}
							{@const OptIcon = opt.icon}
							<span class="shrink-0 inline-flex items-center {isSelected ? 'text-blue-600' : 'text-slate-400'}">
								<OptIcon size={16} />
							</span>
						{/if}
						<span class="truncate">{opt.label}</span>
					</div>

					<div class="flex items-center gap-2 shrink-0">
						{#if opt.count !== undefined}
							<span class="text-[11px] px-1.5 py-0.5 rounded-md {isSelected ? 'bg-blue-200/60 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200' : 'text-slate-400 bg-slate-100 dark:bg-slate-800'} font-mono">
								{opt.count}
							</span>
						{/if}
						{#if isSelected}
							<IconCheck size={16} class="text-blue-600 dark:text-blue-400" />
						{/if}
					</div>
				</button>
			{/each}
		</div>
	{/if}
</div>
