<script lang="ts">
	import {
		IconNews,
		IconSchool,
		IconBriefcase,
		IconPhoto,
		IconBrandWhatsapp,
		IconShieldLock,
		IconArrowRight
	} from '@tabler/icons-svelte';
	import Reveal from '#lib/components/Reveal.svelte';

	interface Contacts {
		whatsapp?: string | null;
		telepon?: string | null;
	}

	interface Props {
		contacts?: Contacts | null;
		programsCount?: number;
	}

	let { contacts, programsCount = 0 }: Props = $props();

	const quickActions = $derived([
		{
			id: 'warta',
			title: 'Warta & Pengumuman',
			badge: 'Informasi Terbaru',
			badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
			description: 'Informasi terkini mengenai agenda sekolah, kegiatan vokasi, prestasi siswa, dan rilis pengumuman resmi.',
			icon: IconNews,
			iconBg: 'bg-blue-600 text-white',
			href: '/berita',
			actionLabel: 'Baca Selengkapnya'
		},
		{
			id: 'jurusan',
			title: 'Program Keahlian',
			badge: programsCount > 0 ? `${programsCount} Jurusan Unggulan` : 'Jurusan Unggulan',
			badgeColor: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
			description: 'Eksplorasi kurikulum berbasis industri pada berbagai konsentrasi keahlian kejuruan masa depan.',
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
			description: 'Layanan penyaluran Praktik Kerja Lapangan (PKL), sertifikasi keahlian terstandar, serta penyerapan lulusan ke mitra industri.',
			icon: IconBriefcase,
			iconBg: 'bg-amber-600 text-white',
			href: '/mitra',
			actionLabel: 'Daftar Kemitraan'
		},
		{
			id: 'galeri',
			title: 'Galeri & Dokumentasi',
			badge: 'Arsip Foto Kegiatan',
			badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
			description: 'Dokumentasi otentik kegiatan pembelajaran siswa, praktik kejuruan, upacara bendera, dan piala kejuaraan siswa.',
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
	</div>
</section>
