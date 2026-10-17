<script lang="ts">
	import { page } from '$app/state';
	import {
		IconHome,
		IconArrowLeft,
		IconReload,
		IconSchool,
		IconNews,
		IconAlertTriangle,
		IconCopy,
		IconCheck,
		IconLayoutDashboard
	} from '@tabler/icons-svelte';

	let copied = $state(false);
	let copyTimeout: ReturnType<typeof setTimeout> | null = null;

	const is404 = $derived(page.status === 404);
	const isAdmin = $derived(page.url.pathname.startsWith('/admin'));
	const errorMessage = $derived(
		page.error?.message || (is404 ? 'Halaman tidak ditemukan.' : 'Terjadi kendala pada sistem server.')
	);
	const errorId = $derived(page.error?.errorId);

	function goBack() {
		if (typeof window !== 'undefined') {
			if (window.history.length > 1) {
				window.history.back();
			} else {
				window.location.href = isAdmin ? '/admin' : '/';
			}
		}
	}

	function reloadPage() {
		if (typeof window !== 'undefined') {
			window.location.reload();
		}
	}

	async function copyErrorId() {
		if (!errorId || typeof window === 'undefined') return;
		try {
			await navigator.clipboard.writeText(errorId);
			copied = true;
			if (copyTimeout) clearTimeout(copyTimeout);
			copyTimeout = setTimeout(() => {
				copied = false;
			}, 2000);
		} catch (err) {
			console.error('Gagal menyalin errorId:', err);
		}
	}
</script>

<svelte:head>
	<title>{page.status} - {is404 ? 'Halaman Tidak Ditemukan' : 'Terjadi Kendala'} | SMKN 1 Selayar</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="min-h-screen flex flex-col justify-between bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 antialiased selection:bg-blue-600 selection:text-white">
	<!-- Top Simple Header Bar -->
	<header class="w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-30">
		<div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
			<a href="/" class="flex items-center gap-3 group">
				<div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 p-0.5 shadow-sm">
					<img
						src="/logo.webp"
						alt="Logo SMKN 1 Selayar"
						class="w-full h-full object-contain rounded-[10px] bg-white dark:bg-slate-900 p-0.5"
						width="36"
						height="36"
						onerror={(e) => {
							(e.currentTarget as HTMLImageElement).src = '/favicon.ico';
						}}
					/>
				</div>
				<div class="flex flex-col">
					<span class="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
						SMKN 1 Selayar
					</span>
					<span class="text-[10px] font-medium text-slate-500 dark:text-slate-400">
						Portal Informasi Resmi
					</span>
				</div>
			</a>

			<nav aria-label="Aksi Cepat">
				<a
					href="/"
					class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-all"
				>
					<IconHome size={16} />
					<span class="hidden sm:inline">Beranda</span>
				</a>
			</nav>
		</div>
	</header>

	<!-- Main Error Body Content -->
	<main class="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
		<!-- Decorative Ambient Background Blobs -->
		<div class="absolute -top-32 -left-32 w-96 h-96 bg-blue-500/10 dark:bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
		<div class="absolute -bottom-32 -right-32 w-96 h-96 bg-indigo-500/10 dark:bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

		<div class="max-w-2xl w-full mx-auto text-center relative z-10 space-y-8">
			<!-- Visual Status Code Badge & Illustration -->
			<div class="space-y-4">
				<div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider {is404 ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20' : 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20'}">
					{#if is404}
						<span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
						<span>Halaman Tidak Ditemukan</span>
					{:else}
						<IconAlertTriangle size={15} />
						<span>Kendala Sistem (Kode {page.status})</span>
					{/if}
				</div>

				<h1 class="text-7xl sm:text-9xl font-black tracking-tighter leading-none bg-gradient-to-b {is404 ? 'from-slate-900 via-blue-900 to-indigo-900 dark:from-white dark:via-blue-200 dark:to-indigo-400' : 'from-slate-900 via-rose-900 to-red-900 dark:from-white dark:via-rose-200 dark:to-red-400'} bg-clip-text text-transparent select-none drop-shadow-sm">
					{page.status}
				</h1>
			</div>

			<!-- Message Explanation -->
			<div class="space-y-3 max-w-lg mx-auto">
				<h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
					{#if is404}
						Tautan Tidak Ditemukan atau Telah Dipindahkan
					{:else if page.status === 403}
						Akses Halaman Dibatasi
					{:else}
						Terjadi Kendala pada Pemrosesan Server
					{/if}
				</h2>

				<p class="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
					{#if is404}
						Mohon maaf, halaman di URL <code class="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-300 text-xs font-mono break-all">{page.url.pathname}</code> tidak tersedia. Mungkin tautan telah kadaluarsa, dihapus, atau salah ketik.
					{:else}
						{errorMessage}
					{/if}
				</p>
			</div>

			<!-- Error ID Tracking Box for Diagnostics -->
			{#if errorId}
				<div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 max-w-md mx-auto shadow-xs text-left space-y-2">
					<div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
						<span>Kode Referensi Masalah:</span>
						{#if copied}
							<span class="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold">
								<IconCheck size={13} />
								<span>Tersalin!</span>
							</span>
						{/if}
					</div>
					<div class="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-950 px-3 py-2 rounded-xl border border-slate-200/70 dark:border-slate-800/80">
						<code class="text-xs font-mono text-slate-700 dark:text-slate-300 truncate">
							{errorId}
						</code>
						<button
							type="button"
							onclick={copyErrorId}
							title="Salin Kode Referensi Error"
							aria-label="Salin Kode Referensi Error"
							class="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer shrink-0"
						>
							{#if copied}
								<IconCheck size={16} class="text-emerald-500" />
							{:else}
								<IconCopy size={16} />
							{/if}
						</button>
					</div>
					<p class="text-[11px] text-slate-400 dark:text-slate-500 leading-snug">
						Gunakan kode di atas untuk dilaporkan kepada administrator teknis bila kendala terus berlanjut.
					</p>
				</div>
			{/if}

			<!-- Action Buttons Group -->
			<div class="flex flex-wrap items-center justify-center gap-3 pt-2">
				<button
					type="button"
					onclick={goBack}
					class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition-all cursor-pointer shadow-2xs"
				>
					<IconArrowLeft size={18} />
					<span>Kembali</span>
				</button>

				{#if !is404}
					<button
						type="button"
						onclick={reloadPage}
						class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-md hover:shadow-rose-500/20 transition-all cursor-pointer"
					>
						<IconReload size={18} />
						<span>Muat Ulang Halaman</span>
					</button>
				{/if}

				{#if isAdmin}
					<a
						href="/admin"
						class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-100 transition-all shadow-md"
					>
						<IconLayoutDashboard size={18} />
						<span>Kembali ke Admin</span>
					</a>
				{:else}
					<a
						href="/"
						class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-md hover:shadow-blue-500/20 transition-all"
					>
						<IconHome size={18} />
						<span>Kembali ke Beranda</span>
					</a>
				{/if}
			</div>

			<!-- Helpful Suggestions for 404 Navigation -->
			{#if is404}
				<div class="pt-6 border-t border-slate-200 dark:border-slate-800/80 max-w-lg mx-auto">
					<p class="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4">
						Mungkin Anda mencari salah satu halaman ini:
					</p>
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
						<a
							href="/program-keahlian"
							class="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 transition-all group"
						>
							<div class="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
								<IconSchool size={20} />
							</div>
							<div>
								<div class="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
									Program Keahlian
								</div>
								<div class="text-[11px] text-slate-500 dark:text-slate-400">
									Jurusan NKPI, APAPL & TKJ
								</div>
							</div>
						</a>

						<a
							href="/berita"
							class="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 transition-all group"
						>
							<div class="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
								<IconNews size={20} />
							</div>
							<div>
								<div class="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
									Warta & Berita
								</div>
								<div class="text-[11px] text-slate-500 dark:text-slate-400">
									Pengumuman & Agenda Terkini
								</div>
							</div>
						</a>
					</div>
				</div>
			{/if}
		</div>
	</main>

	<!-- Minimal Footer -->
	<footer class="w-full border-t border-slate-200 dark:border-slate-800/80 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
		<div class="max-w-6xl mx-auto px-4">
			<p>© 2026 SMKN 1 Selayar. Hak Cipta Dilindungi Undang-Undang.</p>
		</div>
	</footer>
</div>
