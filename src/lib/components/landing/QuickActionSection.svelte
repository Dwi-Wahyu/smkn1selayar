<script lang="ts">
	import {
		IconUserPlus,
		IconSchool,
		IconBriefcase,
		IconPhoto,
		IconBrandWhatsapp,
		IconShieldLock,
		IconArrowRight,
		IconCheck
	} from '@tabler/icons-svelte';
	import Reveal from '#lib/components/Reveal.svelte';

	interface Contacts {
		whatsapp?: string | null;
		telepon?: string | null;
	}

	interface Props {
		contacts?: Contacts | null;
	}

	let { contacts }: Props = $props();

	const quickActions = $derived([
		{
			id: 'ppdb',
			title: 'PPDB 2026/2027',
			badge: 'Pendaftaran Dibuka',
			badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
			description: 'Penerimaan Peserta Didik Baru (PPDB) jalur reguler, prestasi, dan afirmasi untuk calon taruna serta siswa kejuruan.',
			icon: IconUserPlus,
			iconBg: 'bg-blue-600 text-white',
			href: '#berita',
			actionLabel: 'Lihat Syarat & Alur'
		},
		{
			id: 'jurusan',
			title: 'Program Keahlian',
			badge: '3 Jurusan Unggulan',
			badgeColor: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
			description: 'Eksplorasi kurikulum berbasis industri pada konsentrasi Nautika Kapal (NKPI), Akuakultur (APAPL), dan Jaringan Komputer (TKJ).',
			icon: IconSchool,
			iconBg: 'bg-indigo-600 text-white',
			href: '/program-keahlian',
			actionLabel: 'Pelajari Kurikulum'
		},
		{
			id: 'bkk',
			title: 'Bursa Kerja & DU/DI',
			badge: 'Link & Match',
			badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
			description: 'Layanan penyaluran Praktik Kerja Lapangan (PKL), sertifikasi keahlian maritim, serta penyerapan lulusan ke mitra industri.',
			icon: IconBriefcase,
			iconBg: 'bg-amber-600 text-white',
			href: '#mitra',
			actionLabel: 'Daftar Kemitraan'
		},
		{
			id: 'galeri',
			title: 'Galeri & Dokumentasi',
			badge: 'Arsip Foto Kegiatan',
			badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
			description: 'Dokumentasi otentik kegiatan taruna maritim, praktik lab komputer, upacara bendera, dan piala kejuaraan siswa.',
			icon: IconPhoto,
			iconBg: 'bg-purple-600 text-white',
			href: '#galeri',
			actionLabel: 'Buka Dokumentasi'
		},
		{
			id: 'kontak',
			title: 'Konsultasi & Pengaduan',
			badge: 'Layanan Respon Cepat',
			badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
			description: 'Hubungi langsung staf Tata Usaha dan Humas sekolah untuk konsultasi pendaftaran, legalisir ijazah, atau pertanyaan umum.',
			icon: IconBrandWhatsapp,
			iconBg: 'bg-emerald-600 text-white',
			href: contacts?.whatsapp ? `https://wa.me/${contacts.whatsapp.replace(/\D/g, '')}` : '#kontak',
			actionLabel: 'Chat WhatsApp TU',
			isExternal: !!contacts?.whatsapp
		},
		{
			id: 'portal',
			title: 'Portal Guru & Staf',
			badge: 'Sistem Informasi',
			badgeColor: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
			description: 'Akses masuk ke panel manajemen konten, pembaruan profil institusi, input nilai, publikasi berita, dan galeri sekolah.',
			icon: IconShieldLock,
			iconBg: 'bg-slate-800 dark:bg-slate-700 text-white',
			href: '/admin',
			actionLabel: 'Masuk Panel Admin'
		}
	]);
</script>

<section id="layanan" class="py-16 sm:py-24 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<!-- Section Header (Scroll Reveal) -->
		<Reveal preset="slide-up" duration={600} class="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
			<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 mb-3">
				Layanan Terpadu Sekolah
			</span>
			<h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
				Akses Cepat & Informasi Prioritas
			</h2>
			<p class="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
				Pusat navigasi layanan digital yang dirancang untuk mempermudah calon siswa, orang tua murid, dewan guru, serta mitra industri dalam mengakses layanan SMKN 1 Selayar.
			</p>
		</Reveal>

		<!-- Grid of 6 Action Cards with Automatic Staggered Reveal -->
		<Reveal
			preset="slide-up"
			stagger={90}
			duration={600}
			threshold={0.1}
			class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
		>
			{#each quickActions as action}
				{@const IconComponent = action.icon}
				<div class="group relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:shadow-xl hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all duration-200 flex flex-col justify-between">
					<div>
						<!-- Top Card Header: Icon + Badge -->
						<div class="flex items-start justify-between gap-4 mb-4">
							<div class="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-xs {action.iconBg}">
								<IconComponent size={24} stroke={2} />
							</div>
							<span class="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full {action.badgeColor}">
								{action.badge}
							</span>
						</div>

						<!-- Title -->
						<h3 class="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
							{action.title}
						</h3>

						<!-- Description -->
						<p class="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
							{action.description}
						</p>
					</div>

					<!-- Bottom Action Link -->
					<div class="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80">
						<a
							href={action.href}
							target={action.isExternal ? '_blank' : '_self'}
							rel={action.isExternal ? 'noreferrer' : ''}
							class="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors"
						>
							<span>{action.actionLabel}</span>
							<IconArrowRight size={16} stroke={2.5} class="group-hover:translate-x-1 transition-transform" />
						</a>
					</div>
				</div>
			{/each}
		</Reveal>

		<!-- Notification Banner PPDB (Scroll Reveal) -->
		<Reveal preset="slide-up" delay={150} duration={650} class="mt-12">
			<div class="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg border border-blue-800 flex flex-col md:flex-row items-center justify-between gap-6">
				<div class="space-y-2 text-center md:text-left">
					<div class="inline-flex items-center gap-2 text-xs font-bold px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 uppercase tracking-wide">
						<IconCheck size={14} stroke={3} />
						Warta Penerimaan Siswa Baru
					</div>
					<h3 class="text-xl sm:text-2xl font-bold">
						Siap Menjadi Taruna & Siswa Ahli Maritim atau TIK di Kepulauan Selayar?
					</h3>
					<p class="text-sm text-slate-300 max-w-2xl">
						Daftarkan diri Anda pada program kejuruan terakreditasi dan raih sertifikasi standar internasional. Kuota kelas terbatas untuk setiap program keahlian.
					</p>
				</div>

				<div class="flex items-center gap-3 shrink-0">
					<a
						href="#berita"
						class="px-5 py-3 rounded-xl font-bold text-sm bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md transition-colors"
					>
						Detail Berkas PPDB
					</a>
					{#if contacts?.whatsapp}
						<a
							href="https://wa.me/{contacts.whatsapp.replace(/\D/g, '')}?text=Halo%20Panitia%20PPDB%20SMKN%205%20Selayar"
							target="_blank"
							rel="noreferrer"
							class="px-4 py-3 rounded-xl font-medium text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors"
						>
							WhatsApp Panitia
						</a>
					{/if}
				</div>
			</div>
		</Reveal>
	</div>
</section>
