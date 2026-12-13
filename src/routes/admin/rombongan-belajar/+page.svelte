<script lang="ts">
	import type { PageServerData, ActionData } from './$types.js';
	import { goto, invalidateAll } from '$app/navigation';
	import { enhance } from '$app/forms';
	import {
		Button,
		Input,
		Badge,
		CardSelect,
		Card,
		CardHeader,
		CardTitle,
		CardDescription,
		CardContent,
		ConfirmModal
	} from '#lib/components/index.js';
	import { toast } from '#lib/utils/toast.svelte.js';
	import { PAGE_LIMIT_OPTIONS } from '#lib/utils/rombongan-belajar.js';
	import {
		IconUsersGroup,
		IconPlus,
		IconEdit,
		IconTrash,
		IconDownload,
		IconUpload,
		IconFileSpreadsheet,
		IconSearch,
		IconX,
		IconChevronLeft,
		IconChevronRight
	} from '@tabler/icons-svelte';

	let { data, form }: { data: PageServerData; form: ActionData } = $props();

	let searchInput = $state(data.search);
	let programFilter = $state(data.programFilter);
	let limitValue = $state(String(data.limit));

	$effect(() => {
		searchInput = data.search;
		programFilter = data.programFilter;
		limitValue = String(data.limit);
	});

	let isModalOpen = $state(false);
	let isDeleteModalOpen = $state(false);
	let isSubmitting = $state(false);
	let isUploading = $state(false);
	let fileInputRef = $state<HTMLInputElement | null>(null);
	let importErrors = $state<string[]>([]);

	let deleteId = $state<number | null>(null);
	let deleteName = $state('');

	let teacherForm = $state({
		id: 0,
		nama: '',
		nip: '',
		studyProgramId: '',
		pangkat: '',
		golongan: '',
		jabatan: ''
	});

	let rombelForm = $state({
		id: 0,
		studyProgramId: '',
		tingkat: '10',
		jumlahRombel: '0',
		jumlahMurid: '0',
		tahunAjaran: '2025/2026'
	});

	const startIndex = $derived((data.page - 1) * data.limit);

	let lastForm: unknown = null;
	$effect(() => {
		if (form && form !== lastForm) {
			lastForm = form;
			if (form.success) {
				toast.success(form.message || 'Operasi berhasil dilakukan.');
				isModalOpen = false;
			} else if (form.message) {
				toast.error(form.message);
			}
		}
	});

	const errors = $derived(
		((form && 'errors' in form ? form.errors : {}) ?? {}) as Record<string, string | undefined>
	);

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

		return `/admin/rombongan-belajar?${params.toString()}`;
	}

	function applyFilter(page = 1) {
		goto(buildUrl({ page }), { reset: false });
	}

	function switchTab(target: 'guru' | 'rombel') {
		importErrors = [];
		goto(buildUrl({ tab: target, q: '', program: '', page: 1 }), { reset: false });
	}

	function openCreateModal() {
		if (data.tab === 'guru') {
			teacherForm = {
				id: 0,
				nama: '',
				nip: '',
				studyProgramId: '',
				pangkat: '',
				golongan: '',
				jabatan: ''
			};
		} else {
			rombelForm = {
				id: 0,
				studyProgramId: data.programs[0] ? String(data.programs[0].id) : '',
				tingkat: '10',
				jumlahRombel: '1',
				jumlahMurid: '0',
				tahunAjaran: '2025/2026'
			};
		}
		isModalOpen = true;
	}

	function openEditTeacher(row: (typeof data.teachers)[number]) {
		teacherForm = {
			id: row.id,
			nama: row.nama,
			nip: row.nip ?? '',
			studyProgramId: row.studyProgramId ? String(row.studyProgramId) : '',
			pangkat: row.pangkat ?? '',
			golongan: row.golongan ?? '',
			jabatan: row.jabatan ?? ''
		};
		isModalOpen = true;
	}

	function openEditRombel(row: (typeof data.rombelSummaries)[number]) {
		rombelForm = {
			id: row.id,
			studyProgramId: String(row.studyProgramId),
			tingkat: row.tingkat,
			jumlahRombel: String(row.jumlahRombel),
			jumlahMurid: String(row.jumlahMurid),
			tahunAjaran: row.tahunAjaran ?? '2025/2026'
		};
		isModalOpen = true;
	}

	function openDeleteModal(id: number, name: string) {
		deleteId = id;
		deleteName = name;
		isDeleteModalOpen = true;
	}

	async function handleExcelImport(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		isUploading = true;
		importErrors = [];

		try {
			const fd = new FormData();
			fd.append('type', data.tab);
			fd.append('file', file);

			const res = await fetch('/api/rombongan-belajar/excel', {
				method: 'POST',
				body: fd
			});
			const result = await res.json();

			if (res.ok && result.success) {
				toast.success(result.message);
				importErrors = result.errors ?? [];
				await invalidateAll();
			} else {
				toast.error(result.message || 'Gagal mengimpor file Excel.');
			}
		} catch {
			toast.error('Terjadi kesalahan jaringan saat mengunggah file Excel.');
		} finally {
			isUploading = false;
			input.value = '';
		}
	}

	const programOptions = $derived([
		{ value: '', label: 'Semua Program Keahlian' },
		...(data.tab === 'guru' ? [{ value: 'umum', label: 'Umum' }] : []),
		...data.programs.map((prog) => ({
			value: String(prog.id),
			label: `${prog.kode} - ${prog.nama}`
		}))
	]);

	const teacherProgramOptions = $derived([
		{ value: '', label: 'Umum' },
		...data.programs.map((prog) => ({
			value: String(prog.id),
			label: `${prog.kode} - ${prog.nama}`
		}))
	]);

	const rombelProgramOptions = $derived(
		data.programs.map((prog) => ({
			value: String(prog.id),
			label: `${prog.kode} - ${prog.nama}`
		}))
	);

	const tingkatOptions = [
		{ value: '10', label: 'Kelas 10' },
		{ value: '11', label: 'Kelas 11' },
		{ value: '12', label: 'Kelas 12' }
	];

	const limitOptions = PAGE_LIMIT_OPTIONS.map((opt) => ({
		value: String(opt),
		label: `${opt} data per halaman`
	}));
</script>

<svelte:head>
	<title>Data Master - Admin SMKN 1 Selayar</title>
</svelte:head>

<div class="space-y-6">
	<!-- Page Header -->
	<div class="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200/80 dark:border-gray-800 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
		<div class="flex items-center gap-3">
			<div class="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
				<IconUsersGroup size={28} stroke={2} />
			</div>
			<div>
				<h1 class="text-2xl font-bold text-gray-900 dark:text-white">Data Master</h1>
				
		<div class="flex flex-wrap items-center gap-2">
			<a href="/api/rombongan-belajar/excel?type={data.tab}&mode=template">
				<Button variant="outline" size="sm" class="gap-1.5">
					<IconFileSpreadsheet size={16} />
					<span>Template Excel</span>
				</Button>
			</a>

			<a href="/api/rombongan-belajar/excel?type={data.tab}&mode=export">
				<Button variant="outline" size="sm" class="gap-1.5">
					<IconDownload size={16} />
					<span>Export Excel</span>
				</Button>
			</a>

			<input
				bind:this={fileInputRef}
				type="file"
				accept=".xlsx,.xls"
				class="hidden"
				onchange={handleExcelImport}
			/>
			<Button
				variant="secondary"
				size="sm"
				loading={isUploading}
				class="gap-1.5"
				onclick={() => fileInputRef?.click()}
			>
				<IconUpload size={16} />
				<span>Import Excel</span>
			</Button>

			<Button variant="primary" size="sm" class="gap-1.5" onclick={openCreateModal}>
				<IconPlus size={16} />
				<span>Tambah {data.tab === 'guru' ? 'Guru' : 'Rombel'}</span>
			</Button>
		</div>
			</div>
		</div>

	</div>

	{#if importErrors.length > 0}
		<div class="px-4 py-3 rounded-xl text-sm border bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300">
			<p class="font-semibold">Beberapa baris dilewati saat import:</p>
			<ul class="mt-1 list-disc list-inside text-xs space-y-0.5">
				{#each importErrors as err}
					<li>{err}</li>
				{/each}
			</ul>
		</div>
	{/if}

	<!-- Tabs -->
	<div class="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800">
		<button
			type="button"
			onclick={() => switchTab('guru')}
			class="px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer {data.tab === 'guru'
				? 'border-blue-600 text-blue-600 dark:text-blue-400'
				: 'border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400'}"
		>
			Data Guru
		</button>
		<button
			type="button"
			onclick={() => switchTab('rombel')}
			class="px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer {data.tab === 'rombel'
				? 'border-blue-600 text-blue-600 dark:text-blue-400'
				: 'border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400'}"
		>
			Rombongan Belajar
		</button>
	</div>

	<!-- Filter & Tabel Card -->
	<Card>
		<CardHeader>
			<CardTitle>
				{data.tab === 'guru' ? 'Daftar Guru' : 'Daftar Rombongan Belajar'} ({data.total})
			</CardTitle>
			<CardDescription>
				Gunakan filter program keahlian dan pencarian untuk menyaring data.
			</CardDescription>
		</CardHeader>
		<CardContent class="space-y-4">
			<!-- Filter Bar -->
			<div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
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

			<!-- Tabel -->
			<div class="overflow-x-auto">
				{#if data.tab === 'guru'}
					<table class="w-full text-sm text-left">
						<thead class="bg-gray-50 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 uppercase text-xs">
							<tr>
								<th class="px-4 py-3 rounded-l-lg w-12">No</th>
								<th class="px-4 py-3">Nama Lengkap</th>
								<th class="px-4 py-3">NIP/NPPPK</th>
								<th class="px-4 py-3">Program Keahlian</th>
								<th class="px-4 py-3">Pangkat</th>
								<th class="px-4 py-3">Golongan</th>
								<th class="px-4 py-3">Mapel</th>
								<th class="px-4 py-3 rounded-r-lg text-right">Aksi</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-gray-100 dark:divide-gray-800">
							{#each data.teachers as row, idx (row.id)}
								<tr class="hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition-colors">
									<td class="px-4 py-3 text-gray-500">{startIndex + idx + 1}</td>
									<td class="px-4 py-3 font-semibold text-gray-900 dark:text-white">{row.nama}</td>
									<td class="px-4 py-3 text-gray-600 dark:text-gray-300">{row.nip || '-'}</td>
									<td class="px-4 py-3">
										<Badge variant={row.programKode ? 'info' : 'default'}>
											{row.programKode ? `${row.programKode} - ${row.programNama}` : 'Umum'}
										</Badge>
									</td>
									<td class="px-4 py-3 text-gray-600 dark:text-gray-300">{row.pangkat || '-'}</td>
									<td class="px-4 py-3 text-gray-600 dark:text-gray-300">{row.golongan || '-'}</td>
									<td class="px-4 py-3 text-gray-600 dark:text-gray-300">{row.jabatan || '-'}</td>
									<td class="px-4 py-3 text-right whitespace-nowrap">
										<div class="inline-flex items-center gap-1">
											<button
												type="button"
												onclick={() => openEditTeacher(row)}
												class="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
												title="Sunting Guru"
											>
												<IconEdit size={18} />
											</button>
											<button
												type="button"
												onclick={() => openDeleteModal(row.id, row.nama)}
												class="p-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
												title="Hapus Guru"
											>
												<IconTrash size={18} />
											</button>
										</div>
									</td>
								</tr>
							{:else}
								<tr>
									<td colspan="8" class="px-4 py-10 text-center text-gray-500">
										Belum ada data guru yang sesuai filter.
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				{:else}
					<table class="w-full text-sm text-left">
						<thead class="bg-gray-50 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 uppercase text-xs">
							<tr>
								<th class="px-4 py-3 rounded-l-lg w-12">No</th>
								<th class="px-4 py-3">Program Keahlian</th>
								<th class="px-4 py-3 text-center">Tingkat</th>
								<th class="px-4 py-3 text-center">Jumlah Rombel</th>
								<th class="px-4 py-3 text-center">Jumlah Murid</th>
								<th class="px-4 py-3 text-center">Tahun Ajaran</th>
								<th class="px-4 py-3 rounded-r-lg text-right">Aksi</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-gray-100 dark:divide-gray-800">
							{#each data.rombelSummaries as row, idx (row.id)}
								<tr class="hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition-colors">
									<td class="px-4 py-3 text-gray-500">{startIndex + idx + 1}</td>
									<td class="px-4 py-3">
										<Badge variant="info">{row.programKode} - {row.programNama}</Badge>
									</td>
									<td class="px-4 py-3 text-center text-gray-600 dark:text-gray-300">Kelas {row.tingkat}</td>
									<td class="px-4 py-3 text-center font-semibold text-blue-600 dark:text-blue-400">
										{row.jumlahRombel}
									</td>
									<td class="px-4 py-3 text-center font-semibold text-gray-900 dark:text-white">
										{row.jumlahMurid}
									</td>
									<td class="px-4 py-3 text-center text-gray-600 dark:text-gray-300">{row.tahunAjaran || '-'}</td>
									<td class="px-4 py-3 text-right whitespace-nowrap">
										<div class="inline-flex items-center gap-1">
											<button
												type="button"
												onclick={() => openEditRombel(row)}
												class="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer"
												title="Sunting Rombongan Belajar"
											>
												<IconEdit size={18} />
											</button>
											<button
												type="button"
												onclick={() => openDeleteModal(row.id, `${row.programKode} - Kelas ${row.tingkat}`)}
												class="p-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
												title="Hapus Rombongan Belajar"
											>
												<IconTrash size={18} />
											</button>
										</div>
									</td>
								</tr>
							{:else}
								<tr>
									<td colspan="7" class="px-4 py-10 text-center text-gray-500">
										Belum ada data rombongan belajar yang sesuai filter.
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				{/if}
			</div>

			<!-- Pagination -->
			<div class="pt-3 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600 dark:text-gray-400">
				<div>
					Menampilkan
					<span class="font-semibold text-gray-900 dark:text-white">
						{data.total === 0 ? 0 : startIndex + 1}
					</span>
					-
					<span class="font-semibold text-gray-900 dark:text-white">
						{Math.min(startIndex + data.limit, data.total)}
					</span>
					dari
					<span class="font-semibold text-gray-900 dark:text-white">{data.total}</span>
					data
				</div>

				<div class="flex items-center gap-2">
					<Button
						variant="outline"
						size="sm"
						disabled={data.page <= 1}
						onclick={() => applyFilter(data.page - 1)}
						class="gap-1"
					>
						<IconChevronLeft size={15} />
						<span>Sebelumnya</span>
					</Button>
					<span class="font-medium text-gray-800 dark:text-gray-200 px-1">
						Halaman {data.page} / {data.totalPages}
					</span>
					<Button
						variant="outline"
						size="sm"
						disabled={data.page >= data.totalPages}
						onclick={() => applyFilter(data.page + 1)}
						class="gap-1"
					>
						<span>Berikutnya</span>
						<IconChevronRight size={15} />
					</Button>
				</div>
			</div>
		</CardContent>
	</Card>
</div>

<!-- Modal Tambah / Sunting -->
{#if isModalOpen}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
		role="dialog"
		aria-modal="true"
	>
		<div class="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700 space-y-4 max-h-[90vh] overflow-y-auto">
			<div class="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
				<div class="flex items-center gap-2">
					<IconUsersGroup size={20} class="text-blue-600" />
					<h3 class="text-lg font-bold text-gray-900 dark:text-white">
						{#if data.tab === 'guru'}
							{teacherForm.id ? 'Sunting Data Guru' : 'Tambah Data Guru'}
						{:else}
							{rombelForm.id ? 'Sunting Rombongan Belajar' : 'Tambah Rombongan Belajar'}
						{/if}
					</h3>
				</div>
				<button
					type="button"
					onclick={() => (isModalOpen = false)}
					class="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
				>
					<IconX size={20} />
				</button>
			</div>

			{#if data.tab === 'guru'}
				<form
					method="post"
					action="?/saveTeacher"
					use:enhance={() => {
						isSubmitting = true;
						return async ({ update }) => {
							isSubmitting = false;
							await update();
						};
					}}
					class="space-y-4"
				>
					{#if teacherForm.id}
						<input type="hidden" name="id" value={teacherForm.id} />
					{/if}

					<Input
						id="nama"
						name="nama"
						label="Nama Lengkap"
						bind:value={teacherForm.nama}
						error={errors.nama}
						required
					/>

					<Input
						id="nip"
						name="nip"
						label="NIP/NPPPK"
						bind:value={teacherForm.nip}
						error={errors.nip}
					/>

					<div>
						<input type="hidden" name="studyProgramId" value={teacherForm.studyProgramId} />
						<CardSelect
							id="studyProgramId"
							label="Program Keahlian"
							options={teacherProgramOptions}
							bind:value={teacherForm.studyProgramId}
							placeholder="Pilih Program Keahlian"
							class="w-full"
						/>
						{#if errors.studyProgramId}
							<p class="mt-1.5 text-xs text-red-600 dark:text-red-400 font-medium">
								{errors.studyProgramId}
							</p>
						{/if}
					</div>

					<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<Input
							id="pangkat"
							name="pangkat"
							label="Pangkat"
							bind:value={teacherForm.pangkat}
							error={errors.pangkat}
						/>
						<Input
							id="golongan"
							name="golongan"
							label="Golongan"
							bind:value={teacherForm.golongan}
							error={errors.golongan}
						/>
					</div>

					<Input
						id="jabatan"
						name="jabatan"
						label="Mapel"
						bind:value={teacherForm.jabatan}
						error={errors.jabatan}
					/>

					<div class="flex items-center justify-end gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
						<Button variant="secondary" type="button" onclick={() => (isModalOpen = false)}>
							Batal
						</Button>
						<Button variant="primary" type="submit" loading={isSubmitting}>
							{teacherForm.id ? 'Perbarui Data' : 'Simpan Data'}
						</Button>
					</div>
				</form>
			{:else}
				<form
					method="post"
					action="?/saveRombel"
					use:enhance={() => {
						isSubmitting = true;
						return async ({ update }) => {
							isSubmitting = false;
							await update();
						};
					}}
					class="space-y-4"
				>
					{#if rombelForm.id}
						<input type="hidden" name="id" value={rombelForm.id} />
					{/if}

					<div>
						<input type="hidden" name="studyProgramId" value={rombelForm.studyProgramId} />
						<CardSelect
							id="studyProgramId"
							label="Program Keahlian"
							options={rombelProgramOptions}
							bind:value={rombelForm.studyProgramId}
							placeholder="Pilih Program Keahlian"
							class="w-full"
						/>
						{#if errors.studyProgramId}
							<p class="mt-1.5 text-xs text-red-600 dark:text-red-400 font-medium">
								{errors.studyProgramId}
							</p>
						{/if}
					</div>

					<div>
						<input type="hidden" name="tingkat" value={rombelForm.tingkat} />
						<CardSelect
							id="tingkat"
							label="Tingkat Kelas"
							options={tingkatOptions}
							bind:value={rombelForm.tingkat}
							placeholder="Pilih Tingkat Kelas"
							class="w-full"
						/>
						{#if errors.tingkat}
							<p class="mt-1.5 text-xs text-red-600 dark:text-red-400 font-medium">
								{errors.tingkat}
							</p>
						{/if}
					</div>

					<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<Input
							id="jumlahRombel"
							name="jumlahRombel"
							type="number"
							label="Jumlah Rombel"
							bind:value={rombelForm.jumlahRombel}
							error={errors.jumlahRombel}
							required
						/>
						<Input
							id="jumlahMurid"
							name="jumlahMurid"
							type="number"
							label="Jumlah Murid"
							bind:value={rombelForm.jumlahMurid}
							error={errors.jumlahMurid}
							required
						/>
					</div>

					<Input
						id="tahunAjaran"
						name="tahunAjaran"
						label="Tahun Ajaran"
						placeholder="Contoh: 2025/2026"
						bind:value={rombelForm.tahunAjaran}
						error={errors.tahunAjaran}
					/>

					<div class="flex items-center justify-end gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
						<Button variant="secondary" type="button" onclick={() => (isModalOpen = false)}>
							Batal
						</Button>
						<Button variant="primary" type="submit" loading={isSubmitting}>
							{rombelForm.id ? 'Perbarui Data' : 'Simpan Data'}
						</Button>
					</div>
				</form>
			{/if}
		</div>
	</div>
{/if}

<!-- Delete Confirmation Modal -->
<form
	method="post"
	action={data.tab === 'guru' ? '?/deleteTeacher' : '?/deleteRombel'}
	id="deleteRombelForm"
	use:enhance
>
	<input type="hidden" name="id" value={deleteId} />
</form>

<ConfirmModal
	isOpen={isDeleteModalOpen}
	title={`Hapus Data ${data.tab === 'guru' ? 'Guru' : 'Rombongan Belajar'}?`}
	description={`Apakah Anda yakin ingin menghapus "${deleteName}"? Data yang dihapus tidak dapat dipulihkan kembali.`}
	confirmText="Ya, Hapus"
	onConfirm={() => {
		isDeleteModalOpen = false;
		const formEl = document.getElementById('deleteRombelForm') as HTMLFormElement;
		formEl?.requestSubmit();
	}}
	onClose={() => (isDeleteModalOpen = false)}
/>