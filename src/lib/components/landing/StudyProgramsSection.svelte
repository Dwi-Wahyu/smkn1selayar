<script lang="ts">
	import {
		IconShip,
		IconFish,
		IconDeviceLaptop,
		IconArrowRight,
		IconCircleCheck
	} from '@tabler/icons-svelte';
	import Reveal from '#lib/components/Reveal.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getOptimizedImageUrl, getResponsiveSrcSet } from '#lib/utils/image.js';

	interface StudyProgram {
		id: number;
		nama: string;
		kode: string;
		slug: string;
		deskripsiSingkat?: string | null;
		deskripsiLengkap: string;
		prospekKarir?: string | null;
		gambarSampul?: string | null;
		icon?: string | null;
		urutan: number;
	}

	interface Props {
		programs?: StudyProgram[];
	}

	let { programs = [] }: Props = $props();

	function getProgramIcon(kode: string) {
		switch (kode.toUpperCase()) {
			case 'NKPI':
				return IconShip;
			case 'APAPL':
				return IconFish;
			case 'TKJ':
				return IconDeviceLaptop;
			default:
				return IconShip;
		}
	}

	function getProgramColor(kode: string) {
		switch (kode.toUpperCase()) {
			case 'NKPI':
				return {
					badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
					iconBox: 'bg-blue-600 text-white'
				};
			case 'APAPL':
				return {
					badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
					iconBox: 'bg-emerald-600 text-white'
				};
			case 'TKJ':
				return {
					badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
					iconBox: 'bg-amber-600 text-white'
				};
			default:
				return {
					badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
					iconBox: 'bg-blue-600 text-white'
				};
		}
	}

	let selectedProgram = $state<StudyProgram | null>(null);

	function openDetail(prog: StudyProgram) {
		selectedProgram = prog;
	}

	function closeDetail() {
		selectedProgram = null;
	}
</script>

<section id="jurusan" class="pt-16 sm:pt-20 lg:pt-24 pb-16 sm:pb-24 bg-white dark:bg-slate-950">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<!-- Section Header (Scroll Reveal) -->
		<Reveal preset="slide-up" duration={600} class="text-center max-w-3xl mx-auto mb-14 sm:mb-18">
			<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 mb-3">
				{m.programs_badge()}
			</span>
			<h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
				{m.programs_title()}
			</h2>
			<p class="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
				{m.programs_desc()}
			</p>
		</Reveal>

		{#if programs.length === 0}
			<div class="text-center py-16 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
				<p class="text-base font-semibold">Data program keahlian sedang disiapkan.</p>
			</div>
		{:else}
			<!-- Program Cards Grid from Database -->
			<Reveal
				preset="slide-up"
				stagger={120}
				duration={650}
				threshold={0.1}
				class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
			>
				{#each programs as prog}
					{@const IconComponent = getProgramIcon(prog.kode)}
					{@const colors = getProgramColor(prog.kode)}
					<div class="group bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-2xl transition-all duration-300 flex flex-col justify-between">
						<div>
							<!-- Cover Image -->
							<div class="relative h-56 w-full overflow-hidden bg-slate-800">
								<img
									src={getOptimizedImageUrl(prog.gambarSampul)}
									srcset={getResponsiveSrcSet(
										prog.gambarSampul || '/hero.webp',
										prog.gambarSampul ? 'programs' : 'hero'
									)}
									sizes="(max-width: 768px) 92vw, (max-width: 1024px) 45vw, 380px"
									width="400"
									height="224"
									loading="lazy"
									decoding="async"
									alt={prog.nama}
									class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
									onerror={(e) => {
										const target = e.currentTarget as HTMLImageElement;
										target.removeAttribute('srcset');
										target.src = '/hero.webp';
									}}
								/>
								<div class="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/30 to-transparent"></div>
							</div>

							<!-- Card Body -->
							<div class="p-6 pt-7 space-y-3">
								<h3 class="text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
									{prog.nama}
								</h3>

								<p class="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
									{prog.deskripsiSingkat}
								</p>

								<!-- Keunggulan Singkat -->
								<div class="pt-3 border-t border-slate-200 dark:border-slate-800/80 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
									<div class="flex items-center gap-2">
										<IconCircleCheck size={15} class="text-emerald-500 shrink-0" />
										<span>Kurikulum Berbasis Standar Industri</span>
									</div>
									<div class="flex items-center gap-2">
										<IconCircleCheck size={15} class="text-emerald-500 shrink-0" />
										<span>Uji Sertifikasi Kompetensi Resmi</span>
									</div>
								</div>
							</div>
						</div>

						<!-- Bottom Action Button -->
						<div class="p-6 pt-0">
							<button
								type="button"
								onclick={() => openDetail(prog)}
								class="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 dark:hover:bg-blue-600 transition-all cursor-pointer shadow-2xs"
							>
								<span>{m.programs_detail_btn()}</span>
								<IconArrowRight size={16} stroke={2} />
							</button>
						</div>
					</div>
				{/each}
			</Reveal>

			<div class="mt-12 text-center">
				<a
					href="/program-keahlian"
					class="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold bg-slate-100 hover:bg-blue-600 hover:text-white dark:bg-slate-900 dark:hover:bg-blue-600 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 transition-all shadow-xs"
				>
					<span>Lihat Seluruh Program</span>
					<IconArrowRight size={16} />
				</a>
			</div>
		{/if}
	</div>

	<!-- Detail Modal for Study Program -->
	{#if selectedProgram}
		<div
			class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-xs"
			role="dialog"
			aria-modal="true"
			aria-label="Detail Program Keahlian"
		>
			<div
				class="absolute inset-0"
				onclick={closeDetail}
				role="button"
				tabindex="0"
				onkeydown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') closeDetail();
				}}
				aria-label="Tutup detail"
			></div>

			<div class="relative z-10 w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-5">
				<div class="flex items-start justify-between gap-4">
					<div>
						<span class="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold uppercase bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300">
							Kode: {selectedProgram.kode}
						</span>
						<h3 class="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">
							{selectedProgram.nama}
						</h3>
					</div>
					<button
						type="button"
						onclick={closeDetail}
						class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
					>
						✕
					</button>
				</div>

				{#if selectedProgram.gambarSampul}
					<div class="rounded-xl overflow-hidden max-h-64 border border-slate-200 dark:border-slate-800">
						<img
							src={selectedProgram.gambarSampul}
							alt={selectedProgram.nama}
							class="w-full h-full object-cover"
							onerror={(e) => {
								(e.currentTarget as HTMLImageElement).src = '/hero.webp';
							}}
						/>
					</div>
				{/if}

				<div class="prose prose-slate dark:prose-invert max-w-none text-sm">
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					{@html selectedProgram.deskripsiLengkap}
				</div>

				{#if selectedProgram.prospekKarir}
					<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
						<div class="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
							Peluang & Prospek Karir Lulusan
						</div>
						<div class="prose prose-slate dark:prose-invert max-w-none text-xs leading-relaxed">
							<!-- eslint-disable-next-line svelte/no-at-html-tags -->
							{@html selectedProgram.prospekKarir}
						</div>
					</div>
				{/if}

				<div class="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
					<button
						type="button"
						onclick={closeDetail}
						class="px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
					>
						Tutup
					</button>
				</div>
			</div>
		</div>
	{/if}
</section>
