<script lang="ts">
	import { tick } from 'svelte';
	import { fade, scale } from 'svelte/transition';
	import {
		IconQuote,
		IconCertificate,
		IconEye,
		IconX,
		IconExternalLink,
		IconDownload
	} from '@tabler/icons-svelte';
	import Reveal from '#lib/components/Reveal.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';

	interface Profile {
		namaSekolah?: string;
		namaKepalaSekolah?: string;
		nipKepalaSekolah?: string | null;
		fotoKepalaSekolah?: string | null;
		sambutanKepalaSekolah?: string | null;
		akreditasi?: string | null;
		nomorSkAkreditasi?: string | null;
	}

	interface Props {
		profile?: Profile | null;
	}

	let { profile }: Props = $props();

	const namaKepsek = $derived(profile?.namaKepalaSekolah || 'Drs. H. Ahmad Marzuki, M.Pd.');
	const nipKepsek = $derived(profile?.nipKepalaSekolah || '197105121998021004');
	const fotoKepsek = $derived(
		getOptimizedImageUrl(profile?.fotoKepalaSekolah, '/uploads/profiles/kepsek_default.webp')
	);
	const fotoKepsekSrcSet = $derived(getResponsiveSrcSet(fotoKepsek, 'profiles'));
	const sambutan = $derived(
		profile?.sambutanKepalaSekolah ||
			`<h3>Assalamu’alaikum Warahmatullahi Wabarakatuh</h3>
<p>Puji syukur kita panjatkan ke hadirat Allah SWT atas rahmat dan karunia-Nya, Sistem Informasi Resmi SMK Negeri 1 Selayar hadir sebagai jembatan komunikasi digital antara sekolah dengan masyarakat, orang tua, peserta didik, dan mitra industri.</p>
<p>Sebagai institusi pendidikan vokasi terpercaya di Kepulauan Selayar, kami terus berinovasi mengintegrasikan kurikulum industri dengan pembelajaran berbasis praktik nyata. Kami mengajak seluruh elemen masyarakat untuk bersama-sama mendukung generasi muda Indonesia menuju masa depan yang gemilang.</p>
<p><strong>Wassalamu’alaikum Warahmatullahi Wabarakatuh.</strong></p>`
	);

	const nomorSk = $derived(profile?.nomorSkAkreditasi || '1347/BAN-SM/SK/2021');

	const pdfUrl = $derived.by(() => {
		if (profile?.akreditasi && (profile.akreditasi.endsWith('.pdf') || profile.akreditasi.startsWith('/'))) {
			return profile.akreditasi;
		}
		return '/contoh-sertifikat-akreditasi.pdf';
	});

	let isModalOpen = $state(false);
	let triggerButtonRef = $state<HTMLButtonElement | null>(null);
	let dialogRef = $state<HTMLDivElement | null>(null);

	function openModal() {
		isModalOpen = true;
	}

	function closeModal() {
		isModalOpen = false;
		triggerButtonRef?.focus();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && isModalOpen) {
			closeModal();
		}
	}

	function handleDialogKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.stopPropagation();
			closeModal();
			return;
		}

		if (e.key === 'Tab' && dialogRef) {
			const focusableElements = dialogRef.querySelectorAll<HTMLElement>(
				'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
			);
			if (focusableElements.length === 0) return;

			const firstElement = focusableElements[0];
			const lastElement = focusableElements[focusableElements.length - 1];

			if (e.shiftKey) {
				if (document.activeElement === firstElement || document.activeElement === dialogRef) {
					e.preventDefault();
					lastElement.focus();
				}
			} else {
				if (document.activeElement === lastElement) {
					e.preventDefault();
					firstElement.focus();
				}
			}
		}
	}

	$effect(() => {
		if (typeof document !== 'undefined') {
			if (isModalOpen) {
				document.body.style.overflow = 'hidden';
				tick().then(() => {
					dialogRef?.focus();
				});
			} else {
				document.body.style.overflow = '';
			}
		}
		return () => {
			if (typeof document !== 'undefined') {
				document.body.style.overflow = '';
			}
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<section id="sambutan" class="pb-16 pt-28 sm:py-24 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<!-- Grid Layout menggunakan Golden Ratio (~38.2% Kontainer Kiri & ~61.8% Kontainer Kanan) -->
		<div class="grid grid-cols-1 lg:grid-cols-[1fr_1.618fr] gap-8 lg:gap-12 items-start">
			<!-- Kolom Kiri: Header, Foto Kepala Sekolah & Tombol Spesial Akreditasi -->
			<div class="space-y-5">
				<!-- Header Sambutan Pimpinan -->
				<Reveal preset="slide-up" duration={600}>
					<div class="space-y-2">
						<h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
							{m.greeting_title()}
						</h2>
					</div>
				</Reveal>

				<!-- Kartu Foto Asli Kepala Sekolah -->
				<Reveal preset="slide-up" delay={150} duration={650}>
					<div class="bg-slate-50 dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-lg group">
						<div class="relative aspect-[3/4] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
							<img
								src={fotoKepsek}
								srcset={fotoKepsekSrcSet}
								sizes="(max-width: 1024px) 92vw, 380px"
								width="400"
								height="533"
								alt={namaKepsek}
								class="w-full h-full object-cover object-top group-hover:scale-102 transition-transform duration-500"
								loading="lazy"
								decoding="async"
								onerror={(e) => {
									const target = e.currentTarget as HTMLImageElement;
									if (!target.src.includes('kepala_sekolah.webp')) {
										target.removeAttribute('srcset');
										target.src = '/uploads/profiles/kepala_sekolah.webp';
									}
								}}
							/>
							<!-- Gradient Overlay untuk Kejelasan Teks Nama -->
							<div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent"></div>

							<!-- Informasi Identitas Kepala Sekolah di Foto -->
							<div class="absolute bottom-4 left-4 right-4 text-white">
								<h3 class="text-lg sm:text-xl font-bold leading-tight drop-shadow-sm text-white">
									{namaKepsek}
								</h3>
								{#if nipKepsek}
									<p class="text-xs text-slate-300 drop-shadow-sm font-mono mt-0.5">
										NIP. {nipKepsek}
									</p>
								{/if}
							</div>
						</div>
					</div>
				</Reveal>

				<!-- Tombol Spesial Akreditasi di Bawah Foto -->
				<Reveal preset="slide-up" delay={200} duration={650}>
					<button
						bind:this={triggerButtonRef}
						type="button"
						onclick={openModal}
						aria-haspopup="dialog"
						aria-expanded={isModalOpen}
						class="w-full text-left relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-900 text-white shadow-xl shadow-blue-900/25 hover:shadow-blue-600/35 border border-blue-400/30 hover:border-blue-300 transition-all duration-300 group cursor-pointer active:scale-[0.98]"
					>
						<!-- Ambient Glow Effect -->
						<div class="absolute -right-8 -bottom-8 w-28 h-28 rounded-full bg-cyan-400/20 blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none"></div>
						<div class="absolute -left-8 -top-8 w-20 h-20 rounded-full bg-amber-400/15 blur-xl pointer-events-none"></div>

						<div class="relative z-10 flex items-center justify-between gap-3">
							<div class="flex items-center gap-3.5 min-w-0">
								<div class="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-md text-amber-300 flex items-center justify-center shrink-0 border border-white/20 shadow-inner group-hover:scale-105 group-hover:rotate-3 transition-transform duration-300">
									<IconCertificate size={24} stroke={2} />
								</div>

								<div class="min-w-0">
									<h4 class="text-sm sm:text-base font-extrabold text-white tracking-tight mt-0.5 truncate">
										{m.greeting_accreditation_btn()}
									</h4>
									<p class="text-[11px] text-blue-100/80 truncate font-mono">
										{m.greeting_sk_label()}: {nomorSk}
									</p>
								</div>
							</div>

							<div class="w-9 h-9 rounded-xl bg-white/10 group-hover:bg-white/25 flex items-center justify-center text-white shrink-0 transition-all duration-300 group-hover:translate-x-0.5">
								<IconEye size={18} stroke={2.2} />
							</div>
						</div>
					</button>
				</Reveal>
			</div>

			<!-- Kolom Kanan (Lebar Golden Ratio ~61.8%): Teks Sambutan Resmi -->
			<div class="space-y-6">
				<Reveal preset="slide-up" delay={100} duration={650}>
					<div class="relative bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 lg:p-10 shadow-sm">
						<IconQuote size={48} class="text-blue-100 dark:text-blue-950/70 absolute top-6 right-6 pointer-events-none" />

						<!-- Konten HTML Sambutan dari Database -->
						<div class="prose prose-slate dark:prose-invert max-w-none text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed space-y-4">
							<!-- eslint-disable-next-line svelte/no-at-html-tags -->
							{@html sambutan}
						</div>
					</div>
				</Reveal>
			</div>
		</div>
	</div>
</section>

<!-- Popup Modal Dokumen Akreditasi (Iframe) -->
{#if isModalOpen}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
		transition:fade={{ duration: 180 }}
	>
		<!-- Backdrop (Click-to-close) -->
		<button
			type="button"
			class="fixed inset-0 bg-slate-950/80 backdrop-blur-md w-full h-full border-0 p-0 m-0 cursor-default"
			onclick={closeModal}
			tabindex="-1"
			aria-label="Tutup jendela pratinjau"
		></button>

		<!-- Dialog Window (Sibling of backdrop) -->
		<div
			bind:this={dialogRef}
			role="dialog"
			aria-modal="true"
			aria-labelledby="modal-title"
			tabindex="-1"
			onkeydown={handleDialogKeydown}
			class="relative z-10 w-full max-w-5xl h-[88vh] bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden focus:outline-none"
			transition:scale={{ start: 0.95, duration: 200 }}
		>
			<!-- Modal Header -->
			<div class="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 shrink-0">
				<div class="flex items-center gap-3 min-w-0">
					<div class="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
						<IconCertificate size={22} stroke={2} />
					</div>
					<div class="min-w-0">
						<div class="flex items-center gap-2">
							<h3 id="modal-title" class="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
								{m.greeting_preview_title()}
							</h3>
							<span class="hidden sm:inline-flex text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/70 px-2 py-0.5 rounded-full">
								{m.greeting_badge()}
							</span>
						</div>
						<p class="text-xs text-slate-500 dark:text-slate-400 font-mono truncate">
							{m.greeting_sk_label()}: {nomorSk}
						</p>
					</div>
				</div>

				<div class="flex items-center gap-2 shrink-0">
					<a
						href={pdfUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
						title="Buka dokumen di tab baru browser"
					>
						<IconExternalLink size={14} />
						<span>{m.greeting_new_tab()}</span>
					</a>

					<a
						href={pdfUrl}
						download
						class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-500 transition-colors"
						title="Unduh berkas PDF"
					>
						<IconDownload size={14} />
						<span>{m.greeting_download_pdf()}</span>
					</a>

					<button
						type="button"
						onclick={closeModal}
						class="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
						aria-label="Tutup jendela pratinjau"
					>
						<IconX size={20} />
					</button>
				</div>
			</div>

			<!-- Modal Body (Iframe) -->
			<div class="flex-1 w-full h-full bg-slate-100 dark:bg-slate-950 relative overflow-hidden">
				<iframe
					src={pdfUrl}
					title="Pratinjau Dokumen Akreditasi {profile?.namaSekolah || 'SMK Negeri 1 Selayar'}"
					class="w-full h-full border-0"
				></iframe>
			</div>

			<!-- Mobile Action Bar Footer -->
			<div class="sm:hidden px-4 py-3 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
				<a
					href={pdfUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
				>
					<IconExternalLink size={14} />
					<span>Tab Baru</span>
				</a>
				<a
					href={pdfUrl}
					download
					class="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white"
				>
					<IconDownload size={14} />
					<span>Unduh PDF</span>
				</a>
			</div>
		</div>
	</div>
{/if}
