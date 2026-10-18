<script lang="ts">
	import { onMount } from 'svelte';
	import {
		IconBrandFacebook,
		IconBrandInstagram,
		IconBrandYoutube,
		IconBrandTiktok,
		IconMenu2,
		IconX,
		IconArrowRight,
		IconUserShield,
		IconChevronDown,
		IconCheck,
		IconLanguage,
		IconSun,
		IconMoon
	} from '@tabler/icons-svelte';
	import { getLocale, setLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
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
	let isLangOpen = $state(false);
	let isMobileLangOpen = $state(false);
	let langDropdownRef = $state<HTMLDivElement | null>(null);
	let mobileLangDropdownRef = $state<HTMLDivElement | null>(null);

	let scrollY = $state(0);
	let innerHeight = $state(0);

	const isHome = $derived(page.url.pathname === '/');
	const isNewsList = $derived(page.url.pathname === '/berita');

	function resolveLocale(): string {
		try {
			const loc = typeof getLocale === 'function' ? getLocale() : 'id';
			return typeof loc === 'string' ? loc : 'id';
		} catch {
			return 'id';
		}
	}

	let currentLocale = $state<string>(resolveLocale());
	const currentLocaleUpper = $derived((typeof currentLocale === 'string' ? currentLocale : 'id').toUpperCase());

	const navLinks = $derived.by(() => {
		const _ = currentLocale;
		const prefix = isHome ? '' : '/';
		return [
			{ name: m.nav_home(), href: isHome ? '#beranda' : '/' },
			{ name: m.nav_programs(), href: '/program-keahlian' },
			{ name: m.nav_greeting(), href: `${prefix}#sambutan` },
			{ name: m.nav_vision_mission(), href: `${prefix}#visi-misi` },
			{ name: m.nav_news(), href: '/berita' },
			{ name: m.nav_partner(), href: '/mitra' },
			{ name: m.nav_contact(), href: `${prefix}#kontak` }
		];
	});

	function closeMenu() {
		isMobileMenuOpen = false;
	}

	function toggleLangDropdown() {
		isLangOpen = !isLangOpen;
	}

	function toggleMobileLangDropdown() {
		isMobileLangOpen = !isMobileLangOpen;
	}

	function selectLocale(targetLocale: 'id' | 'en') {
		isLangOpen = false;
		isMobileLangOpen = false;
		if (targetLocale !== currentLocale) {
			currentLocale = targetLocale;
			setLocale(targetLocale);
		}
	}

	let isDark = $state(false);

	function toggleDarkMode() {
		isDark = !isDark;
		if (typeof document !== 'undefined') {
			if (isDark) {
				document.documentElement.classList.add('dark');
				try {
					localStorage.setItem('theme', 'dark');
				} catch {}
			} else {
				document.documentElement.classList.remove('dark');
				try {
					localStorage.setItem('theme', 'light');
				} catch {}
			}
		}
	}

	onMount(() => {
		if (typeof document !== 'undefined') {
			isDark = document.documentElement.classList.contains('dark');
		}
		try {
			const loc = resolveLocale();
			if (loc && loc !== currentLocale) {
				currentLocale = loc;
			}
		} catch {
			// ignore
		}
		function handleClickOutside(e: MouseEvent) {
			const target = e.target as Node;
			if (langDropdownRef && !langDropdownRef.contains(target)) {
				isLangOpen = false;
			}
			if (mobileLangDropdownRef && !mobileLangDropdownRef.contains(target)) {
				isMobileLangOpen = false;
			}
		}

		function handleGlobalKeydown(e: KeyboardEvent) {
			if (e.key === 'Escape') {
				isLangOpen = false;
				isMobileLangOpen = false;
			}
		}

		document.addEventListener('click', handleClickOutside);
		document.addEventListener('keydown', handleGlobalKeydown);
		return () => {
			document.removeEventListener('click', handleClickOutside);
			document.removeEventListener('keydown', handleGlobalKeydown);
		};
	});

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
	<!-- 1. Top Bar Bahasa & Informasi Instansi -->
	<div
		class="hidden lg:block text-xs transition-all border-b border-b-gray-700 duration-300 {isScrolled
			? 'max-h-0 opacity-0 overflow-hidden py-0 border-transparent pointer-events-none'
			: isPastHero
				? 'bg-slate-900 text-slate-300 border-b border-slate-800 py-2'
				: 'bg-transparent text-slate-200 py-2.5 border-b border-transparent'}"
	>
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
			<!-- Kiri: Toggle Pilihan Bahasa (ID / EN) -->
			<div class="relative inline-block text-left" bind:this={langDropdownRef}>
				<button
					type="button"
					onclick={toggleLangDropdown}
					class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold tracking-wider uppercase transition-all duration-200 border cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-400 {isPastHero
						? 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
						: 'bg-white/10 text-white border-white/20 hover:bg-white/20'}"
					aria-expanded={isLangOpen ? 'true' : 'false'}
					aria-haspopup="menu"
					aria-label="Pilih Bahasa"
				>
					<IconLanguage size={15} class="text-blue-400" />
					<span>{currentLocaleUpper}</span>
					<span class="inline-flex items-center transition-transform duration-200 {isLangOpen ? 'rotate-180' : ''}">
						<IconChevronDown size={14} />
					</span>
				</button>

				{#if isLangOpen}
					<div
						role="menu"
						class="absolute left-0 mt-1.5 w-48 rounded-xl shadow-2xl border overflow-hidden z-50 py-1 transition-all duration-150 {isPastHero
							? 'bg-slate-900 border-slate-800 text-slate-200'
							: 'bg-slate-950/95 backdrop-blur-md border-white/20 text-white'}"
					>
						<button
							type="button"
							role="menuitem"
							onclick={() => selectLocale('id')}
							class="w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer {currentLocale === 'id'
								? 'bg-blue-600/25 text-blue-400 font-bold'
								: 'hover:bg-white/10 text-slate-300 hover:text-white'}"
						>
							<div class="flex items-center gap-2">
								<span class="w-6 text-center font-bold text-[10px] px-1 py-0.5 rounded bg-white/10">ID</span>
								<span>{m.lang_id()}</span>
							</div>
							{#if currentLocale === 'id'}
								<IconCheck size={14} class="text-blue-400" />
							{/if}
						</button>

						<button
							type="button"
							role="menuitem"
							onclick={() => selectLocale('en')}
							class="w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer {currentLocale === 'en'
								? 'bg-blue-600/25 text-blue-400 font-bold'
								: 'hover:bg-white/10 text-slate-300 hover:text-white'}"
						>
							<div class="flex items-center gap-2">
								<span class="w-6 text-center font-bold text-[10px] px-1 py-0.5 rounded bg-white/10">EN</span>
								<span>{m.lang_en()}</span>
							</div>
							{#if currentLocale === 'en'}
								<IconCheck size={14} class="text-blue-400" />
							{/if}
						</button>
					</div>
				{/if}
			</div>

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

					<button
						type="button"
						onclick={toggleDarkMode}
						class="p-1 rounded-lg transition-colors cursor-pointer flex items-center justify-center {isPastHero
							? 'text-slate-300 hover:text-white hover:bg-slate-800'
							: 'text-slate-200 hover:text-white hover:bg-white/10'}"
						aria-label={isDark ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
						title={isDark ? 'Mode Terang' : 'Mode Gelap'}
					>
						{#if isDark}
							<IconSun size={16} class="text-amber-400" />
						{:else}
							<IconMoon size={16} class="text-sky-300" />
						{/if}
					</button>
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

				<!-- Mobile Nav Controls: Language Toggle & Hamburger Button -->
				<div class="flex items-center gap-2 lg:hidden">
					<div class="relative inline-block text-left" bind:this={mobileLangDropdownRef}>
						<button
							type="button"
							onclick={toggleMobileLangDropdown}
							class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors border cursor-pointer {isPastHero
								? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
								: 'bg-white/10 text-white border-white/20'}"
							aria-expanded={isMobileLangOpen ? 'true' : 'false'}
							aria-haspopup="menu"
							aria-label="Pilih Bahasa"
						>
							<span>{currentLocaleUpper}</span>
							<span class="inline-flex items-center transition-transform duration-200 {isMobileLangOpen ? 'rotate-180' : ''}">
								<IconChevronDown size={14} />
							</span>
						</button>

						{#if isMobileLangOpen}
							<div
								role="menu"
								class="absolute right-0 mt-1.5 w-44 rounded-xl shadow-2xl border overflow-hidden z-50 py-1 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
							>
								<button
									type="button"
									role="menuitem"
									onclick={() => selectLocale('id')}
									class="w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer {currentLocale === 'id'
										? 'bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-bold'
										: 'hover:bg-slate-100 dark:hover:bg-slate-800'}"
								>
									<div class="flex items-center gap-2">
										<span class="font-bold text-[10px] px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800">ID</span>
										<span>{m.lang_id()}</span>
									</div>
									{#if currentLocale === 'id'}
										<IconCheck size={14} class="text-blue-600 dark:text-blue-400" />
									{/if}
								</button>
								<button
									type="button"
									role="menuitem"
									onclick={() => selectLocale('en')}
									class="w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer {currentLocale === 'en'
										? 'bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-bold'
										: 'hover:bg-slate-100 dark:hover:bg-slate-800'}"
								>
									<div class="flex items-center gap-2">
										<span class="font-bold text-[10px] px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800">EN</span>
										<span>{m.lang_en()}</span>
									</div>
									{#if currentLocale === 'en'}
										<IconCheck size={14} class="text-blue-600 dark:text-blue-400" />
									{/if}
								</button>
							</div>
						{/if}
					</div>

					<button
						type="button"
						onclick={toggleDarkMode}
						class="inline-flex items-center justify-center p-2 rounded-lg text-xs font-bold transition-colors border cursor-pointer {isPastHero
							? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
							: 'bg-white/10 text-white border-white/20'}"
						aria-label={isDark ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
						title={isDark ? 'Mode Terang' : 'Mode Gelap'}
					>
						{#if isDark}
							<IconSun size={15} class="text-amber-400" />
						{:else}
							<IconMoon size={15} class="text-sky-300" />
						{/if}
					</button>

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

					<div class="flex items-center gap-2">
						<a
							href="/admin"
							class="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-xs transition-colors {isPastHero
								? 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700'
								: 'text-slate-200 hover:bg-white/10 border border-white/20'}"
						>
							<IconUserShield size={16} />
							<span>{m.nav_admin_portal()}</span>
						</a>

						<button
							type="button"
							onclick={toggleDarkMode}
							class="px-3 py-2.5 rounded-xl flex items-center justify-center transition-colors border cursor-pointer shrink-0 {isPastHero
								? 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700'
								: 'text-slate-200 hover:bg-white/10 border border-white/20'}"
							aria-label={isDark ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
							title={isDark ? 'Mode Terang' : 'Mode Gelap'}
						>
							{#if isDark}
								<IconSun size={16} class="text-amber-400" />
							{:else}
								<IconMoon size={16} class="text-sky-300" />
							{/if}
						</button>
					</div>
				</div>
			</div>
		{/if}
	</header>
</div>
