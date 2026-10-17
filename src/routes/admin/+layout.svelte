<script lang="ts">
	import type { LayoutProps } from './$types.js';
	import AdminSidebar from '#lib/components/admin/AdminSidebar.svelte';
	import Toast from '#lib/components/ui/Toast.svelte';
	import { IconMenu2, IconSchool } from '@tabler/icons-svelte';

	let { children, data }: LayoutProps = $props();

	let isMobileMenuOpen = $state(false);

	function openMobileMenu() {
		isMobileMenuOpen = true;
	}

	function closeMobileMenu() {
		isMobileMenuOpen = false;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && isMobileMenuOpen) {
			closeMobileMenu();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="min-h-screen bg-gray-100/70 dark:bg-gray-950 flex flex-col md:flex-row p-3 md:p-4 gap-4">
	<!-- Desktop Floating Sidebar -->
	<aside class="hidden md:flex flex-col w-64 shrink-0 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-sm p-4 sticky top-4 h-[calc(100vh-2rem)]">
		<AdminSidebar />
	</aside>

	<!-- Mobile Top Header Bar -->
	<div class="md:hidden flex items-center justify-between bg-white dark:bg-gray-900 rounded-2xl px-4 py-3 border border-gray-200/80 dark:border-gray-800 shadow-xs">
		<div class="flex items-center gap-2.5">
			<div class="w-8 h-8 rounded-lg bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center shrink-0 shadow-xs">
				<IconSchool size={20} stroke={2} />
			</div>
			<div>
				<h1 class="text-sm font-bold text-gray-900 dark:text-white leading-none">SMKN 1 SELAYAR</h1>
				<span class="text-[10px] font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">admin panel</span>
			</div>
		</div>

		<button
			type="button"
			onclick={openMobileMenu}
			class="p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
			aria-label="Buka menu navigasi"
			aria-expanded={isMobileMenuOpen}
		>
			<IconMenu2 size={24} stroke={2} />
		</button>
	</div>

	<!-- Mobile Drawer Sheet with Backdrop Overlay -->
	{#if isMobileMenuOpen}
		<!-- Backdrop Overlay -->
		<div
			class="fixed inset-0 bg-black/60 z-40 backdrop-blur-xs transition-opacity duration-300 md:hidden"
			onclick={closeMobileMenu}
			role="button"
			tabindex="0"
			onkeydown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') closeMobileMenu();
			}}
			aria-label="Tutup overlay menu"
		></div>

		<!-- Mobile Floating Sheet (Slide from Left) -->
		<div
			class="fixed inset-y-3 left-3 z-50 w-72 max-w-[calc(100vw-2rem)] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 p-4 flex flex-col md:hidden animate-in slide-in-from-left duration-200"
		>
			<AdminSidebar isMobile={true} onClose={closeMobileMenu} />
		</div>
	{/if}

	<!-- Main Admin Page Content -->
	<main class="flex-1 min-w-0 flex flex-col">
		{@render children()}
	</main>
</div>

<Toast />
