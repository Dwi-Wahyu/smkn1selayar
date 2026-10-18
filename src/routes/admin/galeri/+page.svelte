<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageServerData, ActionData } from './$types.js';
	import {
		Button,
		Input,
		Textarea,
		Select,
		Badge,
		Card,
		CardHeader,
		CardTitle,
		CardDescription,
		CardContent,
		ImageUpload,
		ConfirmModal
	} from '#lib/components/index.js';
	import { toast } from '#lib/utils/toast.svelte.js';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';
	import {
		IconPhoto,
		IconPlus,
		IconEdit,
		IconTrash,
		IconStar,
		IconStarFilled,
		IconCalendar,
		IconX
	} from '@tabler/icons-svelte';

	let { data, form }: { data: PageServerData; form: ActionData } = $props();

	let selectedCategory = $state('Semua');
	let isModalOpen = $state(false);
	let isDeleteModalOpen = $state(false);
	let isSubmitting = $state(false);

	let modalMode = $state<'tambah' | 'edit'>('tambah');
	let editId = $state<number | null>(null);

	let judul = $state('');
	let deskripsi = $state('');
	let gambarUrl = $state('');
	let kategori = $state('Kegiatan');
	let tanggalKegiatan = $state('');
	let urutan = $state(1);
	let isFeatured = $state(false);

	let deleteId = $state<number | null>(null);
	let deleteTitle = $state('');

	const categories = [
		'Semua',
		'Akademik',
		'Praktik/PKL',
		'Ekstrakurikuler',
		'Prestasi',
		'Fasilitas',
		'Kegiatan'
	];

	let lastForm: unknown = null;
	$effect(() => {
		if (form && form !== lastForm) {
			lastForm = form;
			if (form.success) {
				toast.success(form.message || 'Operasi berhasil dilakukan.');
				isModalOpen = false;
				resetForm();
			} else if (form.message) {
				toast.error(form.message);
			}
		}
	});

	function resetForm() {
		editId = null;
		judul = '';
		deskripsi = '';
		gambarUrl = '';
		kategori = 'Kegiatan';
		tanggalKegiatan = '';
		urutan = data.items.length + 1;
		isFeatured = false;
	}

	function openAddModal() {
		modalMode = 'tambah';
		resetForm();
		isModalOpen = true;
	}

	function openEditModal(item: (typeof data.items)[0]) {
		modalMode = 'edit';
		editId = item.id;
		judul = item.judul;
		deskripsi = item.deskripsi ?? '';
		gambarUrl = item.gambarUrl;
		kategori = item.kategori;
		tanggalKegiatan = item.tanggalKegiatan
			? new Date(item.tanggalKegiatan).toISOString().split('T')[0]
			: '';
		urutan = item.urutan;
		isFeatured = Boolean(item.isFeatured);
		isModalOpen = true;
	}

	function openDeleteModal(id: number, title: string) {
		deleteId = id;
		deleteTitle = title;
		isDeleteModalOpen = true;
	}

	const filteredItems = $derived(
		selectedCategory === 'Semua'
			? data.items
			: data.items.filter((item) => item.kategori === selectedCategory)
	);

	let errors = $derived(((form && 'errors' in form ? form.errors : {}) ?? {}) as Record<string, string | undefined>);
</script>

<div class="space-y-6">
	<!-- Page Header -->
	<div class="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200/80 dark:border-gray-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
		<div class="flex items-center gap-3">
			<div class="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
				<IconPhoto size={28} stroke={2} />
			</div>
			<div>
				<h1 class="text-2xl font-bold text-gray-900 dark:text-white">Kelola Galeri Kegiatan</h1>
				<p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
					Album dokumentasi foto kegiatan siswa, upacara, praktik kejuruan, dan fasilitas sekolah
				</p>
			</div>
		</div>

		<Button
			variant="primary"
			class="gap-2"
			onclick={openAddModal}
		>
			<IconPlus size={18} stroke={2} />
			<span>Tambah Foto Galeri</span>
		</Button>
	</div>

	<!-- Category Filter Tabs -->
	<div class="flex items-center gap-1.5 overflow-x-auto pb-1">
		{#each categories as cat}
			<button
				type="button"
				onclick={() => (selectedCategory = cat)}
				class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer {selectedCategory === cat
					? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
					: 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'}"
			>
				{cat}
			</button>
		{/each}
	</div>

	<!-- Visual Photo Grid -->
	{#if filteredItems.length === 0}
		<Card>
			<CardContent class="text-center py-16">
				<IconPhoto size={48} class="mx-auto text-gray-400 mb-2" />
				<p class="text-base font-semibold text-gray-800 dark:text-gray-200">Tidak ada dokumentasi foto</p>
				<p class="text-xs text-gray-500 mt-1">Belum ada foto pada kategori "{selectedCategory}".</p>
			</CardContent>
		</Card>
	{:else}
		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
			{#each filteredItems as item (item.id)}
				<div class="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
					<div>
						<!-- Photo Thumbnail -->
						<div class="relative aspect-video w-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
							<img
								src={getOptimizedImageUrl(item.gambarUrl)}
								srcset={getResponsiveSrcSet(item.gambarUrl, 'gallery')}
								sizes="(max-width: 640px) 92vw, 280px"
								width="400"
								height="225"
								loading="lazy"
								decoding="async"
								alt={item.judul}
								class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
								onerror={(e) => {
									const target = e.currentTarget as HTMLImageElement;
									target.removeAttribute('srcset');
									target.style.display = 'none';
								}}
							/>

							<!-- Category Badge -->
							<div class="absolute top-2.5 left-2.5">
								<Badge variant="purple" class="shadow-xs">{item.kategori}</Badge>
							</div>

							<!-- Featured Star -->
							<div class="absolute top-2.5 right-2.5">
								<form method="post" action="?/toggleFeatured" use:enhance class="inline">
									<input type="hidden" name="id" value={item.id} />
									<button
										type="submit"
										class="p-1.5 rounded-lg bg-black/40 backdrop-blur-xs text-white hover:scale-110 transition-transform cursor-pointer"
										title={item.isFeatured ? 'Featured di Banner' : 'Bukan Featured'}
									>
										{#if item.isFeatured}
											<IconStarFilled size={16} class="text-amber-400" />
										{:else}
											<IconStar size={16} class="text-white/80" />
										{/if}
									</button>
								</form>
							</div>
						</div>

						<!-- Photo Info -->
						<div class="p-4 space-y-2">
							<h3 class="font-bold text-gray-900 dark:text-white text-sm line-clamp-2">
								{item.judul}
							</h3>
							{#if item.deskripsi}
								<p class="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
									{item.deskripsi}
								</p>
							{/if}
						</div>
					</div>

					<!-- Card Footer Actions -->
					<div class="p-4 pt-2 border-t border-gray-100 dark:border-gray-700/60 flex items-center justify-between text-xs text-gray-500">
						<span class="inline-flex items-center gap-1 font-mono text-[11px]">
							<IconCalendar size={13} />
							{item.tanggalKegiatan ? new Date(item.tanggalKegiatan).toLocaleDateString('id-ID') : '-'}
						</span>

						<div class="flex items-center gap-1">
							<button
								type="button"
								onclick={() => openEditModal(item)}
								class="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
								title="Sunting Foto"
							>
								<IconEdit size={16} />
							</button>

							<button
								type="button"
								onclick={() => openDeleteModal(item.id, item.judul)}
								class="p-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
								title="Hapus Foto"
							>
								<IconTrash size={16} />
							</button>
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>

<!-- Add/Edit Gallery Modal -->
{#if isModalOpen}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
		role="dialog"
		aria-modal="true"
	>
		<div class="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700 space-y-4 max-h-[90vh] overflow-y-auto">
			<div class="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
				<div class="flex items-center gap-2">
					<IconPhoto size={20} class="text-blue-600" />
					<h3 class="text-lg font-bold text-gray-900 dark:text-white">
						{modalMode === 'tambah' ? 'Tambah Dokumentasi Foto Baru' : 'Sunting Foto Galeri'}
					</h3>
				</div>
				<button
					type="button"
					onclick={() => (isModalOpen = false)}
					class="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
				>
					<IconX size={20} />
				</button>
			</div>

			<form
				method="post"
				action="?/save"
				use:enhance={() => {
					isSubmitting = true;
					return async ({ update }) => {
						isSubmitting = false;
						await update();
					};
				}}
				class="space-y-4"
			>
				{#if editId}
					<input type="hidden" name="id" value={editId} />
				{/if}
				<input type="hidden" name="gambarUrl" value={gambarUrl} />

				<Input
					id="judul"
					name="judul"
					label="Judul Dokumentasi Foto"
					bind:value={judul}
					error={errors.judul}
					placeholder="Contoh: Praktik Perakitan Jaringan Komputer di Laboratorium"
					required
				/>

				<ImageUpload
					label="Unggah Foto Dokumentasi"
					folder="gallery"
					bind:value={gambarUrl}
					error={errors.gambarUrl}
					helperText="Foto pemandangan/landscape (JPG/PNG/WebP, maks 5 MB)."
				/>

				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<Select
						id="kategori"
						name="kategori"
						label="Kategori Kegiatan"
						bind:value={kategori}
					>
						<option value="Kegiatan">Kegiatan Umum</option>
						<option value="Praktik/PKL">Praktik / PKL</option>
						<option value="Akademik">Akademik & Ujian</option>
						<option value="Prestasi">Prestasi & Penghargaan</option>
						<option value="Ekstrakurikuler">Ekstrakurikuler</option>
						<option value="Fasilitas">Fasilitas & Sarpras</option>
					</Select>

					<Input
						id="tanggalKegiatan"
						name="tanggalKegiatan"
						type="date"
						label="Tanggal Pelaksanaan"
						bind:value={tanggalKegiatan}
					/>
				</div>

				<Textarea
					id="deskripsi"
					name="deskripsi"
					label="Deskripsi Singkat Dokumentasi"
					bind:value={deskripsi}
					error={errors.deskripsi}
					rows={2}
					placeholder="Keterangan momen atau konteks foto..."
				/>

				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
					<Input
						id="urutan"
						name="urutan"
						type="number"
						label="Urutan Posisi"
						bind:value={urutan}
						min="1"
					/>

					<div class="pt-5">
						<label class="flex items-center gap-3 p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/40 cursor-pointer">
							<input
								type="checkbox"
								name="isFeatured"
								bind:checked={isFeatured}
								class="w-4 h-4 text-blue-600 rounded-sm border-gray-300 focus:ring-blue-500"
							/>
							<span class="text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-200">
								Tampilkan di Banner Utama
							</span>
						</label>
					</div>
				</div>

				<div class="flex items-center justify-end gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
					<Button
						variant="secondary"
						type="button"
						onclick={() => (isModalOpen = false)}
					>
						Batal
					</Button>
					<Button
						variant="primary"
						type="submit"
						loading={isSubmitting}
					>
						{modalMode === 'tambah' ? 'Simpan Foto' : 'Perbarui Foto'}
					</Button>
				</div>
			</form>
		</div>
	</div>
{/if}

<!-- Delete Confirmation Modal -->
<form method="post" action="?/delete" id="deleteGalleryForm">
	<input type="hidden" name="id" value={deleteId} />
</form>

<ConfirmModal
	isOpen={isDeleteModalOpen}
	title="Hapus Foto Dokumentasi?"
	description={`Apakah Anda yakin ingin menghapus foto "${deleteTitle}"? Foto yang dihapus tidak dapat dipulihkan kembali.`}
	confirmText="Ya, Hapus Foto"
	onConfirm={() => {
		isDeleteModalOpen = false;
		const formEl = document.getElementById('deleteGalleryForm') as HTMLFormElement;
		formEl?.requestSubmit();
	}}
	onClose={() => (isDeleteModalOpen = false)}
/>
