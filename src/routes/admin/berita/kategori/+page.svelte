<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageServerData, ActionData } from './$types.js';
	import {
		Button,
		Input,
		Textarea,
		Card,
		CardHeader,
		CardTitle,
		CardDescription,
		CardContent,
		ConfirmModal
	} from '#lib/components/index.js';
	import { toast } from '#lib/utils/toast.svelte.js';
	import {
		IconCategory,
		IconPlus,
		IconArrowLeft,
		IconTrash,
		IconX,
		IconFolder
	} from '@tabler/icons-svelte';

	let { data, form }: { data: PageServerData; form: ActionData } = $props();

	let isAddModalOpen = $state(false);
	let isDeleteModalOpen = $state(false);
	let selectedDeleteId = $state<number | null>(null);
	let selectedDeleteName = $state('');
	let isSubmitting = $state(false);

	let namaBaru = $state('');
	let slugBaru = $derived(
		namaBaru
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/(^-|-$)/g, '')
	);
	let deskripsiBaru = $state('');

	let lastForm: unknown = null;
	$effect(() => {
		if (form && form !== lastForm) {
			lastForm = form;
			if (form.success) {
				toast.success(form.message || 'Operasi berhasil dilakukan.');
				isAddModalOpen = false;
				namaBaru = '';
				deskripsiBaru = '';
			} else if (form.message) {
				toast.error(form.message);
			}
		}
	});

	function openDeleteModal(id: number, nama: string) {
		selectedDeleteId = id;
		selectedDeleteName = nama;
		isDeleteModalOpen = true;
	}
</script>

<div class="space-y-6">
	<!-- Page Header -->
	<div class="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200/80 dark:border-gray-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
		<div class="flex items-center gap-3">
			<a
				href="/admin/berita"
				class="p-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
				aria-label="Kembali ke Berita"
			>
				<IconArrowLeft size={20} />
			</a>
			<div>
				<h1 class="text-2xl font-bold text-gray-900 dark:text-white">Master Kategori Berita</h1>
				<p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
					Kelola pengelompokan rubrik berita, pengumuman, dan artikel sekolah
				</p>
			</div>
		</div>

		<Button
			variant="primary"
			class="gap-2"
			onclick={() => (isAddModalOpen = true)}
		>
			<IconPlus size={18} stroke={2} />
			<span>Tambah Kategori</span>
		</Button>
	</div>

	<!-- Categories Table Card -->
	<Card>
		<CardHeader>
			<CardTitle>Daftar Kategori ({data.categories.length})</CardTitle>
			<CardDescription>Kategori yang digunakan untuk mengklasifikasikan artikel warta.</CardDescription>
		</CardHeader>
		<CardContent>
			{#if data.categories.length === 0}
				<div class="text-center py-12 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
					<IconFolder size={40} class="mx-auto text-gray-400 mb-2" />
					<p class="text-sm font-semibold text-gray-700 dark:text-gray-300">Belum ada kategori</p>
					<p class="text-xs text-gray-500 mt-1">Klik tombol di atas untuk menambahkan kategori pertama.</p>
				</div>
			{:else}
				<div class="overflow-x-auto">
					<table class="w-full text-left text-sm">
						<thead class="bg-gray-50 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 uppercase text-xs">
							<tr>
								<th class="px-4 py-3 rounded-l-lg">Nama Kategori</th>
								<th class="px-4 py-3">Slug</th>
								<th class="px-4 py-3">Deskripsi</th>
								<th class="px-4 py-3 rounded-r-lg text-right">Aksi</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-gray-100 dark:divide-gray-800">
							{#each data.categories as cat (cat.id)}
								<tr class="hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition-colors">
									<td class="px-4 py-3 font-semibold text-gray-900 dark:text-white">
										{cat.nama}
									</td>
									<td class="px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">
										{cat.slug}
									</td>
									<td class="px-4 py-3 text-gray-600 dark:text-gray-300">
										{cat.deskripsi ?? '-'}
									</td>
									<td class="px-4 py-3 text-right">
										<button
											type="button"
											onclick={() => openDeleteModal(cat.id, cat.nama)}
											class="p-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
											title="Hapus Kategori"
										>
											<IconTrash size={18} />
										</button>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</CardContent>
	</Card>
</div>

<!-- Add Category Modal -->
{#if isAddModalOpen}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
		role="dialog"
		aria-modal="true"
	>
		<div class="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700 space-y-4">
			<div class="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
				<div class="flex items-center gap-2">
					<IconCategory size={20} class="text-blue-600" />
					<h3 class="text-lg font-bold text-gray-900 dark:text-white">Tambah Kategori Baru</h3>
				</div>
				<button
					type="button"
					onclick={() => (isAddModalOpen = false)}
					class="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
				>
					<IconX size={20} />
				</button>
			</div>

			<form
				method="post"
				action="?/create"
				use:enhance={() => {
					isSubmitting = true;
					return async ({ update }) => {
						isSubmitting = false;
						await update();
					};
				}}
				class="space-y-4"
			>
				<Input
					id="nama"
					name="nama"
					label="Nama Kategori"
					bind:value={namaBaru}
					placeholder="Contoh: Info Akademik"
					required
				/>

				<Input
					id="slug"
					name="slug"
					label="Slug URL"
					value={slugBaru}
					placeholder="info-akademik"
					helperText="Slug otomatis digenerate dari nama."
					required
				/>

				<Textarea
					id="deskripsi"
					name="deskripsi"
					label="Deskripsi Ringkas (Opsional)"
					bind:value={deskripsiBaru}
					rows={2}
					placeholder="Keterangan kategori..."
				/>

				<div class="flex items-center justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
					<Button
						variant="secondary"
						type="button"
						onclick={() => (isAddModalOpen = false)}
					>
						Batal
					</Button>
					<Button
						variant="primary"
						type="submit"
						loading={isSubmitting}
					>
						Simpan Kategori
					</Button>
				</div>
			</form>
		</div>
	</div>
{/if}

<!-- Delete Confirmation Modal -->
<form method="post" action="?/delete" id="deleteForm">
	<input type="hidden" name="id" value={selectedDeleteId} />
</form>

<ConfirmModal
	isOpen={isDeleteModalOpen}
	title="Hapus Kategori Berita?"
	description={`Apakah Anda yakin ingin menghapus kategori "${selectedDeleteName}"? Artikel yang menggunakan kategori ini tidak akan terhapus, namun relasi kategorinya akan dikosongkan.`}
	confirmText="Ya, Hapus Kategori"
	onConfirm={() => {
		isDeleteModalOpen = false;
		const formEl = document.getElementById('deleteForm') as HTMLFormElement;
		formEl?.requestSubmit();
	}}
	onClose={() => (isDeleteModalOpen = false)}
/>
