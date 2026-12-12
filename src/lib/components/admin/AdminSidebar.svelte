<script lang="ts">
	import { page } from '$app/state';
	import { enhance } from '$app/forms';
	import {
		IconSchool,
		IconLayoutDashboard,
		IconNews,
		IconCertificate,
		IconBuildingCommunity,
		IconUsersGroup,
		IconPhoneCall,
		IconPhoto,
		IconLogout,
		IconX
	} from '@tabler/icons-svelte';

	interface Props {
		isMobile?: boolean;
		onClose?: () => void;
	}

	let { isMobile = false, onClose }: Props = $props();

	const currentPath = $derived(page.url.pathname);

	const navItems = [
		{ label: 'Dashboard', href: '/admin', icon: IconLayoutDashboard, exact: true },
		{ label: 'Profil Sekolah', href: '/admin/profil', icon: IconSchool, exact: false },
		{ label: 'Berita & Warta', href: '/admin/berita', icon: IconNews, exact: false },
		{ label: 'Program Keahlian', href: '/admin/program-keahlian', icon: IconCertificate, exact: false },
		{ label: 'Rombongan Belajar', href: '/admin/rombongan-belajar', icon: IconUsersGroup, exact: false },
		{ label: 'Mitra & DU/DI', href: '/admin/mitra', icon: IconBuildingCommunity, exact: false },
		{ label: 'Kontak Sekolah', href: '/admin/kontak', icon: IconPhoneCall, exact: false },
		{ label: 'Galeri Kegiatan', href: '/admin/galeri', icon: IconPhoto, exact: false }
	];

	function isActive(href: string, exact: boolean) {
		if (exact) {
			return currentPath === href;
		}
		return currentPath.startsWith(href);
	}
</script>

<div class="flex flex-col h-full justify-between overflow-y-auto">
	<div>
		<!-- Brand Header -->
		<div class="flex items-center justify-between pb-5">
			<a href="/admin" class="flex items-center gap-3 group min-w-0">
				<img
					src="/logo.webp"
					srcset="/logo-64w.webp 64w, /logo-96w.webp 96w, /logo-160w.webp 160w, /logo.webp 300w"
					sizes="40px"
					width="40"
					height="40"
					alt="Logo SMKN 1 Selayar"
					class="w-10 h-10 object-contain shrink-0 drop-shadow-xs group-hover:scale-105 transition-transform"
				/>
				<div class="min-w-0">
					<h2 class="text-sm font-bold text-gray-900 dark:text-white tracking-tight truncate leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
						SMKN 1 SELAYAR
					</h2>
					<p class="text-[11px] font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
						admin panel
					</p>
				</div>
			</a>

			{#if isMobile && onClose}
				<button
					type="button"
					onclick={onClose}
					class="p-1.5 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 transition-colors"
					aria-label="Tutup menu"
				>
					<IconX size={20} stroke={2} />
				</button>
			{/if}
		</div>

		<!-- Navigation Menu -->
		<nav class="space-y-1" aria-label="Menu Admin">
			{#each navItems as item (item.href)}
				{@const active = isActive(item.href, item.exact)}
				{@const Icon = item.icon}
				<a
					href={item.href}
					onclick={() => {
						if (isMobile && onClose) onClose();
					}}
					class="flex items-center gap-3 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all {active
						? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
						: 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800/60'}"
				>
					<Icon size={18} stroke={active ? 2.2 : 1.8} class="shrink-0" />
					<span class="truncate">{item.label}</span>
				</a>
			{/each}
		</nav>
	</div>

	<!-- Logout Footer -->
	<div class="pt-4 border-t border-gray-100 dark:border-gray-800 mt-6 shrink-0">
		<form method="post" action="/admin?/signOut" use:enhance>
			<button
				type="submit"
				class="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
			>
				<IconLogout size={18} stroke={1.8} class="shrink-0" />
				<span>Logout</span>
			</button>
		</form>
	</div>
</div>
