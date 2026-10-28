<script lang="ts">
	import { IconTarget, IconCompass, IconAward } from '@tabler/icons-svelte';
	import Reveal from '#lib/components/Reveal.svelte';
	import { m } from '#lib/paraglide/messages.js';

	interface Profile {
		visi?: string | null;
		misi?: string | null;
		tujuan?: string | null;
	}

	interface Props {
		profile?: Profile | null;
	}

	let { profile }: Props = $props();

	const visi = $derived(
		profile?.visi ||
			'Menjadi Sekolah Menengah Kejuruan yang unggul, berkarakter, berdaya saing global, dan berakhlak mulia.'
	);

	const misi = $derived(
		profile?.misi ||
		`<ol>
			<li>Menyelenggarakan proses pembelajaran kejuruan berbasis kompetensi industri terstandar nasional.</li>
			<li>Membentuk karakter peserta didik yang bertakwa, berintegritas, disiplin, dan berjiwa wirausaha.</li>
			<li>Mengembangkan sarana dan prasarana praktik kejuruan serta infrastruktur teknologi informasi terkini.</li>
			<li>Memperkuat kemitraan strategis dengan Dunia Usaha dan Dunia Industri (DUDI).</li>
		</ol>`
	);

	const tujuan = $derived(
		profile?.tujuan ||
			`<p>Mencetak lulusan siap kerja, tersertifikasi kompetensi industri, mampu berwirausaha mandiri, serta memiliki peluang melanjutkan pendidikan ke jenjang yang lebih tinggi.</p>`
	);
</script>

<!-- Section Visi, Misi & Tujuan Institusi (Section Mandiri) -->
<section id="visi-misi" class="py-16 sm:py-24 bg-slate-50 dark:bg-slate-900/60 border-t border-b border-slate-200/80 dark:border-slate-800">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<!-- Section Header -->
		<Reveal preset="slide-up" duration={600} class="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
			<div class="flex justify-center mb-4 sm:mb-5">
				<img
					src="/logo-160w.webp"
					alt="Logo SMK Negeri 1 Selayar"
					class="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-xs"
					width="64"
					height="64"
					loading="lazy"
					decoding="async"
				/>
			</div>
			<h2 class="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
				{m.vision_title()}
			</h2>
			<p class="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
				Pijakan strategis dan arah mutu SMK Negeri 1 Selayar dalam mencetak lulusan kejuruan yang terampil, berkarakter, dan berdaya saing global.
			</p>
		</Reveal>

		<!-- 1. Visi Banner (Highlight Card Terkemuka) -->
		<Reveal preset="slide-up" delay={100} duration={650} class="mb-8">
			<div class="relative overflow-hidden bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-white shadow-xl border border-blue-800/80">
				<!-- Ambient Glow Elements -->
				<div class="absolute -right-20 -bottom-20 w-72 h-72 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" aria-hidden="true"></div>
				<div class="absolute -left-20 -top-20 w-60 h-60 rounded-full bg-sky-500/15 blur-2xl pointer-events-none" aria-hidden="true"></div>

				<div class="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6 sm:gap-8">
					<div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-lg">
						<IconCompass size={32} stroke={2.5} />
					</div>
					<div class="space-y-2">
						<span class="inline-block text-xs font-bold uppercase tracking-widest text-amber-300">
							{m.vision_tab_vision()} SMK Negeri 1 Selayar
						</span>
						<blockquote class="text-lg sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-snug text-white">
							&ldquo;{visi}&rdquo;
						</blockquote>
					</div>
				</div>
			</div>
		</Reveal>

		<!-- 2. Grid Misi & Tujuan (2 Kolom Seimbang) -->
		<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
			<!-- Misi Sekolah (lg:col-span-7) -->
			<Reveal preset="slide-up" delay={200} duration={650} class="lg:col-span-7 flex">
				<div class="w-full bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 lg:p-9 shadow-xs flex flex-col justify-between">
					<div>
						<div class="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
							<div class="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
								<IconTarget size={22} stroke={2.5} />
							</div>
							<div>
								<h3 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-tight">
									{m.vision_tab_mission()}
								</h3>
								<p class="text-xs text-slate-500 dark:text-slate-400">
									Langkah nyata pencapaian standar mutu pendidikan kejuruan
								</p>
							</div>
						</div>

						<!-- Konten Misi (HTML / OL) -->
						<div class="prose prose-slate dark:prose-invert max-w-none text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed prose-ol:list-decimal prose-ol:pl-5 prose-li:my-2">
							<!-- eslint-disable-next-line svelte/no-at-html-tags -->
							{@html misi}
						</div>
					</div>
				</div>
			</Reveal>

			<!-- Tujuan Sekolah (lg:col-span-5) -->
			<Reveal preset="slide-up" delay={300} duration={650} class="lg:col-span-5 flex">
				<div class="w-full bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 lg:p-9 shadow-xs flex flex-col justify-between">
					<div>
						<div class="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
							<div class="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
								<IconAward size={22} stroke={2.5} />
							</div>
							<div>
								<h3 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-tight">
									{m.vision_tab_goals()}
								</h3>
								<p class="text-xs text-slate-500 dark:text-slate-400">
									Target profil kompetensi dan keberhasilan lulusan
								</p>
							</div>
						</div>

						<!-- Konten Tujuan -->
						<div class="prose prose-slate dark:prose-invert max-w-none text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed space-y-3">
							<!-- eslint-disable-next-line svelte/no-at-html-tags -->
							{@html tujuan}
						</div>
					</div>
				</div>
			</Reveal>
		</div>
	</div>
</section>
