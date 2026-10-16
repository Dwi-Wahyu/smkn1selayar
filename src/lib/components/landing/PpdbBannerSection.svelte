<script lang="ts">
	import { IconCheck, IconArrowRight, IconBrandWhatsapp, IconFileText } from '@tabler/icons-svelte';
	import Reveal from '#lib/components/Reveal.svelte';

	interface Contacts {
		whatsapp?: string | null;
		telepon?: string | null;
	}

	interface Props {
		contacts?: Contacts | null;
	}

	let { contacts }: Props = $props();
</script>

<!-- Section Warta Penerimaan Siswa Baru (Langsung setelah Hero Section & Floating Stats) -->
<section id="ppdb" class="relative pt-24 sm:pt-32 pb-14 sm:pb-20 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<!-- Notification Banner PPDB (Scroll Reveal) -->
		<Reveal preset="slide-up" delay={150} duration={650}>
			<div class="relative overflow-hidden bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-white shadow-xl border border-blue-800/80">
				<!-- Decorative Ambient Glow -->
				<div class="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" aria-hidden="true"></div>
				<div class="absolute -left-20 -top-20 w-60 h-60 rounded-full bg-sky-500/15 blur-2xl pointer-events-none" aria-hidden="true"></div>

				<div class="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8">
					<!-- Informasi PPDB -->
					<div class="space-y-3 text-center lg:text-left">
						<div class="inline-flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full bg-amber-400 text-slate-950 uppercase tracking-wide shadow-xs">
							<IconCheck size={14} stroke={3} />
							<span>Warta Penerimaan Siswa Baru</span>
						</div>
						<h3 class="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight">
							Siap Menjadi Taruna &amp; Siswa Ahli Maritim atau TIK di Kepulauan Selayar?
						</h3>
						<p class="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
							Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027 telah dibuka untuk jalur afirmasi, prestasi, dan reguler. Daftarkan diri Anda pada program kejuruan berstandar sertifikasi industri internasional.
						</p>
					</div>

					<!-- Tombol Aksi PPDB -->
					<div class="flex flex-wrap items-center justify-center gap-3 shrink-0">
						<a
							href="#berita"
							class="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md transition-all active:scale-95"
						>
							<IconFileText size={18} />
							<span>Detail Berkas PPDB</span>
							<IconArrowRight size={16} stroke={2.5} />
						</a>
						{#if contacts?.whatsapp}
							<a
								href="https://wa.me/{contacts.whatsapp.replace(/\D/g, '')}?text=Halo%20Panitia%20PPDB%20SMKN%205%20Selayar"
								target="_blank"
								rel="noreferrer"
								class="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-medium text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all active:scale-95"
							>
								<IconBrandWhatsapp size={18} />
								<span>WhatsApp Panitia</span>
							</a>
						{/if}
					</div>
				</div>
			</div>
		</Reveal>
	</div>
</section>
