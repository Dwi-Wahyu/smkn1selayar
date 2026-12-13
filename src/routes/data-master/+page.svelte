<script lang="ts">
	import type { PageData } from './$types.js';
	import { goto } from '$app/navigation';
	import { IconSearch, IconChevronLeft, IconChevronRight } from '@tabler/icons-svelte';
	import Navbar from '#lib/components/landing/Navbar.svelte';
	import Footer from '#lib/components/landing/Footer.svelte';
	import { m } from '#lib/messages.js';
	import { CardSelect, Input, Button } from '#lib/components/index.js';
	import { PAGE_LIMIT_OPTIONS } from '#lib/utils/rombongan-belajar.js';

	let { data }: { data: PageData } = $props();

	let searchInput = $state(data.search);
	let programFilter = $state(data.programFilter);
	let limitValue = $state(String(data.limit));
	let rombelViewMode = $state<'ringkasan' | 'detail'>('ringkasan');

	$effect(() => {
		searchInput = data.search;
		programFilter = data.programFilter;
		limitValue = String(data.limit);
	});

	function buildUrl(overrides: Record<string, string | number | null>) {
		const params = new URLSearchParams();
		const tab = overrides.tab ?? data.tab;
		const q = overrides.q !== undefined ? overrides.q : searchInput;
		const program = overrides.program !== undefined ? overrides.program : programFilter;
		const limit = overrides.limit ?? limitValue;
		const page = overrides.page ?? 1;

		params.set('tab', String(tab));
		if (q) params.set('q', String(q));
		if (program) params.set('program', String(program));
		params.set('limit', String(limit));
		params.set('page', String(page));

		return `/data-master?${params.toString()}`;
	}

	function applyFilter(page = 1) {
		goto(buildUrl({ page }), { reset: false });
	}

	function switchTab(target: 'guru' | 'rombel') {
		goto(buildUrl({ tab: target, q: '', program: '', page: 1 }), { reset: false });
	}

	const startIndex = $derived((data.page - 1) * data.limit);

	const programOptions = $derived([
		{ value: '', label: 'Semua Program Keahlian' },
		...(data.tab === 'guru' ? [{ value: 'umum', label: 'Umum' }] : []),
		...data.programs.map((prog) => ({
			value: String(prog.id),
			label: `${prog.kode} - ${prog.nama}`
		}))
	]);

	const limitOptions = PAGE_LIMIT_OPTIONS.map((opt) => ({
		value: String(opt),
		label: `${opt} data per halaman`
	}));

	const rombelMatrix = $derived.by(() => {
		const programs = data.programs;
		const tingkatSet = new Set<string>();
		const cellMap = new Map<string, number>();

		for (const item of data.allRombelSummaries) {
			tingkatSet.add(item.tingkat);
			const key = `${item.tingkat}::${item.programKode ?? ''}`;
			cellMap.set(key, (cellMap.get(key) ?? 0) + item.jumlahRombel);
		}

		const tingkatList = Array.from(tingkatSet).sort((a, b) => Number(a) - Number(b));
		const rows = tingkatList.map((tingkat) => {
			const counts: Record<string, number> = {};
			let total = 0;
			for (const prog of programs) {
				const val = cellMap.get(`${tingkat}::${prog.kode}`) ?? 0;
				counts[prog.kode] = val;
				total += val;
			}
			return { tingkat, counts, total };
		});

		const colTotals: Record<string, number> = {};
		let grandTotal = 0;
		for (const prog of programs) {
			const sum = rows.reduce((acc, r) => acc + (r.counts[prog.kode] ?? 0), 0);
			colTotals[prog.kode] = sum;
			grandTotal += sum;
		}

		return { programs, rows, colTotals, grandTotal };
	});
</script>

<svelte:head>
	<title>Data Master - {data.profile?.namaSekolah || 'SMKN 1 Selayar'}</title>
</svelte:head>

<div class="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
	<Navbar contacts={data.contacts} />

	<main class="flex-1">
		<!-- Header Banner -->
		<section class="bg-linear-to-b from-slate-900 via-slate-900 to-slate-950 text-white pt-32 sm:pt-36 lg:pt-40 pb-14 sm:pb-20 border-b border-slate-800">
			<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<!-- Breadcrumb -->
				<nav class="flex items-center gap-1.5 text-xs text-slate-400 mb-6" aria-label="Breadcrumb">
					<a href="/" class="hover:text-white transition-colors">{m.nav_home()}</a>
					<IconChevronRight size={14} class="text-slate-500" />
					<span class="text-blue-400 font-semibold">Data Master</span>
				</nav>

				<div class="max-w-3xl space-y-3">
					<h1 class="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
						Data Master
					</h1>
					<p class="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
						Daftar lengkap tenaga pendidik dan rangkuman rombongan belajar berdasarkan program keahlian di {data.profile?.namaSekolah || 'SMKN 1 Selayar'}.
					</p>
				</div>
			</div>
		</section>

		<section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
			<!-- Tabs & View Mode Toggle -->
			<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800">
				<div class="flex items-center gap-2">
					<button
						type="button"
						onclick={() => switchTab('guru')}
						class="px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer {data.tab === 'guru'
							? 'border-blue-600 text-blue-600 dark:text-blue-400'
							: 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'}"
					>
						Data Guru
					</button>
					<button
						type="button"
						onclick={() => switchTab('rombel')}
						class="px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer {data.tab === 'rombel'
							? 'border-blue-600 text-blue-600 dark:text-blue-400'
							: 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400'}"
					>
						Rombongan Belajar
					</button>
				</div>

				{#if data.tab === 'rombel'}
					<div class="inline-flex p-1 mb-2 sm:mb-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 self-start sm:self-auto">
						<button
							type="button"
							onclick={() => (rombelViewMode = 'ringkasan')}
							class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer {rombelViewMode === 'ringkasan'
								? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
								: 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}"
						>
							Ringkasan
						</button>
						<button
							type="button"
							onclick={() => (rombelViewMode = 'detail')}
							class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer {rombelViewMode === 'detail'
								? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
								: 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}"
						>
							Detail
						</button>
					</div>
				{/if}
			</div>

			{#if data.tab === 'rombel' && rombelViewMode === 'ringkasan'}
				<!-- Tabel Ringkasan Format Matriks Excel -->
				<div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
					<div class="overflow-x-auto">
						<table class="w-full text-sm text-left">
							<thead class="bg-blue-600 text-white text-xs uppercase tracking-wider">
								<tr>
									<th class="px-4 py-3.5 text-center">Tingkat</th>
									{#each rombelMatrix.programs as prog (prog.id)}
										<th class="px-4 py-3.5 text-center">{prog.kode}</th>
									{/each}
									<th class="px-4 py-3.5 text-center bg-blue-700">Jumlah</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-slate-100 dark:divide-slate-800">
								{#each rombelMatrix.rows as row (row.tingkat)}
									<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
										<td class="px-4 py-3.5 text-center font-bold text-slate-900 dark:text-white">
											{row.tingkat}
										</td>
										{#each rombelMatrix.programs as prog (prog.id)}
											<td class="px-4 py-3.5 text-center text-slate-700 dark:text-slate-300">
												{row.counts[prog.kode] ?? 0}
											</td>
										{/each}
										<td class="px-4 py-3.5 text-center font-bold text-blue-600 dark:text-blue-400 bg-slate-50/70 dark:bg-slate-800/30">
											{row.total}
										</td>
									</tr>
								{:else}
									<tr>
										<td colspan={rombelMatrix.programs.length + 2} class="px-4 py-10 text-center text-slate-500">
											Data rombongan belajar tidak ditemukan.
										</td>
									</tr>
								{/each}
							</tbody>
							{#if rombelMatrix.rows.length > 0}
								<tfoot class="bg-slate-100 dark:bg-slate-800/70 border-t border-slate-200 dark:border-slate-700 font-bold">
									<tr>
										<td class="px-4 py-3.5 text-center text-slate-900 dark:text-white">Total</td>
										{#each rombelMatrix.programs as prog (prog.id)}
											<td class="px-4 py-3.5 text-center text-slate-900 dark:text-white">
												{rombelMatrix.colTotals[prog.kode] ?? 0}
											</td>
										{/each}
										<td class="px-4 py-3.5 text-center text-blue-600 dark:text-blue-400">
											{rombelMatrix.grandTotal}
										</td>
									</tr>
								</tfoot>
							{/if}
						</table>
					</div>
				</div>
			{:else}
				<!-- Filter -->
				<div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
					<form
						class="md:col-span-5 flex gap-2"
						onsubmit={(e) => {
							e.preventDefault();
							applyFilter(1);
						}}
					>
						<Input
							label="Pencarian"
							placeholder={data.tab === 'guru' ? 'Cari nama, NIP/NPPPK, mapel...' : 'Cari program keahlian atau tingkat...'}
							bind:value={searchInput}
						/>
						<div class="self-end">
							<Button type="submit" variant="primary" aria-label="Cari">
								<IconSearch size={18} />
							</Button>
						</div>
					</form>

					<div class="md:col-span-4">
						<CardSelect
							label="Program Keahlian"
							options={programOptions}
							bind:value={programFilter}
							placeholder="Semua Program Keahlian"
							onChange={() => applyFilter(1)}
							class="w-full"
						/>
					</div>

					<div class="md:col-span-3">
						<CardSelect
							label="Tampilkan"
							options={limitOptions}
							bind:value={limitValue}
							placeholder="10 data per halaman"
							onChange={() => applyFilter(1)}
							class="w-full"
						/>
					</div>
				</div>

				<!-- Tabel dengan Lazy Loading Skeleton -->
				{#await data.rombelPromise}
					<div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 animate-pulse">
						<div class="h-10 rounded-lg bg-slate-200 dark:bg-slate-800"></div>
						{#each Array(8) as _}
							<div class="h-9 rounded-lg bg-slate-100 dark:bg-slate-800/60"></div>
						{/each}
					</div>
				{:then rombel}
					<div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
						<div class="overflow-x-auto">
							{#if data.tab === 'guru'}
								<table class="w-full text-sm text-left">
									<thead class="bg-blue-600 text-white text-xs uppercase tracking-wider">
										<tr>
											<th class="px-4 py-3.5 w-12 text-center">No</th>
											<th class="px-4 py-3.5">Nama Lengkap</th>
											<th class="px-4 py-3.5">NIP/NPPPK</th>
											<th class="px-4 py-3.5">Program Keahlian</th>
											<th class="px-4 py-3.5">Pangkat</th>
											<th class="px-4 py-3.5">Golongan</th>
											<th class="px-4 py-3.5">Mapel</th>
										</tr>
									</thead>
									<tbody class="divide-y divide-slate-100 dark:divide-slate-800">
										{#each rombel.teachers as row, idx (row.id)}
											<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
												<td class="px-4 py-3 text-center text-slate-500">{startIndex + idx + 1}</td>
												<td class="px-4 py-3 font-semibold text-slate-900 dark:text-white">{row.nama}</td>
												<td class="px-4 py-3 text-slate-600 dark:text-slate-300">{row.nip || '-'}</td>
												<td class="px-4 py-3 text-slate-600 dark:text-slate-300">
													{row.programKode ? `${row.programKode} - ${row.programNama}` : 'Umum'}
												</td>
												<td class="px-4 py-3 text-slate-600 dark:text-slate-300">{row.pangkat || '-'}</td>
												<td class="px-4 py-3 text-slate-600 dark:text-slate-300">{row.golongan || '-'}</td>
												<td class="px-4 py-3 text-slate-600 dark:text-slate-300">{row.jabatan || '-'}</td>
											</tr>
										{:else}
											<tr>
												<td colspan="7" class="px-4 py-10 text-center text-slate-500">
													Data guru tidak ditemukan.
												</td>
											</tr>
										{/each}
									</tbody>
								</table>
							{:else}
								<table class="w-full text-sm text-left">
									<thead class="bg-blue-600 text-white text-xs uppercase tracking-wider">
										<tr>
											<th class="px-4 py-3.5 w-12 text-center">No</th>
											<th class="px-4 py-3.5">Program Keahlian</th>
											<th class="px-4 py-3.5 text-center">Tingkat</th>
											<th class="px-4 py-3.5 text-center">Jumlah Rombel</th>
											<th class="px-4 py-3.5 text-center">Jumlah Murid</th>
											<th class="px-4 py-3.5 text-center">Tahun Ajaran</th>
										</tr>
									</thead>
									<tbody class="divide-y divide-slate-100 dark:divide-slate-800">
										{#each rombel.rombelSummaries as row, idx (row.id)}
											<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50">
												<td class="px-4 py-3 text-center text-slate-500">{startIndex + idx + 1}</td>
												<td class="px-4 py-3 font-semibold text-slate-900 dark:text-white">
													{row.programKode} - {row.programNama}
												</td>
												<td class="px-4 py-3 text-center text-slate-600 dark:text-slate-300">Kelas {row.tingkat}</td>
												<td class="px-4 py-3 text-center font-semibold text-blue-600 dark:text-blue-400">
													{row.jumlahRombel}
												</td>
												<td class="px-4 py-3 text-center font-semibold text-slate-800 dark:text-slate-200">
													{row.jumlahMurid}
												</td>
												<td class="px-4 py-3 text-center text-slate-600 dark:text-slate-300">{row.tahunAjaran || '-'}</td>
											</tr>
										{:else}
											<tr>
												<td colspan="6" class="px-4 py-10 text-center text-slate-500">
													Data rombongan belajar tidak ditemukan.
												</td>
											</tr>
										{/each}
									</tbody>
								</table>
							{/if}
						</div>

						<!-- Pagination -->
						<div class="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
							<div>
								Menampilkan
								<span class="font-semibold text-slate-900 dark:text-white">
									{rombel.total === 0 ? 0 : startIndex + 1}
								</span>
								-
								<span class="font-semibold text-slate-900 dark:text-white">
									{Math.min(startIndex + rombel.limit, rombel.total)}
								</span>
								dari
								<span class="font-semibold text-slate-900 dark:text-white">{rombel.total}</span>
								data
							</div>

							<div class="flex items-center gap-2">
								<Button
									variant="outline"
									size="sm"
									disabled={rombel.page <= 1}
									onclick={() => applyFilter(rombel.page - 1)}
									class="gap-1"
								>
									<IconChevronLeft size={15} />
									<span>Sebelumnya</span>
								</Button>
								<span class="font-medium text-slate-800 dark:text-slate-200 px-1">
									Halaman {rombel.page} / {rombel.totalPages}
								</span>
								<Button
									variant="outline"
									size="sm"
									disabled={rombel.page >= rombel.totalPages}
									onclick={() => applyFilter(rombel.page + 1)}
									class="gap-1"
								>
									<span>Berikutnya</span>
									<IconChevronRight size={15} />
								</Button>
							</div>
						</div>
					</div>
				{:catch}
					<div class="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-sm text-red-600 dark:text-red-400">
						Gagal memuat data master. Silakan coba muat ulang halaman.
					</div>
				{/await}
			{/if}
		</section>
	</main>

	<Footer contacts={data.contacts} profile={data.profile} />
</div>
