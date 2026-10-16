<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageServerData, ActionData } from './$types.js';
	import {
		Button,
		Input,
		Textarea,
		Select,
		Card,
		CardHeader,
		CardTitle,
		CardDescription,
		CardContent,
		ImageUpload,
		Tiptap
	} from '#lib/components/index.js';
	import {
		IconNews,
		IconArrowLeft,
		IconDeviceFloppy,
		IconAlertCircle
	} from '@tabler/icons-svelte';

	let { data, form }: { data: PageServerData; form: ActionData } = $props();

	let judul = $state('');
	let manualSlug = $state(false);
	let slug = $state('');
	let ringkasan = $state('');
	let konten = $state('<p>Tuliskan isi berita atau pengumuman secara rinci di sini...</p>');
	let thumbnail = $state('');
	let categoryId = $state<string>('');
	let status = $state('draft');
	let isFeatured = $state(false);

	let isSubmitting = $state(false);

	// Auto generate slug until manually edited
	$effect(() => {
		if (!manualSlug) {
			slug = judul
				.toLowerCase()
				.replace(/[^a-z0-9]+/g, '-')
				.replace(/(^-|-$)/g, '');
		}
	});

	let errors = $derived(((form && 'errors' in form ? form.errors : {}) ?? {}) as Record<string, string | undefined>);
</script>

<div class="space-y-6">
	<!-- Page Header -->
	<div class="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200/80 dark:border-gray-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
		<div class="flex items-center gap-3">
			<a
				href="/admin/berita"
				class="p-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
				aria-label="Kembali ke Daftar Berita"
			>
				<IconArrowLeft size={20} />
			</a>
			<div>
				<h1 class="text-2xl font-bold text-gray-900 dark:text-white">Tulis Berita Baru</h1>
				<p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
					Publikasikan berita, agenda kegiatan, atau pengumuman resmi sekolah
				</p>
			</div>
		</div>
	</div>

	{#if form?.message}
		<div class="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-3">
			<IconAlertCircle size={20} class="text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
			<p class="text-sm font-medium text-red-800 dark:text-red-300">
				{form.message}
			</p>
		</div>
	{/if}

	<form
		method="post"
		use:enhance={() => {
			isSubmitting = true;
			return async ({ update }) => {
				isSubmitting = false;
				await update();
			};
		}}
		class="space-y-6"
	>
		<!-- Hidden values -->
		<input type="hidden" name="konten" value={konten} />
		<input type="hidden" name="thumbnail" value={thumbnail} />

		<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
			<!-- Main Content Column (2 Cols) -->
			<div class="lg:col-span-2 space-y-6">
				<Card>
					<CardHeader>
						<CardTitle>Konten & Narasi Berita</CardTitle>
						<CardDescription>Judul utama, ringkasan pengantar, dan konten lengkap.</CardDescription>
					</CardHeader>
					<CardContent class="space-y-4">
						<Input
							id="judul"
							name="judul"
							label="Judul Berita"
							bind:value={judul}
							error={errors.judul}
							placeholder="Masukkan judul berita yang menarik dan informatif"
							required
						/>

						<Input
							id="slug"
							name="slug"
							label="Slug URL"
							bind:value={slug}
							oninput={() => (manualSlug = true)}
							error={errors.slug}
							placeholder="judul-berita-anda"
							helperText="Digunakan pada tautan website. Otomatis digenerate dari judul."
							required
						/>

						<Textarea
							id="ringkasan"
							name="ringkasan"
							label="Ringkasan / Sinopsis Singkat (1-2 Paragraf)"
							bind:value={ringkasan}
							error={errors.ringkasan}
							rows={3}
							placeholder="Ringkasan singkat untuk tampilan kartu pada landing page..."
						/>

						<div>
							<label for="tiptap-content" class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-200">
								Konten Lengkap Berita (Tiptap Rich-Text Editor)
							</label>
							{#if errors.konten}
								<p class="text-xs text-red-600 dark:text-red-400 mb-1 flex items-center gap-1">
									<IconAlertCircle size={14} />
									<span>{errors.konten}</span>
								</p>
							{/if}
							<Tiptap
								content={konten}
								onchange={(html) => (konten = html)}
							/>
						</div>
					</CardContent>
				</Card>
			</div>

			<!-- Sidebar Settings Column (1 Col) -->
			<div class="space-y-6">
				<Card>
					<CardHeader>
						<CardTitle>Publikasi & Pengaturan</CardTitle>
						<CardDescription>Status, kategori, dan visibilitas berita.</CardDescription>
					</CardHeader>
					<CardContent class="space-y-4">
						<Select
							id="status"
							name="status"
							label="Status Publikasi"
							bind:value={status}
						>
							<option value="draft">Draft (Belum Ditampilkan)</option>
							<option value="published">Published (Tayang Publik)</option>
							<option value="archived">Archived (Diarsipkan)</option>
						</Select>

						<Select
							id="categoryId"
							name="categoryId"
							label="Rubrik / Kategori"
							bind:value={categoryId}
						>
							<option value="">-- Tanpa Kategori --</option>
							{#each data.categories as cat (cat.id)}
								<option value={cat.id}>{cat.nama}</option>
							{/each}
						</Select>

						<div class="pt-2">
							<label class="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/40 cursor-pointer">
								<input
									type="checkbox"
									name="isFeatured"
									bind:checked={isFeatured}
									class="w-4 h-4 text-blue-600 rounded-sm border-gray-300 focus:ring-blue-500"
								/>
								<span class="text-sm font-semibold text-gray-700 dark:text-gray-200">
									Jadikan Berita Utama (Featured)
								</span>
							</label>
							<p class="text-xs text-gray-500 mt-1 px-1">
								Artikel utama akan disematkan di carousel/banner depan website.
							</p>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Gambar Sampul (Thumbnail)</CardTitle>
						<CardDescription>Visual pratinjau berita di website sekolah.</CardDescription>
					</CardHeader>
					<CardContent>
						<ImageUpload
							folder="news"
							bind:value={thumbnail}
							helperText="Format JPG, PNG, atau WebP (Rasio ideal 16:9, maks 5 MB)."
						/>
					</CardContent>
				</Card>

				<Button
					type="submit"
					variant="primary"
					loading={isSubmitting}
					class="w-full gap-2 py-3"
				>
					<IconDeviceFloppy size={20} stroke={2} />
					<span>Simpan & Terbitkan Berita</span>
				</Button>
			</div>
		</div>
	</form>
</div>
