<script lang="ts">
	import { IconUsersGroup, IconArrowRight } from '@tabler/icons-svelte';
	import { CardSelect } from '#lib/components/index.js';
	import type { LandingRombelData, PublicTeacher, PublicRombelSummary } from '../../../routes/+page.js';

	interface StudyProgram {
		id: number;
		nama: string;
		kode: string;
	}

	interface Props {
		programs?: StudyProgram[];
		rombelPromise: Promise<LandingRombelData>;
	}

	let { programs = [], rombelPromise }: Props = $props();

	let activeTab = $state<'guru' | 'rombel'>('guru');
	let selectedProgram = $state('');

	const programOptions = $derived([
		{ value: '', label: 'Semua Program Keahlian' },
		...(activeTab === 'guru' ? [{ value: 'umum', label: 'Umum' }] : []),
		...programs.map((prog) => ({
			value: String(prog.id),
			label: `${prog.kode} - ${prog.nama}`
		}))
	]);

	function switchTab(tab: 'guru' | 'rombel') {
		activeTab = tab;
		if (tab === 'rombel' && selectedProgram === 'umum') {
			selectedProgram = '';
		}
	}

	function getFilteredTeachers(list: PublicTeacher[]) {
		return list
			.filter((t) => {
				if (!selectedProgram) return true;
				if (selectedProgram === 'umum') return t.studyProgramId === null;
				return String(t.studyProgramId) === selectedProgram;
			})
			.slice(0, 10);
	}

	function getFilteredRombel(list: PublicRombelSummary[]) {
		return list
			.filter((s) => {
				if (!selectedProgram) return true;
				return String(s.studyProgramId) === selectedProgram;
			})
			.slice(0, 15);
	}
</script>

<section
	id="rombongan-belajar"
	class="py-16 sm:py-24 bg-slate-50 dark:bg-slate-900/50 border-y border-slate-200/70 dark:border-slate-800"
>
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
		<!-- Header -->
		<div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
			<div class="space-y-2">
				<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold uppercase tracking-wider">
					<IconUsersGroup size={15} />
					<span>Data Master</span>
				</div>
				<h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
					Data Pendidik & Rombongan Belajar
				</h2>
				<p class="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
					Daftar tenaga pendidik dan rangkuman rombongan belajar berdasarkan program keahlian di lingkungan sekolah.
				</p>
			</div>

			<a
				href="/rombongan-belajar?tab={activeTab}"
				class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors self-start md:self-auto"
			>
				<span>Lihat Selengkapnya</span>
				<IconArrowRight size={16} />
			</a>
		</div>

		{#await rombelPromise}
			<!-- Skeleton Loading -->
			<div class="space-y-4 animate-pulse">
				<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
					<div class="h-10 w-64 rounded-xl bg-slate-200 dark:bg-slate-800"></div>
					<div class="h-10 w-full sm:w-72 rounded-xl bg-slate-200 dark:bg-slate-800"></div>
				</div>
				<div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden p-4 space-y-3">
					<div class="h-10 rounded-lg bg-slate-200 dark:bg-slate-800"></div>
					{#each Array(6) as _}
						<div class="h-9 rounded-lg bg-slate-100 dark:bg-slate-800/60"></div>
					{/each}
				</div>
			</div>
		{:then rombel}
			<!-- Kontrol Tab & Filter -->
			<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
				<div class="inline-flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 self-start">
					<button
						type="button"
						onclick={() => switchTab('guru')}
						class="px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer {activeTab === 'guru'
							? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
							: 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}"
					>
						Data Guru ({rombel.teachers.length})
					</button>
					<button
						type="button"
						onclick={() => switchTab('rombel')}
						class="px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer {activeTab === 'rombel'
							? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
							: 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}"
					>
						Rombongan Belajar ({rombel.rombelSummaries.reduce((acc, r) => acc + r.jumlahRombel, 0)} Rombel)
					</button>
				</div>

				<div class="w-full sm:w-72">
					<CardSelect
						options={programOptions}
						bind:value={selectedProgram}
						placeholder="Semua Program Keahlian"
						class="w-full"
					/>
				</div>
			</div>

			<!-- Tabel -->
			<div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
				<div class="overflow-x-auto">
					{#if activeTab === 'guru'}
						{@const rows = getFilteredTeachers(rombel.teachers)}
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
								{#each rows as row, idx (row.id)}
									<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
										<td class="px-4 py-3 text-center text-slate-500">{idx + 1}</td>
										<td class="px-4 py-3 font-semibold text-slate-900 dark:text-white">{row.nama}</td>
										<td class="px-4 py-3 text-slate-600 dark:text-slate-300">{row.nip || '-'}</td>
										<td class="px-4 py-3 text-slate-600 dark:text-slate-300">
											{row.programKode ? `${row.programNama}` : 'Umum'}
										</td>
										<td class="px-4 py-3 text-slate-600 dark:text-slate-300">{row.pangkat || '-'}</td>
										<td class="px-4 py-3 text-slate-600 dark:text-slate-300">{row.golongan || '-'}</td>
										<td class="px-4 py-3 text-slate-600 dark:text-slate-300">{row.jabatan || '-'}</td>
									</tr>
								{:else}
									<tr>
										<td colspan="7" class="px-4 py-10 text-center text-slate-500">
											Belum ada data guru untuk ditampilkan.
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					{:else}
						{@const rows = getFilteredRombel(rombel.rombelSummaries)}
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
								{#each rows as row, idx (row.id)}
									<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
										<td class="px-4 py-3 text-center text-slate-500">{idx + 1}</td>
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
											Belum ada data rombongan belajar untuk ditampilkan.
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					{/if}
				</div>
			</div>
		{:catch}
			<div class="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
				Gagal memuat data rombongan belajar.
			</div>
		{/await}
	</div>
</section>