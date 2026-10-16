<script lang="ts">
	import { IconBuildingSkyscraper, IconExternalLink, IconBriefcase } from '@tabler/icons-svelte';
	import Reveal from '#lib/components/Reveal.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';

	interface Partner {
		id: number;
		nama: string;
		bidangKerjasama: string;
		deskripsi?: string | null;
		logo?: string | null;
		websiteUrl?: string | null;
		urutan: number;
	}

	interface Props {
		partners?: Partner[];
	}

	let { partners = [] }: Props = $props();

	const defaultPartners = [
		{
			id: 1,
			nama: 'PT. Samudera Laut Nusantara',
			bidangKerjasama: 'Pelayaran & Penangkapan Ikan Laut Dalam',
			logo: null,
			deskripsi: 'Kerjasama rekrutmen taruna PKL, penyediaan instruktur guru tamu pelayaran, dan penyaluran kerja perwira kapal.',
			websiteUrl: 'https://samuderalaut.example.com',
			urutan: 1
		},
		{
			id: 2,
			nama: 'Balai Riset Perikanan Budidaya Laut (BRPBL)',
			bidangKerjasama: 'Penelitian Budidaya Akuakultur & Hatchery',
			deskripsi: 'Pemanfaatan laboratorium penelitian bersama, uji kualitas benih ikan laut, dan magang industri guru serta siswa.',
			logo: null,
			websiteUrl: 'https://brpbl.example.com',
			urutan: 2
		},
		{
			id: 3,
			nama: 'PT. Selayar Media Nusa Informatika',
			bidangKerjasama: 'Infrastruktur Jaringan Fiber Optic & ISP',
			deskripsi: 'Sinergi pembelajaran jaringan nirkabel kepulauan, instalasi fiber optic, dan sertifikasi keahlian teknisi jaringan.',
			logo: null,
			websiteUrl: 'https://selayarnet.example.com',
			urutan: 3
		}
	];

	const displayPartners = $derived(partners.length > 0 ? partners : defaultPartners);
</script>

<section id="mitra" class="py-16 sm:py-20 bg-white dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<!-- Section Header (Scroll Reveal) -->
		<Reveal preset="slide-up" duration={600} class="text-center max-w-3xl mx-auto mb-12">
			<h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
				{m.partners_title()}
			</h2>
			<p class="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300">
				{m.partners_desc()}
			</p>
		</Reveal>

		<!-- Partners Grid with Staggered Reveal -->
		<Reveal
			preset="slide-up"
			stagger={100}
			duration={600}
			threshold={0.1}
			class="grid grid-cols-1 md:grid-cols-3 gap-6"
		>
			{#each displayPartners as p}
				<div class="bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xs hover:shadow-lg transition-all flex flex-col justify-between">
					<div class="space-y-3">
						<div class="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center overflow-hidden">
							{#if p.logo}
								<img
									src={getOptimizedImageUrl(p.logo)}
									srcset={getResponsiveSrcSet(p.logo, 'partners')}
									sizes="48px"
									width="48"
									height="48"
									alt={p.nama}
									class="w-full h-full object-contain p-1"
									loading="lazy"
									decoding="async"
								/>
							{:else}
								<IconBuildingSkyscraper size={24} />
							{/if}
						</div>

						<div>
							<span class="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
								{p.bidangKerjasama}
							</span>
							<h3 class="text-base font-bold text-slate-900 dark:text-white mt-1">
								{p.nama}
							</h3>
						</div>

						{#if p.deskripsi}
							<p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
								{p.deskripsi}
							</p>
						{/if}
					</div>

					<div class="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
						<div></div>
						{#if p.websiteUrl}
							<a
								href={p.websiteUrl}
								target="_blank"
								rel="noreferrer"
								class="text-xs text-slate-500 hover:text-blue-600 flex items-center gap-1 font-medium"
							>
								<span>Info Mitra</span>
								<IconExternalLink size={13} />
							</a>
						{/if}
					</div>
				</div>
			{/each}
		</Reveal>
	</div>
</section>
