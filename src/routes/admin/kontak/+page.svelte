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
		CardContent
	} from '#lib/components/index.js';
	import { toast } from '#lib/utils/toast.svelte.js';
	import {
		IconPhoneCall,
		IconMapPin,
		IconBrandWhatsapp,
		IconMail,
		IconBrandFacebook,
		IconBrandInstagram,
		IconBrandYoutube,
		IconBrandTiktok,
		IconDeviceFloppy,
		IconClock,
		IconExternalLink,
		IconCurrentLocation
	} from '@tabler/icons-svelte';

	let { data, form }: { data: PageServerData; form: ActionData } = $props();

	let isSubmitting = $state(false);

	let c = $derived(data.contact);

	let alamat = $state('');
	let kelurahanDesa = $state('');
	let kecamatan = $state('');
	let kabupatenKota = $state('Kabupaten Kepulauan Selayar');
	let provinsi = $state('Sulawesi Selatan');
	let kodePos = $state('');

	let telepon = $state('');
	let whatsapp = $state('');
	let email = $state('');
	let jamOperasional = $state('');

	let latitude = $state('');
	let longitude = $state('');

	let facebookUrl = $state('');
	let instagramUrl = $state('');
	let youtubeUrl = $state('');
	let tiktokUrl = $state('');

	let mapEmbedUrl = $derived.by(() => {
		if (c?.mapsEmbedUrl) return c.mapsEmbedUrl;
		const lat = c?.latitude?.trim();
		const lng = c?.longitude?.trim();
		if (lat && lng) {
			return `https://maps.google.com/maps?q=${lat},${lng}&hl=id&z=16&output=embed`;
		}
		return 'https://maps.google.com/maps?q=-8.652263,116.518636&hl=id&z=16&output=embed';
	});

	let mapDirectUrl = $derived.by(() => {
		if (c?.googleMapsUrl) return c.googleMapsUrl;
		const lat = c?.latitude?.trim();
		const lng = c?.longitude?.trim();
		if (lat && lng) {
			return `https://www.google.com/maps?q=${lat},${lng}`;
		}
		return 'https://www.google.com/maps?q=-8.652263,116.518636';
	});

	function handleLatInput(e: Event) {
		const target = e.target as HTMLInputElement;
		const val = target?.value || '';
		if (val.includes(',')) {
			const parts = val.split(',').map((p) => p.trim());
			if (parts.length === 2 && !isNaN(Number(parts[0])) && !isNaN(Number(parts[1]))) {
				latitude = parts[0];
				longitude = parts[1];
			}
		}
	}

	function handleLatPaste(e: ClipboardEvent) {
		const text = e.clipboardData?.getData('text');
		if (text && text.includes(',')) {
			const parts = text.split(',').map((p) => p.trim());
			if (parts.length === 2 && !isNaN(Number(parts[0])) && !isNaN(Number(parts[1]))) {
				e.preventDefault();
				latitude = parts[0];
				longitude = parts[1];
			}
		}
	}

	let lastSyncedKey = $state<string | null>(null);

	$effect(() => {
		const currentKey = c
			? `${c.id ?? 0}_${c.updatedAt ? new Date(c.updatedAt).getTime() : 0}`
			: 'empty';

		if (currentKey !== lastSyncedKey) {
			lastSyncedKey = currentKey;

			if (c) {
				alamat = c.alamat ?? '';
				kelurahanDesa = c.kelurahanDesa ?? '';
				kecamatan = c.kecamatan ?? '';
				kabupatenKota = c.kabupatenKota ?? 'Kabupaten Kepulauan Selayar';
				provinsi = c.provinsi ?? 'Sulawesi Selatan';
				kodePos = c.kodePos ?? '';
				telepon = c.telepon ?? '';
				whatsapp = c.whatsapp ?? '';
				email = c.email ?? '';
				jamOperasional = c.jamOperasional ?? '';

				let initialLat = c.latitude ?? '';
				let initialLng = c.longitude ?? '';
				if (!initialLat && !initialLng) {
					const sourceUrl = c.googleMapsUrl || c.mapsEmbedUrl || '';
					const match = sourceUrl.match(/q=([-\d.]+),([-\d.]+)/);
					if (match) {
						initialLat = match[1];
						initialLng = match[2];
					}
				}
				latitude = initialLat;
				longitude = initialLng;

				facebookUrl = c.facebookUrl ?? '';
				instagramUrl = c.instagramUrl ?? '';
				youtubeUrl = c.youtubeUrl ?? '';
				tiktokUrl = c.tiktokUrl ?? '';
			}
		}
	});

	let lastForm: unknown = null;
	$effect(() => {
		if (form && form !== lastForm) {
			lastForm = form;
			if (form.success) {
				toast.success(form.message || 'Kontak sekolah berhasil disimpan!');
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
				<IconPhoneCall size={28} stroke={2} />
			</div>
			<div>
				<h1 class="text-2xl font-bold text-gray-900 dark:text-white">Kelola Kontak & Informasi Sekolah</h1>
				<p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
					Pusat pengaturan saluran komunikasi resmi, alamat operasional, dan media sosial
				</p>
			</div>
		</div>
	</div>

	<!-- Form Kontak Terstruktur -->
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
		<!-- Section 1: Alamat Fisik -->
		<Card>
			<CardHeader>
				<div class="flex items-center gap-2">
					<IconMapPin size={20} class="text-blue-600" />
					<CardTitle>Alamat Fisik Sekolah</CardTitle>
				</div>
				<CardDescription>Lokasi domisili kampus SMK Negeri 1 Selayar.</CardDescription>
			</CardHeader>
			<CardContent class="space-y-4">
				<Textarea
					id="alamat"
					name="alamat"
					label="Alamat Lengkap / Jalan"
					bind:value={alamat}
					error={errors.alamat}
					rows={2}
					placeholder="Jl. Poros Kepulauan Selayar..."
					required
				/>

				<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
					<Input
						id="kelurahanDesa"
						name="kelurahanDesa"
						label="Kelurahan / Desa"
						bind:value={kelurahanDesa}
						error={errors.kelurahanDesa}
						placeholder="Parak"
					/>

					<Input
						id="kecamatan"
						name="kecamatan"
						label="Kecamatan"
						bind:value={kecamatan}
						error={errors.kecamatan}
						placeholder="Bontomanai"
					/>

					<Input
						id="kodePos"
						name="kodePos"
						label="Kode Pos"
						bind:value={kodePos}
						error={errors.kodePos}
						placeholder="92851"
					/>
				</div>

				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<Input
						id="kabupatenKota"
						name="kabupatenKota"
						label="Kabupaten / Kota"
						bind:value={kabupatenKota}
						error={errors.kabupatenKota}
						required
					/>

					<Input
						id="provinsi"
						name="provinsi"
						label="Provinsi"
						bind:value={provinsi}
						error={errors.provinsi}
						required
					/>
				</div>
			</CardContent>
		</Card>

		<!-- Section 2: Saluran Komunikasi Langsung -->
		<Card>
			<CardHeader>
				<div class="flex items-center gap-2">
					<IconPhoneCall size={20} class="text-blue-600" />
					<CardTitle>Saluran Komunikasi Langsung</CardTitle>
				</div>
				<CardDescription>Nomor telepon, WhatsApp, dan jam pelayanan sekolah.</CardDescription>
			</CardHeader>
			<CardContent class="grid grid-cols-1 md:grid-cols-2 gap-4">
				<Input
					id="email"
					name="email"
					type="email"
					label="Email Resmi Sekolah"
					bind:value={email}
					error={errors.email}
					placeholder="info@smkn1selayar.sch.id"
					required
				/>

				<Input
					id="telepon"
					name="telepon"
					label="Telepon Kantor / Fax"
					bind:value={telepon}
					error={errors.telepon}
					placeholder="(0414) 22345"
				/>

				<Input
					id="whatsapp"
					name="whatsapp"
					label="WhatsApp Pelayanan Siswa / PPDB"
					bind:value={whatsapp}
					error={errors.whatsapp}
					placeholder="081234567890"
				/>

				<Input
					id="jamOperasional"
					name="jamOperasional"
					label="Jam Operasional Pelayanan"
					bind:value={jamOperasional}
					error={errors.jamOperasional}
					placeholder="Senin - Jumat: 07.30 - 16.00 WITA"
				/>
			</CardContent>
		</Card>

		<!-- Section 3: Koordinat & Integrasi Google Maps -->
		<Card>
			<CardHeader>
				<div class="flex items-center gap-2">
					<IconMapPin size={20} class="text-blue-600" />
					<CardTitle>Titik Koordinat & Peta Google Maps</CardTitle>
				</div>
				<CardDescription>
					Masukkan koordinat Latitude (garis lintang) dan Longitude (garis bujur) sekolah. Peta embed dan navigasi Google Maps akan diperbarui secara otomatis.
				</CardDescription>
			</CardHeader>
			<CardContent class="space-y-4">
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<Input
						id="latitude"
						name="latitude"
						label="Latitude (Garis Lintang)"
						bind:value={latitude}
						error={errors.latitude}
						placeholder="-8.652263"
						helperText="Contoh: -8.652263 (bisa paste format 'lat, lng' langsung di sini)"
						oninput={handleLatInput}
						onpaste={handleLatPaste}
					/>

					<Input
						id="longitude"
						name="longitude"
						label="Longitude (Garis Bujur)"
						bind:value={longitude}
						error={errors.longitude}
						placeholder="116.518636"
						helperText="Contoh: 116.518636"
					/>
				</div>

				{#if mapEmbedUrl}
					<div class="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 space-y-3">
						<div class="flex items-center justify-between text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
							<span class="flex items-center gap-1.5">
								<IconCurrentLocation size={16} class="text-blue-600" />
								Peta Lokasi Saat Ini (Tersimpan)
							</span>
							{#if mapDirectUrl}
								<a
									href={mapDirectUrl}
									target="_blank"
									rel="noreferrer"
									class="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:underline"
								>
									<span>Buka di Google Maps</span>
									<IconExternalLink size={13} />
								</a>
							{/if}
						</div>
						<div class="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 h-64 bg-gray-100 dark:bg-gray-800 shadow-inner">
							<iframe
								title="Peta Lokasi Sekolah Tersimpan"
								src={mapEmbedUrl}
								class="w-full h-full border-0"
								loading="lazy"
							></iframe>
						</div>
						<p class="text-xs text-gray-500 dark:text-gray-400 italic">
							* Pratinjau peta di atas menampilkan lokasi yang tersimpan di sistem. Perubahan nilai koordinat baru akan diterapkan dan diperbarui pada peta setelah Anda mengklik tombol "Simpan Perubahan Kontak".
						</p>
					</div>
				{/if}
			</CardContent>
		</Card>

		<!-- Section 4: Media Sosial Resmi -->
		<Card>
			<CardHeader>
				<div class="flex items-center gap-2">
					<IconBrandFacebook size={20} class="text-blue-600" />
					<CardTitle>Kanal Media Sosial Resmi</CardTitle>
				</div>
				<CardDescription>Tautan profil publikasi media sosial SMK Negeri 1 Selayar.</CardDescription>
			</CardHeader>
			<CardContent class="grid grid-cols-1 md:grid-cols-2 gap-4">
				<Input
					id="facebookUrl"
					name="facebookUrl"
					label="Halaman Facebook"
					bind:value={facebookUrl}
					error={errors.facebookUrl}
					placeholder="https://facebook.com/..."
				/>

				<Input
					id="instagramUrl"
					name="instagramUrl"
					label="Akun Instagram"
					bind:value={instagramUrl}
					error={errors.instagramUrl}
					placeholder="https://instagram.com/..."
				/>

				<Input
					id="youtubeUrl"
					name="youtubeUrl"
					label="Kanal YouTube"
					bind:value={youtubeUrl}
					error={errors.youtubeUrl}
					placeholder="https://youtube.com/@..."
				/>

				<Input
					id="tiktokUrl"
					name="tiktokUrl"
					label="Akun TikTok"
					bind:value={tiktokUrl}
					error={errors.tiktokUrl}
					placeholder="https://tiktok.com/@..."
				/>
			</CardContent>
		</Card>

		<!-- Save Action -->
		<div class="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
			<Button
				type="submit"
				variant="primary"
				loading={isSubmitting}
				class="gap-2 px-6"
			>
				<IconDeviceFloppy size={18} stroke={2} />
				<span>Simpan Perubahan Kontak</span>
			</Button>
		</div>
	</form>
</div>
