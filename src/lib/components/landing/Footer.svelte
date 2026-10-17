<script lang="ts">
	import {
		IconMapPin,
		IconPhone,
		IconBrandWhatsapp,
		IconMail,
		IconClock,
		IconBrandFacebook,
		IconBrandInstagram,
		IconBrandYoutube,
		IconBrandTiktok,
		IconExternalLink,
		IconArrowUp,
		IconSchool,
		IconShieldLock
	} from '@tabler/icons-svelte';
	import Reveal from '#lib/components/Reveal.svelte';
	import { m } from '#lib/paraglide/messages.js';

	interface Contacts {
		alamat?: string;
		kelurahanDesa?: string | null;
		kecamatan?: string | null;
		kabupatenKota?: string;
		provinsi?: string;
		kodePos?: string | null;
		telepon?: string | null;
		whatsapp?: string | null;
		email?: string;
		jamOperasional?: string | null;
		latitude?: string | null;
		longitude?: string | null;
		mapsEmbedUrl?: string | null;
		googleMapsUrl?: string | null;
		facebookUrl?: string | null;
		instagramUrl?: string | null;
		youtubeUrl?: string | null;
		tiktokUrl?: string | null;
	}

	interface Profile {
		namaSekolah?: string;
		npsn?: string;
		akreditasi?: string | null;
		statusSekolah?: string;
	}

	interface Props {
		contacts?: Contacts | null;
		profile?: Profile | null;
	}

	let { contacts, profile }: Props = $props();

	function scrollToTop() {
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	const alamatLengkap = $derived(
		contacts?.alamat || 'Jl. Poros Kepulauan Selayar Km. 14, Dusun Bahari'
	);
	const lokasi = $derived(
		`${contacts?.kecamatan || 'Bontomanai'}, ${contacts?.kabupatenKota || 'Kabupaten Kepulauan Selayar'}, ${contacts?.provinsi || 'Sulawesi Selatan'}`
	);

	const defaultMapEmbedUrl =
		'https://maps.google.com/maps?q=-8.652263,116.518636&hl=id&z=16&output=embed';
	const defaultGoogleMapsUrl =
		'https://www.google.com/maps?q=-8.652263,116.518636';

	const mapEmbedUrl = $derived.by(() => {
		if (contacts?.latitude && contacts?.longitude) {
			return `https://maps.google.com/maps?q=${contacts.latitude},${contacts.longitude}&hl=id&z=16&output=embed`;
		}
		if (
			!contacts?.mapsEmbedUrl ||
			contacts.mapsEmbedUrl.includes('selayar5')
		) {
			return defaultMapEmbedUrl;
		}
		return contacts.mapsEmbedUrl;
	});

	const googleMapsUrl = $derived.by(() => {
		if (contacts?.latitude && contacts?.longitude) {
			return `https://www.google.com/maps?q=${contacts.latitude},${contacts.longitude}`;
		}
		if (!contacts?.googleMapsUrl || contacts.googleMapsUrl.includes('selayar5')) {
			return defaultGoogleMapsUrl;
		}
		return contacts.googleMapsUrl;
	});
</script>

<footer id="kontak" class="bg-slate-950 text-slate-300 border-t border-slate-800">
	<!-- Main Footer Columns -->
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
		<Reveal
			preset="slide-up"
			stagger={80}
			duration={600}
			threshold={0.05}
			class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8"
		>
			<!-- Kolom 1: Identitas Sekolah & Logo (4 cols) -->
			<div class="lg:col-span-4 space-y-5">
				<div class="flex items-center gap-3">
					<img
						src="/logo.webp"
						srcset="/logo-64w.webp 64w, /logo-96w.webp 96w, /logo-160w.webp 160w, /logo.webp 300w"
						sizes="56px"
						width="56"
						height="56"
						loading="lazy"
						decoding="async"
						alt="Logo SMKN 1 Selayar"
						class="w-14 h-14 object-contain"
					/>
					<div>
						<h3 class="text-lg font-bold text-white tracking-tight leading-tight">
							{profile?.namaSekolah || 'SMK NEGERI 1 SELAYAR'}
						</h3>
						<p class="text-xs text-slate-400">
							NPSN: {profile?.npsn || '40314488'}
							{#if profile?.akreditasi}
								{#if profile.akreditasi.endsWith('.pdf') || profile.akreditasi.startsWith('/')}
									• <a href={profile.akreditasi} target="_blank" rel="noopener noreferrer" class="text-sky-400 hover:text-sky-300 underline underline-offset-2">Dokumen Akreditasi</a>
								{:else}
									• Akreditasi {profile.akreditasi}
								{/if}
							{/if}
						</p>
					</div>
				</div>

				<p class="text-xs sm:text-sm text-slate-400 leading-relaxed">
					Lembaga pendidikan kejuruan negeri terkemuka di Kepulauan Selayar dengan fokus pengembangan keahlian Nautika Kapal Penangkap Ikan, Agribisnis Perikanan Air Payau & Laut, dan Teknik Komputer Jaringan berstandar sertifikasi industri.
				</p>

				<!-- Badge Vokasi Kemendikbud -->
				<div class="pt-2 flex items-center gap-4">
					<img
						src="/smk-bisa-hebat.webp"
						srcset="/smk-bisa-hebat-80w.webp 80w, /smk-bisa-hebat-120w.webp 120w, /smk-bisa-hebat-240w.webp 240w, /smk-bisa-hebat.webp 480w"
						sizes="64px"
						width="64"
						height="48"
						loading="lazy"
						decoding="async"
						alt="SMK Bisa Hebat"
						class="h-10 w-auto object-contain brightness-95"
					/>
					<div class="text-[11px] text-slate-400 border-l border-slate-800 pl-3">
						<span class="font-bold text-white block">Vokasi Kuat, Menguatkan Indonesia</span>
						<span>Kemendikbudristek RI</span>
					</div>
				</div>

				<!-- Social Media Channels -->
				<div class="pt-3 flex items-center gap-3">
					{#if contacts?.facebookUrl}
						<a
							href={contacts.facebookUrl}
							target="_blank"
							rel="noreferrer"
							class="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500 hover:bg-blue-600 hover:text-white flex items-center justify-center text-slate-400 transition-all"
							aria-label="Facebook"
						>
							<IconBrandFacebook size={18} />
						</a>
					{/if}
					{#if contacts?.instagramUrl}
						<a
							href={contacts.instagramUrl}
							target="_blank"
							rel="noreferrer"
							class="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:border-pink-500 hover:bg-pink-600 hover:text-white flex items-center justify-center text-slate-400 transition-all"
							aria-label="Instagram"
						>
							<IconBrandInstagram size={18} />
						</a>
					{/if}
					{#if contacts?.youtubeUrl}
						<a
							href={contacts.youtubeUrl}
							target="_blank"
							rel="noreferrer"
							class="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:border-red-500 hover:bg-red-600 hover:text-white flex items-center justify-center text-slate-400 transition-all"
							aria-label="YouTube"
						>
							<IconBrandYoutube size={18} />
						</a>
					{/if}
					{#if contacts?.tiktokUrl}
						<a
							href={contacts.tiktokUrl}
							target="_blank"
							rel="noreferrer"
							class="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500 hover:bg-cyan-600 hover:text-white flex items-center justify-center text-slate-400 transition-all"
							aria-label="TikTok"
						>
							<IconBrandTiktok size={18} />
						</a>
					{/if}
				</div>
			</div>

			<!-- Kolom 2: Navigasi Cepat (2-3 cols) -->
			<div class="lg:col-span-2 space-y-4">
				<h4 class="text-sm font-bold text-white uppercase tracking-wider">
					{m.footer_quick_links()}
				</h4>
				<ul class="space-y-2 text-xs sm:text-sm">
					<li>
						<a href="#beranda" class="text-slate-400 hover:text-white transition-colors">
							{m.nav_home()}
						</a>
					</li>
					<li>
						<a href="/program-keahlian" class="text-slate-400 hover:text-white transition-colors">
							{m.nav_programs()}
						</a>
					</li>
					<li>
						<a href="#sambutan" class="text-slate-400 hover:text-white transition-colors">
							{m.nav_greeting()}
						</a>
					</li>
					<li>
						<a href="#visi-misi" class="text-slate-400 hover:text-white transition-colors">
							{m.nav_vision_mission()}
						</a>
					</li>
					<li>
						<a href="#berita" class="text-slate-400 hover:text-white transition-colors">
							{m.nav_news()}
						</a>
					</li>
					<li>
						<a href="#galeri" class="text-slate-400 hover:text-white transition-colors">
							{m.nav_gallery()}
						</a>
					</li>
					<li>
						<a href="#mitra" class="text-slate-400 hover:text-white transition-colors">
							{m.partners_title()}
						</a>
					</li>
				</ul>
			</div>

			<!-- Kolom 3: Layanan & Tautan Kedinasan (3 cols) -->
			<div class="lg:col-span-3 space-y-4">
				<h4 class="text-sm font-bold text-white uppercase tracking-wider">
					Layanan & Informasi
				</h4>
				<ul class="space-y-2 text-xs sm:text-sm">
					<li>
						<a href="#layanan" class="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5">
							<span>PPDB Online 2026/2027</span>
							<span class="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-400 text-slate-950">Buka</span>
						</a>
					</li>
					<li>
						<a
							href="https://dapo.kemdikbud.go.id"
							target="_blank"
							rel="noreferrer"
							class="text-slate-400 hover:text-white transition-colors flex items-center gap-1"
						>
							<span>Dapodikdasmen Kemdikbud</span>
							<IconExternalLink size={13} />
						</a>
					</li>
					<li>
						<a
							href="https://disdik.sulselprov.go.id"
							target="_blank"
							rel="noreferrer"
							class="text-slate-400 hover:text-white transition-colors flex items-center gap-1"
						>
							<span>Dinas Pendidikan Sulsel</span>
							<IconExternalLink size={13} />
						</a>
					</li>
					<li>
						<a
							href="https://kemdikbud.go.id"
							target="_blank"
							rel="noreferrer"
							class="text-slate-400 hover:text-white transition-colors flex items-center gap-1"
						>
							<span>Kemendikbudristek RI</span>
							<IconExternalLink size={13} />
						</a>
					</li>
					<li class="pt-2">
						<a
							href="/admin"
							class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 border border-slate-800 text-blue-400 hover:text-white hover:border-blue-600 transition-colors"
						>
							<IconShieldLock size={14} />
							<span>Masuk Portal Admin / Guru</span>
						</a>
					</li>
				</ul>
			</div>

			<!-- Kolom 4: Alamat & Kontak Resmi (3 cols) -->
			<div class="lg:col-span-3 space-y-4">
				<h4 class="text-sm font-bold text-white uppercase tracking-wider">
					{m.footer_contact_title()}
				</h4>
				<div class="space-y-3 text-xs sm:text-sm text-slate-400">
					<div class="flex items-start gap-2.5">
						<IconMapPin size={18} class="text-red-400 shrink-0 mt-0.5" />
						<div>
							<p class="text-slate-200 font-medium">{alamatLengkap}</p>
							<p class="text-xs text-slate-400">{lokasi}</p>
							{#if contacts?.kodePos}
								<p class="text-xs text-slate-500">Kode Pos: {contacts.kodePos}</p>
							{/if}
						</div>
					</div>

					{#if contacts?.telepon}
						<div class="flex items-center gap-2.5">
							<IconPhone size={18} class="text-sky-400 shrink-0" />
							<a href="tel:{contacts.telepon}" class="hover:text-white transition-colors">
								{contacts.telepon}
							</a>
						</div>
					{/if}

					{#if contacts?.whatsapp}
						<div class="flex items-center gap-2.5">
							<IconBrandWhatsapp size={18} class="text-emerald-400 shrink-0" />
							<a
								href="https://wa.me/{contacts.whatsapp.replace(/\D/g, '')}"
								target="_blank"
								rel="noreferrer"
								class="hover:text-white transition-colors"
							>
								{contacts.whatsapp} (WhatsApp TU)
							</a>
						</div>
					{/if}

					{#if contacts?.email}
						<div class="flex items-center gap-2.5">
							<IconMail size={18} class="text-amber-400 shrink-0" />
							<a href="mailto:{contacts.email}" class="hover:text-white transition-colors">
								{contacts.email}
							</a>
						</div>
					{/if}

					{#if contacts?.jamOperasional}
						<div class="flex items-center gap-2.5">
							<IconClock size={18} class="text-purple-400 shrink-0" />
							<span>{contacts.jamOperasional}</span>
						</div>
					{/if}

					{#if googleMapsUrl}
						<div class="pt-2">
							<a
								href={googleMapsUrl}
								target="_blank"
								rel="noreferrer"
								class="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 underline"
							>
								<span>Buka di Google Maps</span>
								<IconExternalLink size={13} />
							</a>
						</div>
					{/if}
				</div>
			</div>
		</Reveal>

		<!-- Embedded Map Google Maps -->
		{#if mapEmbedUrl}
			<Reveal preset="fade" delay={100} duration={600} class="mt-12">
				<div class="rounded-2xl overflow-hidden border border-slate-800 h-60 w-full bg-slate-900">
					<iframe
						src={mapEmbedUrl}
						title="Peta Lokasi SMKN 1 Selayar"
						class="w-full h-full border-0 filter grayscale invert contrast-75 opacity-80 hover:opacity-100 hover:grayscale-0 transition-all duration-300"
						loading="lazy"
						referrerpolicy="no-referrer-when-downgrade"
					></iframe>
				</div>
			</Reveal>
		{/if}

		<!-- Bottom Copyright Bar -->
		<div class="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
			<div class="text-center sm:text-left">
				<p>© 2026 {profile?.namaSekolah || 'SMK Negeri 1 Selayar'}. {m.footer_rights()}</p>
				<p class="text-[11px] text-slate-600 mt-0.5">
					Sistem Informasi Resmi Institusi Pendidikan Vokasi Pemerintah Provinsi Sulawesi Selatan.
				</p>
			</div>

			<button
				type="button"
				onclick={scrollToTop}
				class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors cursor-pointer"
				aria-label="Kembali ke atas"
			>
				<span>Kembali ke Atas</span>
				<IconArrowUp size={14} />
			</button>
		</div>
	</div>
</footer>
