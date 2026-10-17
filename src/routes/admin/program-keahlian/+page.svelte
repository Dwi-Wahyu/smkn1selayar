<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageServerData, ActionData } from './$types.js';
	import {
		Button,
		Badge,
		Card,
		CardHeader,
		CardTitle,
		CardDescription,
		CardContent,
		ConfirmModal
	} from '#lib/components/index.js';
	import { toast } from '#lib/utils/toast.svelte.js';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';
	import {
		IconCertificate,
		IconPlus,
		IconEdit,
		IconTrash,
		IconShip,
		IconFish,
		IconDeviceLaptop,
		IconCheck,
		IconX
	} from '@tabler/icons-svelte';

	let { data, form }: { data: PageServerData; form: ActionData } = $props();

	let isDeleteModalOpen = $state(false);
	let selectedDeleteId = $state<number | null>(null);
	let selectedDeleteName = $state('');

	let lastForm: unknown = null;
	$effect(() => {
		if (form && form !== lastForm) {
			lastForm = form;
			if (form.success) {
				toast.success(form.message || 'Operasi berhasil dilakukan.');
			} else if (form.message) {
				toast.error(form.message);
			}
		}
	});

	function openDeleteModal(id: number, name: string) {
		selectedDeleteId = id;
		selectedDeleteName = name;
		isDeleteModalOpen = true;
	}
</script>

<div class="space-y-6">
	<!-- Page Header -->
	<div class="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200/80 dark:border-gray-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
		<div class="flex items-center gap-3">
			<div class="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
				<IconCertificate size={28} stroke={2} />
			</div>
			<div>
				<h1 class="text-2xl font-bold text-gray-900 dark:text-white">Kelola Program Keahlian</h1>
				<p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
					Kompetensi kejuruan SMK Negeri 1 Selayar (Kemaritiman, Perikanan, dan TIK)
				</p>
			</div>
		</div>

		<a
			href="/admin/program-keahlian/tambah"
			class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-blue-500/20"
		>
			<IconPlus size={18} stroke={2} />
			<span>Tambah Jurusan Baru</span>
		</a>
	</div>

	<!-- Programs Table Card -->
	<Card>
		<CardHeader>
			<CardTitle>Daftar Program Keahlian ({data.programs.length})</CardTitle>
			<CardDescription>Jurusan yang dipromosikan kepada calon peserta didik baru dan dunia industri.</CardDescription>
		</CardHeader>
		<CardContent>
			{#if data.programs.length === 0}
				<div class="text-center py-16 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
					<IconCertificate size={48} class="mx-auto text-gray-400 mb-2" />
					<p class="text-base font-semibold text-gray-800 dark:text-gray-200">Belum ada program keahlian</p>
					<p class="text-xs text-gray-500 mt-1">Klik tombol di atas untuk mendaftarkan jurusan pertama.</p>
				</div>
			{:else}
				<div class="overflow-x-auto">
					<table class="w-full text-left text-sm">
						<thead class="bg-gray-50 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 uppercase text-xs">
							<tr>
								<th class="px-4 py-3 rounded-l-lg">Jurusan & Kode</th>
								<th class="px-4 py-3">Slug</th>
								<th class="px-4 py-3 text-center">Urutan</th>
								<th class="px-4 py-3 text-center">Status Aktif</th>
								<th class="px-4 py-3 rounded-r-lg text-right">Aksi</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-gray-100 dark:divide-gray-800">
							{#each data.programs as prog (prog.id)}
								<tr class="hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition-colors">
									<td class="px-4 py-3">
										<div class="flex items-center gap-3">
											<div class="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden shrink-0 flex items-center justify-center border border-gray-200 dark:border-gray-700">
												{#if prog.gambarSampul}
													<img
														src={getOptimizedImageUrl(prog.gambarSampul)}
														srcset={getResponsiveSrcSet(prog.gambarSampul, 'programs')}
														sizes="48px"
														width="48"
														height="48"
														loading="lazy"
														decoding="async"
														alt=""
														class="w-full h-full object-cover"
														onerror={(e) => {
															const target = e.currentTarget as HTMLImageElement;
															target.removeAttribute('srcset');
															target.style.display = 'none';
														}}
													/>
												{:else if prog.icon === 'IconShip'}
													<IconShip size={24} class="text-blue-600" />
												{:else if prog.icon === 'IconFish'}
													<IconFish size={24} class="text-emerald-600" />
												{:else if prog.icon === 'IconDeviceLaptop'}
													<IconDeviceLaptop size={24} class="text-purple-600" />
												{:else}
													<IconCertificate size={24} class="text-gray-500" />
												{/if}
											</div>
											<div>
												<div class="flex items-center gap-2">
													<Badge variant="info">{prog.kode}</Badge>
													<span class="font-bold text-gray-900 dark:text-white">
														{prog.nama}
													</span>
												</div>
												<p class="text-xs text-gray-500 line-clamp-1 mt-0.5">
													{prog.deskripsiSingkat ?? '-'}
												</p>
											</div>
										</div>
									</td>

									<td class="px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">
										/{prog.slug}
									</td>

									<td class="px-4 py-3 text-center font-mono font-semibold text-gray-700 dark:text-gray-300">
										#{prog.urutan}
									</td>

									<td class="px-4 py-3 text-center">
										<form method="post" action="?/toggleActive" use:enhance class="inline">
											<input type="hidden" name="id" value={prog.id} />
											<button
												type="submit"
												class="cursor-pointer"
												title={prog.statusAktif ? 'Klik untuk nonaktifkan' : 'Klik untuk aktifkan'}
											>
												{#if prog.statusAktif}
													<Badge variant="success">Aktif</Badge>
												{:else}
													<Badge variant="default">Nonaktif</Badge>
												{/if}
											</button>
										</form>
									</td>

									<td class="px-4 py-3 text-right whitespace-nowrap">
										<div class="inline-flex items-center gap-1">
											<a
												href="/admin/program-keahlian/{prog.id}/edit"
												class="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
												title="Sunting Jurusan"
											>
												<IconEdit size={18} />
											</a>
											<button
												type="button"
												onclick={() => openDeleteModal(prog.id, `${prog.kode} - ${prog.nama}`)}
												class="p-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
												title="Hapus Jurusan"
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

<!-- Delete Confirmation Modal -->
<form method="post" action="?/delete" id="deleteProgramForm">
	<input type="hidden" name="id" value={selectedDeleteId} />
</form>

<ConfirmModal
	isOpen={isDeleteModalOpen}
	title="Hapus Program Keahlian?"
	description={`Apakah Anda yakin ingin menghapus jurusan "${selectedDeleteName}"? Tindakan ini akan menghapus seluruh data kurikulum jurusan terkait.`}
	confirmText="Ya, Hapus Jurusan"
	onConfirm={() => {
		isDeleteModalOpen = false;
		const formEl = document.getElementById('deleteProgramForm') as HTMLFormElement;
		formEl?.requestSubmit();
	}}
	onClose={() => (isDeleteModalOpen = false)}
/>
