<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageServerData, ActionData } from './$types.js';
	import {
		Button,
		Input,
		Select,
		CardSelect,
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
		IconNews,
		IconPlus,
		IconCategory,
		IconSearch,
		IconEdit,
		IconTrash,
		IconStar,
		IconStarFilled,
		IconEye,
		IconCalendar
	} from '@tabler/icons-svelte';

	let { data, form }: { data: PageServerData; form: ActionData } = $props();

	let searchQuery = $state('');
	let selectedCategory = $state('');
	let selectedStatus = $state('');

	let isDeleteModalOpen = $state(false);
	let selectedDeleteId = $state<number | null>(null);
	let selectedDeleteTitle = $state('');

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

	const filteredArticles = $derived(
		data.articles.filter((art) => {
			const matchSearch =
				!searchQuery ||
				art.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
				art.slug.toLowerCase().includes(searchQuery.toLowerCase());
			const matchCategory =
				!selectedCategory || (art.categoryId && String(art.categoryId) === selectedCategory);
			const matchStatus = !selectedStatus || art.status === selectedStatus;

			return matchSearch && matchCategory && matchStatus;
		})
	);

	const categoryOptions = $derived([
		{ value: '', label: 'Semua Kategori' },
		...data.categories.map((cat) => ({
			value: String(cat.id),
			label: cat.nama
		}))
	]);

	const statusOptions = [
		{ value: '', label: 'Semua Status' },
		{ value: 'published', label: 'Published (Tayang)' },
		{ value: 'draft', label: 'Draft (Konsep)' },
		{ value: 'archived', label: 'Archived (Arsip)' }
	];

	function openDeleteModal(id: number, title: string) {
		selectedDeleteId = id;
		selectedDeleteTitle = title;
		isDeleteModalOpen = true;
	}
</script>

<div class="space-y-6">
	<!-- Page Header -->
	<div class="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200/80 dark:border-gray-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
		<div class="flex items-center gap-3">
			<div class="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
				<IconNews size={28} stroke={2} />
			</div>
			<div>
				<h1 class="text-2xl font-bold text-gray-900 dark:text-white">Kelola Berita & Pengumuman</h1>
				<p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
					Publikasi warta kegiatan, prestasi taruna, dan informasi resmi sekolah
				</p>
			</div>
		</div>

		<div class="flex items-center gap-2">
			<a
				href="/admin/berita/kategori"
				class="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm font-semibold transition-colors"
			>
				<IconCategory size={18} />
				<span>Kelola Kategori</span>
			</a>

			<a
				href="/admin/berita/tambah"
				class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-blue-500/20"
			>
				<IconPlus size={18} stroke={2} />
				<span>Tulis Berita Baru</span>
			</a>
		</div>
	</div>

	<!-- Filter Bar (Langsung tanpa Card wrapper) -->
	<div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
		<!-- Search Input (sm:col-span-6) -->
		<div class="relative sm:col-span-6">
			<Input
				id="searchQuery"
				bind:value={searchQuery}
				placeholder="Cari judul atau slug berita..."
				class="pl-9 bg-white dark:bg-gray-900 border-gray-200/80 dark:border-gray-800 shadow-xs"
			/>
			<IconSearch size={18} class="absolute left-3 top-3 text-gray-400 pointer-events-none" />
		</div>

		<!-- Filter Kategori dengan CardSelect Popover (sm:col-span-3) -->
		<div class="sm:col-span-3">
			<CardSelect
				options={categoryOptions}
				bind:value={selectedCategory}
				placeholder="Semua Kategori"
				class="w-full"
			/>
		</div>

		<!-- Filter Status dengan CardSelect Popover (sm:col-span-3) -->
		<div class="sm:col-span-3">
			<CardSelect
				options={statusOptions}
				bind:value={selectedStatus}
				placeholder="Semua Status"
				class="w-full"
			/>
		</div>
	</div>

	<!-- Articles Table Card -->
	<Card>
		<CardHeader>
			<CardTitle>Daftar Artikel ({filteredArticles.length} dari {data.articles.length})</CardTitle>
			<CardDescription>Semua berita yang tersimpan dalam basis data sistem informasi.</CardDescription>
		</CardHeader>
		<CardContent>
			{#if filteredArticles.length === 0}
				<div class="text-center py-16 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
					<IconNews size={48} stroke={1.5} class="mx-auto text-gray-400 mb-2" />
					<p class="text-base font-semibold text-gray-800 dark:text-gray-200">Tidak ada berita yang sesuai</p>
					<p class="text-xs text-gray-500 mt-1">Coba sesuaikan kata kunci pencarian atau filter yang dipilih.</p>
				</div>
			{:else}
				<div class="overflow-x-auto">
					<table class="w-full text-left text-sm">
						<thead class="bg-gray-50 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 uppercase text-xs">
							<tr>
								<th class="px-4 py-3 rounded-l-lg">Berita</th>
								<th class="px-4 py-3">Kategori</th>
								<th class="px-4 py-3">Status</th>
								<th class="px-4 py-3 text-center">Featured</th>
								<th class="px-4 py-3 text-center">Dilihat</th>
								<th class="px-4 py-3">Tanggal</th>
								<th class="px-4 py-3 rounded-r-lg text-right">Aksi</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-gray-100 dark:divide-gray-800">
							{#each filteredArticles as art (art.id)}
								<tr class="hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition-colors">
									<td class="px-4 py-3">
										<div class="flex items-center gap-3">
											<div class="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden shrink-0 flex items-center justify-center border border-gray-200 dark:border-gray-700">
												{#if art.thumbnail}
													<img
														src={getOptimizedImageUrl(art.thumbnail)}
														srcset={getResponsiveSrcSet(art.thumbnail, 'news')}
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
												{:else}
													<IconNews size={20} class="text-gray-400" />
												{/if}
											</div>
											<div class="min-w-0 max-w-md">
												<a
													href="/admin/berita/{art.id}/edit"
													class="font-semibold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-1"
												>
													{art.judul}
												</a>
												<span class="font-mono text-xs text-gray-400 block truncate">
													/{art.slug}
												</span>
											</div>
										</div>
									</td>

									<td class="px-4 py-3">
										{#if art.categoryName}
											<Badge variant="purple">{art.categoryName}</Badge>
										{:else}
											<span class="text-xs text-gray-400">-</span>
										{/if}
									</td>

									<td class="px-4 py-3">
										{#if art.status === 'published'}
											<Badge variant="success">Published</Badge>
										{:else if art.status === 'draft'}
											<Badge variant="warning">Draft</Badge>
										{:else}
											<Badge variant="default">Archived</Badge>
										{/if}
									</td>

									<td class="px-4 py-3 text-center">
										<form method="post" action="?/toggleFeatured" use:enhance class="inline">
											<input type="hidden" name="id" value={art.id} />
											<button
												type="submit"
												class="p-1 rounded-md text-amber-500 hover:scale-110 transition-transform cursor-pointer"
												title={art.isFeatured ? 'Hapus dari Featured' : 'Jadikan Featured'}
											>
												{#if art.isFeatured}
													<IconStarFilled size={18} />
												{:else}
													<IconStar size={18} class="text-gray-300 dark:text-gray-600 hover:text-amber-500" />
												{/if}
											</button>
										</form>
									</td>

									<td class="px-4 py-3 text-center font-mono text-xs text-gray-500 dark:text-gray-400">
										<span class="inline-flex items-center gap-1">
											<IconEye size={14} />
											{art.viewsCount}
										</span>
									</td>

									<td class="px-4 py-3 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
										<span class="inline-flex items-center gap-1">
											<IconCalendar size={14} />
											{new Date(art.createdAt).toLocaleDateString('id-ID')}
										</span>
									</td>

									<td class="px-4 py-3 text-right whitespace-nowrap">
										<div class="inline-flex items-center gap-1">
											<a
												href="/admin/berita/{art.id}/edit"
												class="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
												title="Sunting Berita"
											>
												<IconEdit size={18} />
											</a>
											<button
												type="button"
												onclick={() => openDeleteModal(art.id, art.judul)}
												class="p-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
												title="Hapus Berita"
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
<form method="post" action="?/delete" id="deleteArticleForm">
	<input type="hidden" name="id" value={selectedDeleteId} />
</form>

<ConfirmModal
	isOpen={isDeleteModalOpen}
	title="Hapus Artikel Berita?"
	description={`Apakah Anda yakin ingin menghapus artikel "${selectedDeleteTitle}"? Tindakan ini tidak dapat dibatalkan.`}
	confirmText="Ya, Hapus Artikel"
	onConfirm={() => {
		isDeleteModalOpen = false;
		const formEl = document.getElementById('deleteArticleForm') as HTMLFormElement;
		formEl?.requestSubmit();
	}}
	onClose={() => (isDeleteModalOpen = false)}
/>
