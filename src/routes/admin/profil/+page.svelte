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
		PdfUpload,
		Tiptap
	} from '#lib/components/index.js';
	import { toast } from '#lib/utils/toast.svelte.js';
	import {
		IconSchool,
		IconAward,
		IconTarget,
		IconHistory,
		IconUserCheck,
		IconDeviceFloppy,
		IconCheck,
		IconAlertCircle
	} from '@tabler/icons-svelte';

	let { data, form }: { data: PageServerData; form: ActionData } = $props();

	let activeTab = $state<'identitas' | 'visi-misi' | 'sejarah' | 'kepsek'>('identitas');
	let isSubmitting = $state(false);

	// Form states
	let p = $derived(data.profile);
	let namaSekolah = $state('');
	let npsn = $state('');
	let statusSekolah = $state('Negeri');
	let akreditasi = $state('');
	let nomorSkAkreditasi = $state('');
	let tahunBerdiri = $state('');

	let visi = $state('');
	let misi = $state('');
	let tujuan = $state('');

	let sejarah = $state('');

	let namaKepalaSekolah = $state('');
	let nipKepalaSekolah = $state('');
	let fotoKepalaSekolah = $state('');
	let sambutanKepalaSekolah = $state('');

	$effect(() => {
		if (p) {
			namaSekolah = p.namaSekolah ?? 'SMK Negeri 1 Selayar';
			npsn = p.npsn ?? '40314488';
			statusSekolah = p.statusSekolah ?? 'Negeri';
			akreditasi = p.akreditasi ?? '';
			nomorSkAkreditasi = p.nomorSkAkreditasi ?? '';
			tahunBerdiri = p.tahunBerdiri ?? '2012';
			visi = p.visi ?? '';
			misi = p.misi ?? '';
			tujuan = p.tujuan ?? '';
			sejarah = p.sejarah ?? '';
			namaKepalaSekolah = p.namaKepalaSekolah ?? '';
			nipKepalaSekolah = p.nipKepalaSekolah ?? '';
			fotoKepalaSekolah = p.fotoKepalaSekolah ?? '';
			sambutanKepalaSekolah = p.sambutanKepalaSekolah ?? '';
		}
	});

	let lastForm: unknown = null;
	$effect(() => {
		if (form && form !== lastForm) {
			lastForm = form;
			if (form.success) {
				toast.success(form.message || 'Profil sekolah berhasil disimpan!');
			} else if (form.message) {
				toast.error(form.message);
			}
		}
	});

	let errors = $derived(((form && 'errors' in form ? form.errors : {}) ?? {}) as Record<string, string | undefined>);
</script>

<div class="space-y-6">
	<!-- Page Header -->
	<div class="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200/80 dark:border-gray-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
		<div class="flex items-center gap-3">
			<div class="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
				<IconSchool size={28} stroke={2} />
			</div>
			<div>
				<h1 class="text-2xl font-bold text-gray-900 dark:text-white">Kelola Profil Sekolah</h1>
				<p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
					Identitas resmi institusi, visi-misi, sejarah sekolah, dan profil pimpinan
				</p>
			</div>
		</div>
	</div>

	<!-- Tab Navigation -->
	<div class="flex items-center gap-2 overflow-x-auto pb-1">
		<button
			type="button"
			onclick={() => (activeTab = 'identitas')}
			class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shrink-0 cursor-pointer {activeTab === 'identitas'
				? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
				: 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}"
		>
			<IconAward size={18} />
			<span>Identitas & Akreditasi</span>
		</button>

		<button
			type="button"
			onclick={() => (activeTab = 'visi-misi')}
			class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shrink-0 cursor-pointer {activeTab === 'visi-misi'
				? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
				: 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}"
		>
			<IconTarget size={18} />
			<span>Visi, Misi & Tujuan</span>
		</button>

		<button
			type="button"
			onclick={() => (activeTab = 'sejarah')}
			class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shrink-0 cursor-pointer {activeTab === 'sejarah'
				? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
				: 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}"
		>
			<IconHistory size={18} />
			<span>Sejarah Sekolah</span>
		</button>

		<button
			type="button"
			onclick={() => (activeTab = 'kepsek')}
			class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shrink-0 cursor-pointer {activeTab === 'kepsek'
				? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
				: 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}"
		>
			<IconUserCheck size={18} />
			<span>Kepala Sekolah</span>
		</button>
	</div>

	<!-- Form Profil Terpadu -->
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
		<!-- Hidden values for rich text / file uploads -->
		<input type="hidden" name="sejarah" value={sejarah} />
		<input type="hidden" name="misi" value={misi} />
		<input type="hidden" name="tujuan" value={tujuan} />
		<input type="hidden" name="akreditasi" value={akreditasi} />
		<input type="hidden" name="fotoKepalaSekolah" value={fotoKepalaSekolah} />
		<input type="hidden" name="sambutanKepalaSekolah" value={sambutanKepalaSekolah} />

		<!-- Tab 1: Identitas & Akreditasi -->
		<div class={activeTab === 'identitas' ? 'block' : 'hidden'}>
			<Card>
				<CardHeader>
					<CardTitle>Identitas & Legalitas Sekolah</CardTitle>
					<CardDescription>Informasi pokok kementerian dan sertifikasi akreditasi sekolah.</CardDescription>
				</CardHeader>
				<CardContent class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<Input
						id="namaSekolah"
						name="namaSekolah"
						label="Nama Resmi Sekolah"
						bind:value={namaSekolah}
						error={errors.namaSekolah}
						placeholder="SMK Negeri 1 Selayar"
						required
					/>

					<Input
						id="npsn"
						name="npsn"
						label="Nomor Pokok Sekolah Nasional (NPSN)"
						bind:value={npsn}
						error={errors.npsn}
						placeholder="40314488"
						required
					/>

					<Select
						id="statusSekolah"
						name="statusSekolah"
						label="Status Sekolah"
						bind:value={statusSekolah}
						error={errors.statusSekolah}
					>
						<option value="Negeri">Negeri</option>
						<option value="Swasta">Swasta</option>
					</Select>

					<Input
						id="nomorSkAkreditasi"
						name="nomorSkAkreditasi"
						label="Nomor SK Akreditasi"
						bind:value={nomorSkAkreditasi}
						error={errors.nomorSkAkreditasi}
						placeholder="Contoh: 1347/BAN-SM/SK/2021"
					/>

					<div class="md:col-span-2">
						<PdfUpload
							label="Berkas Dokumen / Sertifikat Akreditasi (PDF)"
							folder="profiles"
							bind:value={akreditasi}
							error={errors.akreditasi}
							helperText="Unggah salinan dokumen resmi Akreditasi Sekolah (Format PDF, Maksimal 10 MB)."
						/>
					</div>

					<Input
						id="tahunBerdiri"
						name="tahunBerdiri"
						label="Tahun Berdiri"
						bind:value={tahunBerdiri}
						error={errors.tahunBerdiri}
						placeholder="2012"
					/>
				</CardContent>
			</Card>
		</div>

		<!-- Tab 2: Visi, Misi & Tujuan -->
		<div class={activeTab === 'visi-misi' ? 'block' : 'hidden'}>
			<Card>
				<CardHeader>
					<CardTitle>Visi, Misi & Tujuan Pendidikan</CardTitle>
					<CardDescription>Arah strategis dan filosofi pendidikan SMKN 1 Selayar.</CardDescription>
				</CardHeader>
				<CardContent class="space-y-6">
					<Textarea
						id="visi"
						name="visi"
						label="Visi Sekolah"
						bind:value={visi}
						error={errors.visi}
						rows={3}
						placeholder="Tuliskan visi sekolah..."
						required
					/>

					<div>
						<label for="editor-misi" class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-200">
							Misi Sekolah (Daftar Poin Kejuruan & Karakter)
						</label>
						{#if errors.misi}
							<p class="text-xs text-red-600 dark:text-red-400 mb-1 flex items-center gap-1">
								<IconAlertCircle size={14} />
								<span>{errors.misi}</span>
							</p>
						{/if}
						<Tiptap
							content={misi}
							onchange={(html) => (misi = html)}
						/>
					</div>

					<div>
						<label for="editor-tujuan" class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-200">
							Tujuan Institusi
						</label>
						<Tiptap
							content={tujuan}
							onchange={(html) => (tujuan = html)}
						/>
					</div>
				</CardContent>
			</Card>
		</div>

		<!-- Tab 3: Sejarah Sekolah -->
		<div class={activeTab === 'sejarah' ? 'block' : 'hidden'}>
			<Card>
				<CardHeader>
					<CardTitle>Sejarah & Perjalanan Sekolah</CardTitle>
					<CardDescription>Dokumentasi narasi pembentukan dan transformasi SMKN 1 Selayar.</CardDescription>
				</CardHeader>
				<CardContent class="space-y-4">
					{#if errors.sejarah}
						<p class="text-xs text-red-600 dark:text-red-400 mb-1 flex items-center gap-1">
							<IconAlertCircle size={14} />
							<span>{errors.sejarah}</span>
						</p>
					{/if}
					<Tiptap
						content={sejarah}
						onchange={(html) => (sejarah = html)}
					/>
				</CardContent>
			</Card>
		</div>

		<!-- Tab 4: Profil & Sambutan Kepala Sekolah -->
		<div class={activeTab === 'kepsek' ? 'block' : 'hidden'}>
			<Card>
				<CardHeader>
					<CardTitle>Pimpinan & Kepala Sekolah</CardTitle>
					<CardDescription>Data kepala sekolah resmi dan amanat sambutan selamat datang.</CardDescription>
				</CardHeader>
				<CardContent class="space-y-6">
					<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
						<Input
							id="namaKepalaSekolah"
							name="namaKepalaSekolah"
							label="Nama Lengkap & Gelar Kepala Sekolah"
							bind:value={namaKepalaSekolah}
							error={errors.namaKepalaSekolah}
							placeholder="Drs. H. Ahmad Marzuki, M.Pd."
							required
						/>

						<Input
							id="nipKepalaSekolah"
							name="nipKepalaSekolah"
							label="Nomor Induk Pegawai (NIP)"
							bind:value={nipKepalaSekolah}
							error={errors.nipKepalaSekolah}
							placeholder="197105121998021004"
						/>
					</div>

					<ImageUpload
						label="Foto Resmi Kepala Sekolah"
						folder="profiles"
						bind:value={fotoKepalaSekolah}
						helperText="Rekomendasi rasio pas foto 3:4 atau persegi formal. Maksimal 5 MB."
					/>

					<div>
						<label for="editor-sambutan" class="block text-sm font-semibold mb-1 text-gray-700 dark:text-gray-200">
							Teks Sambutan Kepala Sekolah
						</label>
						<Tiptap
							content={sambutanKepalaSekolah}
							onchange={(html) => (sambutanKepalaSekolah = html)}
						/>
					</div>
				</CardContent>
			</Card>
		</div>

		<!-- Action Footer -->
		<div class="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
			<Button
				type="submit"
				variant="primary"
				loading={isSubmitting}
				class="gap-2 px-6"
			>
				<IconDeviceFloppy size={18} stroke={2} />
				<span>Simpan Perubahan Profil</span>
			</Button>
		</div>
	</form>
</div>
