<script lang="ts">
	import {
		IconBrandFacebook,
		IconBrandInstagram,
		IconBrandYoutube,
		IconBrandTiktok,
		IconMenu2,
		IconX,
		IconArrowRight,
		IconUserShield
	} from '@tabler/icons-svelte';
	import { m } from '#lib/messages.js';
	import { page } from '$app/state';

	interface Contacts {
		telepon?: string | null;
		whatsapp?: string | null;
		email?: string | null;
		jamOperasional?: string | null;
		facebookUrl?: string | null;
		instagramUrl?: string | null;
		youtubeUrl?: string | null;
		tiktokUrl?: string | null;
	}

	interface Props {
		contacts?: Contacts | null;
	}

	let { contacts }: Props = $props();

	let isMobileMenuOpen = $state(false);

	let scrollY = $state(0);
	let innerHeight = $state(0);

	const isHome = $derived(page.url.pathname === '/');
	const isNewsList = $derived(page.url.pathname === '/berita');

	const navLinks = $derived.by(() => {
		const prefix = isHome ? '' : '/';
		return [
			{ name: m.nav_home(), href: isHome ? '#beranda' : '/' },
			{ name: m.nav_vision_mission(), href: `${prefix}#visi-misi` },
			{ name: m.nav_programs(), href: '/program-keahlian' },
			{ name: m.nav_news(), href: '/berita' },
			{ name: m.nav_partner(), href: '/mitra' },
			{ name: m.nav_study_groups(), href: '/data-master' },
			{ name: m.nav_contact(), href: '/#kontak' },
		];
	});

	function closeMenu() {
		isMobileMenuOpen = false;
	}

	// State scroll untuk mengontrol transparansi & warna teks
	const isScrolled = $derived(scrollY > 30);
	// Batas pergantian tampilan navbar (transparan -> solid) berdasarkan konteks halaman:
	// - Landing page: di bawah hero section
	// - Daftar berita: di bawah header banner warta (~200px)
	// - Detail berita/lainnya: selalu solid agar teks terbaca jelas di atas latar terang
	const heroThreshold = $derived.by(() => {
		if (isHome) {
			return innerHeight > 0 ? innerHeight - 120 : 650;
		}
		if (isNewsList) {
			return 200;
		}
		return 0;
	});
	const isPastHero = $derived(isHome || isNewsList ? scrollY >= heroThreshold : true);
</script>

<svelte:window bind:scrollY={scrollY} bind:innerHeight={innerHeight} />

<!-- Wrapper Navigasi Utama (Fixed di Atas Viewport) -->
<div class="fixed top-0 inset-x-0 z-40 transition-all duration-300">
	<!-- 1. Top Bar Informasi Instansi -->
	<div
		class="hidden lg:block text-xs transition-all border-b border-b-gray-700 duration-300 {isScrolled
			? 'max-h-0 opacity-0 overflow-hidden py-0 border-transparent pointer-events-none'
			: isPastHero
				? 'bg-slate-900 text-slate-300 border-b border-slate-800 py-2'
				: 'bg-transparent text-slate-200 py-2.5 border-b border-transparent'}"
	>
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-end">
			<!-- Kanan: Media Sosial & Login Staf Admin -->
			<div class="flex items-center gap-4">
				<div class="flex items-center gap-3 pr-4 {isPastHero ? 'border-r border-slate-800' : ''}">
					{#if contacts?.facebookUrl}
						<a
							href={contacts.facebookUrl}
							target="_blank"
							rel="noreferrer"
							class="transition-colors {isPastHero ? 'text-slate-400 hover:text-white' : 'text-slate-300 hover:text-white'}"
							aria-label="Facebook SMKN 1 Selayar"
						>
							<IconBrandFacebook size={16} />
						</a>
					{/if}
					{#if contacts?.instagramUrl}
						<a
							href={contacts.instagramUrl}
							target="_blank"
							rel="noreferrer"
							class="transition-colors {isPastHero ? 'text-slate-400 hover:text-pink-400' : 'text-slate-300 hover:text-pink-300'}"
							aria-label="Instagram SMKN 1 Selayar"
						>
							<IconBrandInstagram size={16} />
						</a>
					{/if}
					{#if contacts?.youtubeUrl}
						<a
							href={contacts.youtubeUrl}
							target="_blank"
							rel="noreferrer"
							class="transition-colors {isPastHero ? 'text-slate-400 hover:text-red-400' : 'text-slate-300 hover:text-red-300'}"
							aria-label="YouTube SMKN 1 Selayar"
						>
							<IconBrandYoutube size={16} />
						</a>
					{/if}
					{#if contacts?.tiktokUrl}
						<a
							href={contacts.tiktokUrl}
							target="_blank"
							rel="noreferrer"
							class="transition-colors {isPastHero ? 'text-slate-400 hover:text-cyan-400' : 'text-slate-300 hover:text-cyan-300'}"
							aria-label="TikTok SMKN 1 Selayar"
						>
							<IconBrandTiktok size={16} />
						</a>
					{/if}
				</div>

				<div class="flex items-center gap-2.5">
					<a
						href="/admin"
						class="inline-flex items-center gap-1 font-medium transition-colors hover:underline {isPastHero
							? 'text-slate-300 hover:text-white'
							: 'text-slate-200 hover:text-white'}"
					>
						<span class={isPastHero ? 'text-blue-400' : 'text-sky-300'}>
							<IconUserShield size={15} />
						</span>
						<span>Portal Admin</span>
					</a>
				</div>
			</div>
		</div>
	</div>

	<!-- 2. Main Navigation Bar -->
	<header
		class="transition-all duration-300 border-b {isPastHero
			? 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-slate-200/90 dark:border-slate-800 shadow-xs'
			: 'bg-transparent border-transparent shadow-none'}"
	>
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="flex items-center justify-between h-20">
				<!-- Logo & Identitas Sekolah -->
				<a href={isHome ? '#beranda' : '/'} class="flex items-center gap-3.5 group">
					<div class="relative w-12 h-12 flex items-center justify-center shrink-0">
						<img
							src="/logo.webp"
							srcset="/logo-64w.webp 64w, /logo-96w.webp 96w, /logo-160w.webp 160w, /logo.webp 300w"
							sizes="48px"
							width="48"
							height="52"
							decoding="async"
							alt="Logo SMKN 1 Selayar"
							class="w-12 h-14 object-contain group-hover:scale-105 transition-transform"
						/>
					</div>
					<div class="flex flex-col">
						<span
							class="text-lg sm:text-xl font-extrabold tracking-tight transition-colors leading-tight {isPastHero
								? 'text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400'
								: 'text-white group-hover:text-blue-300 drop-shadow-sm'}"
						>
							SMK NEGERI 1 SELAYAR
						</span>
						<span
							class="text-xs hidden md:flex font-semibold tracking-normal  items-center gap-1.5 transition-colors {isPastHero
								? 'text-slate-500 dark:text-slate-400'
								: 'text-slate-300 drop-shadow-xs'}"
						>
							<span>Kepulauan Selayar</span>
						</span>
					</div>
				</a>

				<!-- Desktop Nav Items -->
				<nav class="hidden lg:flex items-center gap-1 xl:gap-2">
					{#each navLinks as item}
						<a
							href={item.href}
							class="px-3 py-2 text-sm font-semibold rounded-lg transition-all {isPastHero
								? 'text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
								: 'text-white/90 hover:text-white hover:bg-white/15 drop-shadow-xs'}"
						>
							{item.name}
						</a>
					{/each}
				</nav>

				<!-- Mobile Nav Controls: Hamburger Button -->
				<div class="flex items-center gap-2 lg:hidden">
					<button
						type="button"
						onclick={() => (isMobileMenuOpen = !isMobileMenuOpen)}
						class="p-2.5 rounded-xl transition-colors cursor-pointer {isPastHero
							? 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
							: 'text-white hover:bg-white/15'}"
						aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
						aria-expanded={isMobileMenuOpen}
					>
						{#if isMobileMenuOpen}
							<IconX size={26} stroke={2} />
						{:else}
							<IconMenu2 size={26} stroke={2} />
						{/if}
					</button>
				</div>
			</div>
		</div>

		<!-- Mobile Menu Drawer / Dropdown -->
		{#if isMobileMenuOpen}
			<div
				class="lg:hidden px-4 pt-3 pb-6 space-y-2 shadow-2xl transition-all border-t {isPastHero
					? 'bg-white/98 dark:bg-slate-900/98 backdrop-blur-md border-slate-200 dark:border-slate-800'
					: 'bg-slate-950/95 backdrop-blur-xl border-white/15 text-white'}"
			>
				{#each navLinks as item}
					<a
						href={item.href}
						onclick={closeMenu}
						class="flex items-center justify-between px-3 py-2.5 text-base font-semibold rounded-xl transition-colors {isPastHero
							? 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
							: 'text-white hover:bg-white/10'}"
					>
						<span>{item.name}</span>
						<span class={isPastHero ? 'text-slate-400' : 'text-slate-300'}>
							<IconArrowRight size={16} />
						</span>
					</a>
				{/each}

				<div class="pt-3 border-t flex flex-col gap-2.5 {isPastHero ? 'border-slate-100 dark:border-slate-800' : 'border-white/15'}">
					<a
						href={isHome ? '#berita' : '/#berita'}
						onclick={closeMenu}
						class="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-sm"
					>
						<span>{m.hero_cta_ppdb()}</span>
					</a>

					<a
						href="/admin"
						class="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-xs transition-colors {isPastHero
							? 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700'
							: 'text-slate-200 hover:bg-white/10 border border-white/20'}"
					>
						<IconUserShield size={16} />
						<span>{m.nav_admin_portal()}</span>
					</a>
				</div>
			</div>
		{/if}
	</header>
</div>
