<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types.js';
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
		IconCertificate,
		IconArrowLeft,
		IconDeviceFloppy,
		IconAlertCircle
	} from '@tabler/icons-svelte';

	let { form }: { form: ActionData } = $props();

	let nama = $state('');
	let kode = $state('');
	let manualSlug = $state(false);
	let slug = $state('');
	let deskripsiSingkat = $state('');
	let deskripsiLengkap = $state('<p>Rincian kurikulum, kompetensi keahlian, dan sarana bengkel praktik...</p>');
	let prospekKarir = $state('<p>Peluang kerja dan jalur karir bagi lulusan...</p>');
	let gambarSampul = $state('');
	let icon = $state('IconCertificate');
	let urutan = $state(1);
	let statusAktif = $state(true);

	let isSubmitting = $state(false);

	$effect(() => {
		if (!manualSlug) {
			slug = nama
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
				href="/admin/program-keahlian"
				class="p-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
				aria-label="Kembali ke Daftar Jurusan"
			>
				<IconArrowLeft size={20} />
			</a>
			<div>
				<h1 class="text-2xl font-bold text-gray-900 dark:text-white">Tambah Program Keahlian</h1>
				<p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
					Daftarkan kompetensi kejuruan baru untuk SMKN 1 Selayar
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
		<input type="hidden" name="deskripsiLengkap" value={deskripsiLengkap} />
		<input type="hidden" name="prospekKarir" value={prospekKarir} />
		<input type="hidden" name="gambarSampul" value={gambarSampul} />

		<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
			<!-- Main Column (2 Cols) -->
			<div class="lg:col-span-2 space-y-6">
				<Card>
					<CardHeader>
						<CardTitle>Identitas & Uraian Jurusan</CardTitle>
						<CardDescription>Nama resmi kompetensi keahlian dan kurikulum kejuruan.</CardDescription>
					</CardHeader>
					<CardContent class="space-y-4">
						<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
							<div class="sm:col-span-2">
								<Input
									id="nama"
									name="nama"
									label="Nama Program Keahlian"
									bind:value={nama}
									error={errors.nama}
									placeholder="Contoh: Nautika Kapal Penangkap Ikan"
									required
								/>
							</div>

							<div>
								<Input
									id="kode"
									name="kode"
									label="Kode / Singkatan"
									bind:value={kode}
									error={errors.kode}
									placeholder="NKPI"
									required
								/>
							</div>
						</div>

						<Input
							id="slug"
							name="slug"
							label="Slug URL"
							bind:value={slug}
							oninput={() => (manualSlug = true)}
							error={errors.slug}
							placeholder="nautika-kapal-penangkap-ikan"
							required
						/>

						<Textarea
							id="deskripsiSingkat"
							name="deskripsiSingkat"
							label="Deskripsi Singkat (Ringkasan Kartu Depan)"
							bind:value={deskripsiSingkat}
							error={errors.deskripsiSingkat}
							rows={2}
							placeholder="Ringkasan 1-2 kalimat untuk kartu depan..."
						/>

						<div>
							<label for="editor-kompetensi" class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-200">
								Deskripsi Lengkap & Standar Kompetensi (Tiptap)
							</label>
							{#if errors.deskripsiLengkap}
								<p class="text-xs text-red-600 dark:text-red-400 mb-1 flex items-center gap-1">
									<IconAlertCircle size={14} />
									<span>{errors.deskripsiLengkap}</span>
								</p>
							{/if}
							<Tiptap
								content={deskripsiLengkap}
								onchange={(html) => (deskripsiLengkap = html)}
							/>
						</div>

						<div>
							<label for="editor-karir" class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-200">
								Prospek Karir & Peluang Lapangan Kerja (Tiptap)
							</label>
							<Tiptap
								content={prospekKarir}
								onchange={(html) => (prospekKarir = html)}
							/>
						</div>
					</CardContent>
				</Card>
			</div>

			<!-- Sidebar Column (1 Col) -->
			<div class="space-y-6">
				<Card>
					<CardHeader>
						<CardTitle>Pengaturan Tampilan</CardTitle>
						<CardDescription>Urutan dan visibilitas di website.</CardDescription>
					</CardHeader>
					<CardContent class="space-y-4">
						<Select
							id="icon"
							name="icon"
							label="Ikon Jurusan"
							bind:value={icon}
						>
							<option value="IconShip">Icon Kapal / Maritim (IconShip)</option>
							<option value="IconFish">Icon Ikan / Akuakultur (IconFish)</option>
							<option value="IconDeviceLaptop">Icon Komputer / TIK (IconDeviceLaptop)</option>
							<option value="IconCertificate">Icon Kejuruan Umum (IconCertificate)</option>
						</Select>

						<Input
							id="urutan"
							name="urutan"
							type="number"
							label="Urutan Posisi (Display Order)"
							bind:value={urutan}
							min="1"
						/>

						<div class="pt-2">
							<label class="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/40 cursor-pointer">
								<input
									type="checkbox"
									name="statusAktif"
									bind:checked={statusAktif}
									class="w-4 h-4 text-blue-600 rounded-sm border-gray-300 focus:ring-blue-500"
								/>
								<span class="text-sm font-semibold text-gray-700 dark:text-gray-200">
									Status Jurusan Aktif
								</span>
							</label>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Foto Sampul / Lab Praktik</CardTitle>
						<CardDescription>Gambar fasilitas bengkel/praktik jurusan.</CardDescription>
					</CardHeader>
					<CardContent>
						<ImageUpload
							folder="programs"
							bind:value={gambarSampul}
							helperText="Rasio 16:9 disarankan. Format JPG/PNG/WebP maks 5 MB."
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
					<span>Simpan Program Keahlian</span>
				</Button>
			</div>
		</div>
	</form>
</div>
