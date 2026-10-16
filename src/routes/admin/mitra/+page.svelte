<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageServerData, ActionData } from './$types.js';
	import {
		Button,
		Input,
		Textarea,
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
		IconBuildingCommunity,
		IconPlus,
		IconEdit,
		IconTrash,
		IconExternalLink,
		IconX
	} from '@tabler/icons-svelte';

	let { data, form }: { data: PageServerData; form: ActionData } = $props();

	let isModalOpen = $state(false);
	let isDeleteModalOpen = $state(false);
	let isSubmitting = $state(false);

	let modalMode = $state<'tambah' | 'edit'>('tambah');
	let editId = $state<number | null>(null);

	let nama = $state('');
	let bidangKerjasama = $state('');
	let deskripsi = $state('');
	let logo = $state('');
	let websiteUrl = $state('');
	let urutan = $state(1);
	let statusAktif = $state(true);

	let deleteId = $state<number | null>(null);
	let deleteName = $state('');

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
		nama = '';
		bidangKerjasama = '';
		deskripsi = '';
		logo = '';
		websiteUrl = '';
		urutan = data.partners.length + 1;
		statusAktif = true;
	}

	function openAddModal() {
		modalMode = 'tambah';
		resetForm();
		isModalOpen = true;
	}

	function openEditModal(partner: (typeof data.partners)[0]) {
		modalMode = 'edit';
		editId = partner.id;
		nama = partner.nama;
		bidangKerjasama = partner.bidangKerjasama;
		deskripsi = partner.deskripsi ?? '';
		logo = partner.logo ?? '';
		websiteUrl = partner.websiteUrl ?? '';
		urutan = partner.urutan;
		statusAktif = Boolean(partner.statusAktif);
		isModalOpen = true;
	}

	function openDeleteModal(id: number, name: string) {
		deleteId = id;
		deleteName = name;
		isDeleteModalOpen = true;
	}

	let errors = $derived(((form && 'errors' in form ? form.errors : {}) ?? {}) as Record<string, string | undefined>);
</script>

<div class="space-y-6">
	<!-- Page Header -->
	<div class="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200/80 dark:border-gray-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
		<div class="flex items-center gap-3">
			<div class="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
				<IconBuildingCommunity size={28} stroke={2} />
			</div>
			<div>
				<h1 class="text-2xl font-bold text-gray-900 dark:text-white">Mitra DU/DI & Kerjasama Industri</h1>
				<p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
					Sinergi kemitraan vokasi dengan perusahaan maritim, instansi, dan dunia kerja
				</p>
			</div>
		</div>

		<Button
			variant="primary"
			class="gap-2"
			onclick={openAddModal}
		>
			<IconPlus size={18} stroke={2} />
			<span>Tambah Mitra Baru</span>
		</Button>
	</div>

	<!-- Partners Table Card -->
	<Card>
		<CardHeader>
			<CardTitle>Daftar Rekanan Industri ({data.partners.length})</CardTitle>
			<CardDescription>Perusahaan dan lembaga yang bekerja sama dalam PKL dan rekrutmen lulusan.</CardDescription>
		</CardHeader>
		<CardContent>
			{#if data.partners.length === 0}
				<div class="text-center py-16 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
					<IconBuildingCommunity size={48} class="mx-auto text-gray-400 mb-2" />
					<p class="text-base font-semibold text-gray-800 dark:text-gray-200">Belum ada data mitra industri</p>
					<p class="text-xs text-gray-500 mt-1">Klik tombol di atas untuk menambahkan mitra kerja sama pertama.</p>
				</div>
			{:else}
				<div class="overflow-x-auto">
					<table class="w-full text-left text-sm">
						<thead class="bg-gray-50 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 uppercase text-xs">
							<tr>
								<th class="px-4 py-3 rounded-l-lg">Mitra Industri</th>
								<th class="px-4 py-3">Bidang Kerjasama</th>
								<th class="px-4 py-3">Website</th>
								<th class="px-4 py-3 text-center">Urutan</th>
								<th class="px-4 py-3 text-center">Status</th>
								<th class="px-4 py-3 rounded-r-lg text-right">Aksi</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-gray-100 dark:divide-gray-800">
							{#each data.partners as partner (partner.id)}
								<tr class="hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition-colors">
									<td class="px-4 py-3">
										<div class="flex items-center gap-3">
											<div class="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden shrink-0 flex items-center justify-center border border-gray-200 dark:border-gray-700 p-1">
												{#if partner.logo}
													<img
														src={getOptimizedImageUrl(partner.logo)}
														srcset={getResponsiveSrcSet(partner.logo, 'partners')}
														sizes="48px"
														width="48"
														height="48"
														loading="lazy"
														decoding="async"
														alt=""
														class="w-full h-full object-contain"
														onerror={(e) => {
															const target = e.currentTarget as HTMLImageElement;
															target.removeAttribute('srcset');
															target.style.display = 'none';
														}}
													/>
												{:else}
													<IconBuildingCommunity size={22} class="text-gray-400" />
												{/if}
											</div>
											<div>
												<span class="font-bold text-gray-900 dark:text-white block">
													{partner.nama}
												</span>
												<p class="text-xs text-gray-500 line-clamp-1 mt-0.5">
													{partner.deskripsi ?? '-'}
												</p>
											</div>
										</div>
									</td>

									<td class="px-4 py-3">
										<Badge variant="info">{partner.bidangKerjasama}</Badge>
									</td>

									<td class="px-4 py-3 text-xs">
										{#if partner.websiteUrl}
											<a
												href={partner.websiteUrl}
												target="_blank"
												rel="noopener noreferrer"
												class="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
											>
												<span class="truncate max-w-[140px]">{partner.websiteUrl}</span>
												<IconExternalLink size={14} />
											</a>
										{:else}
											<span class="text-gray-400">-</span>
										{/if}
									</td>

									<td class="px-4 py-3 text-center font-mono font-semibold text-gray-700 dark:text-gray-300">
										#{partner.urutan}
									</td>

									<td class="px-4 py-3 text-center">
										<form method="post" action="?/toggleActive" use:enhance class="inline">
											<input type="hidden" name="id" value={partner.id} />
											<button
												type="submit"
												class="cursor-pointer"
												title={partner.statusAktif ? 'Klik untuk nonaktifkan' : 'Klik untuk aktifkan'}
											>
												{#if partner.statusAktif}
													<Badge variant="success">Aktif</Badge>
												{:else}
													<Badge variant="default">Nonaktif</Badge>
												{/if}
											</button>
										</form>
									</td>

									<td class="px-4 py-3 text-right whitespace-nowrap">
										<div class="inline-flex items-center gap-1">
											<button
												type="button"
												onclick={() => openEditModal(partner)}
												class="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
												title="Sunting Mitra"
											>
												<IconEdit size={18} />
											</button>
											<button
												type="button"
												onclick={() => openDeleteModal(partner.id, partner.nama)}
												class="p-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
												title="Hapus Mitra"
											>
												<IconTrash size={18} />
											</button>
										</div>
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

<!-- Add/Edit Partner Modal -->
{#if isModalOpen}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
		role="dialog"
		aria-modal="true"
	>
		<div class="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700 space-y-4 max-h-[90vh] overflow-y-auto">
			<div class="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
				<div class="flex items-center gap-2">
					<IconBuildingCommunity size={20} class="text-blue-600" />
					<h3 class="text-lg font-bold text-gray-900 dark:text-white">
						{modalMode === 'tambah' ? 'Tambah Mitra Industri Baru' : 'Sunting Data Mitra'}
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
				<input type="hidden" name="logo" value={logo} />

				<Input
					id="nama"
					name="nama"
					label="Nama Perusahaan / Instansi Mitra"
					bind:value={nama}
					error={errors.nama}
					placeholder="Contoh: PT. Samudera Laut Nusantara"
					required
				/>

				<Input
					id="bidangKerjasama"
					name="bidangKerjasama"
					label="Bidang Kerjasama"
					bind:value={bidangKerjasama}
					error={errors.bidangKerjasama}
					placeholder="Contoh: Pelayaran & Penangkapan Ikan"
					required
				/>

				<Textarea
					id="deskripsi"
					name="deskripsi"
					label="Deskripsi Sinergi / Bentuk Kerjasama"
					bind:value={deskripsi}
					error={errors.deskripsi}
					rows={3}
					placeholder="Bentuk kegiatan PKL, guru tamu, bantuan sarana, atau rekrutmen..."
				/>

				<ImageUpload
					label="Logo Mitra Industri"
					folder="partners"
					bind:value={logo}
					helperText="Logo transparan PNG atau JPG/WebP (maks 5 MB)."
				/>

				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<Input
						id="websiteUrl"
						name="websiteUrl"
						label="Website Resmi (URL)"
						bind:value={websiteUrl}
						error={errors.websiteUrl}
						placeholder="https://..."
					/>

					<Input
						id="urutan"
						name="urutan"
						type="number"
						label="Urutan Posisi"
						bind:value={urutan}
						min="1"
					/>
				</div>

				<div class="pt-2">
					<label class="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/40 cursor-pointer">
						<input
							type="checkbox"
							name="statusAktif"
							bind:checked={statusAktif}
							class="w-4 h-4 text-blue-600 rounded-sm border-gray-300 focus:ring-blue-500"
						/>
						<span class="text-sm font-semibold text-gray-700 dark:text-gray-200">
							Status Kemitraan Aktif
						</span>
					</label>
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
						{modalMode === 'tambah' ? 'Simpan Mitra' : 'Perbarui Mitra'}
					</Button>
				</div>
			</form>
		</div>
	</div>
{/if}

<!-- Delete Confirmation Modal -->
<form method="post" action="?/delete" id="deletePartnerForm">
	<input type="hidden" name="id" value={deleteId} />
</form>

<ConfirmModal
	isOpen={isDeleteModalOpen}
	title="Hapus Data Mitra DU/DI?"
	description={`Apakah Anda yakin ingin menghapus data mitra "${deleteName}"? Data yang dihapus tidak dapat dipulihkan kembali.`}
	confirmText="Ya, Hapus Mitra"
	onConfirm={() => {
		isDeleteModalOpen = false;
		const formEl = document.getElementById('deletePartnerForm') as HTMLFormElement;
		formEl?.requestSubmit();
	}}
	onClose={() => (isDeleteModalOpen = false)}
/>
