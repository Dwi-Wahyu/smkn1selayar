<script lang="ts">
	import type { PageServerData } from './$types.js';
	import {
		Card,
		CardHeader,
		CardTitle,
		CardDescription,
		CardContent,
		Badge
	} from '#lib/components/index.js';
	import {
		IconNews,
		IconCertificate,
		IconBuildingCommunity,
		IconPhoto,
		IconShieldCheck,
		IconPlus,
		IconSchool,
		IconPhoneCall,
		IconEye,
		IconEdit,
		IconArrowRight
	} from '@tabler/icons-svelte';

	let { data }: { data: PageServerData } = $props();
</script>

<div class="space-y-6">
	<!-- Top Session Welcome Banner -->
	<div class="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg shadow-blue-500/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
		<div>
			<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold mb-2">
				<IconShieldCheck size={16} />
				<span>Panel Administratif Resmi &bull; SMKN 5 Selayar</span>
			</div>
			<h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">
				Selamat Datang, {data.user.name}!
			</h1>
			<p class="text-blue-100 text-sm mt-1 max-w-xl">
				Kelola profil resmi sekolah, warta kegiatan taruna, program keahlian kejuruan, dan kemitraan industri dari satu pusat kendali.
			</p>
		</div>

		<!-- Quick Action Shortctus -->
		<div class="flex flex-wrap items-center gap-2">
			<a
				href="/admin/berita/tambah"
				class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-blue-700 font-bold text-xs hover:bg-blue-50 transition-colors shadow-sm"
			>
				<IconPlus size={16} stroke={2.5} />
				<span>Tulis Berita</span>
			</a>
			<a
				href="/admin/program-keahlian/tambah"
				class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white font-semibold text-xs transition-colors backdrop-blur-sm"
			>
				<IconPlus size={16} stroke={2.5} />
				<span>Tambah Jurusan</span>
			</a>
		</div>
	</div>

	<!-- 4 Key Metrics Cards -->
	<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
		<!-- Total Berita -->
		<Card>
			<CardHeader class="flex-row items-center justify-between pb-2 space-y-0">
				<CardTitle class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
					Warta & Berita
				</CardTitle>
				<div class="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
					<IconNews size={20} stroke={2} />
				</div>
			</CardHeader>
			<CardContent>
				<div class="text-3xl font-extrabold text-gray-900 dark:text-white">
					{data.metrics.totalArticles}
				</div>
				<div class="flex items-center gap-2 mt-2 text-xs">
					<span class="text-emerald-600 font-semibold">{data.metrics.publishedArticles} Tayang</span>
					<span class="text-gray-300 dark:text-gray-600">&bull;</span>
					<span class="text-amber-600 font-semibold">{data.metrics.draftArticles} Draft</span>
				</div>
			</CardContent>
		</Card>

		<!-- Program Keahlian -->
		<Card>
			<CardHeader class="flex-row items-center justify-between pb-2 space-y-0">
				<CardTitle class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
					Program Keahlian
				</CardTitle>
				<div class="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
					<IconCertificate size={20} stroke={2} />
				</div>
			</CardHeader>
			<CardContent>
				<div class="text-3xl font-extrabold text-gray-900 dark:text-white">
					{data.metrics.totalPrograms}
				</div>
				<p class="text-xs text-gray-500 dark:text-gray-400 mt-2">
					Kompetensi Kemaritiman & TIK
				</p>
			</CardContent>
		</Card>

		<!-- Mitra DU/DI -->
		<Card>
			<CardHeader class="flex-row items-center justify-between pb-2 space-y-0">
				<CardTitle class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
					Mitra Industri
				</CardTitle>
				<div class="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
					<IconBuildingCommunity size={20} stroke={2} />
				</div>
			</CardHeader>
			<CardContent>
				<div class="text-3xl font-extrabold text-gray-900 dark:text-white">
					{data.metrics.totalPartners}
				</div>
				<p class="text-xs text-gray-500 dark:text-gray-400 mt-2">
					Mitra PKL & Kerjasama Vokasi
				</p>
			</CardContent>
		</Card>

		<!-- Galeri Kegiatan -->
		<Card>
			<CardHeader class="flex-row items-center justify-between pb-2 space-y-0">
				<CardTitle class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
					Galeri Foto
				</CardTitle>
				<div class="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
					<IconPhoto size={20} stroke={2} />
				</div>
			</CardHeader>
			<CardContent>
				<div class="text-3xl font-extrabold text-gray-900 dark:text-white">
					{data.metrics.totalGallery}
				</div>
				<p class="text-xs text-gray-500 dark:text-gray-400 mt-2">
					Dokumentasi Momen Sekolah
				</p>
			</CardContent>
		</Card>
	</div>

	<!-- Status Modul Singleton & Shortcuts -->
	<div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
		<!-- Profil Sekolah Status -->
		<div class="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-200/80 dark:border-gray-700/80 flex items-center justify-between gap-4">
			<div class="flex items-center gap-3">
				<div class="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
					<IconSchool size={22} />
				</div>
				<div>
					<h3 class="font-bold text-sm text-gray-900 dark:text-white">Profil & Identitas Sekolah</h3>
					<div class="flex items-center gap-2 mt-0.5">
						{#if data.metrics.hasProfile}
							<Badge variant="success">Terkonfigurasi</Badge>
						{:else}
							<Badge variant="warning">Belum Diisi</Badge>
						{/if}
						<span class="text-xs text-gray-400">Visi, Misi, Sejarah, Sambutan Kepsek</span>
					</div>
				</div>
			</div>
			<a
				href="/admin/profil"
				class="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors inline-flex items-center gap-1"
			>
				<span>Kelola</span>
				<IconArrowRight size={14} />
			</a>
		</div>

		<!-- Kontak Sekolah Status -->
		<div class="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-200/80 dark:border-gray-700/80 flex items-center justify-between gap-4">
			<div class="flex items-center gap-3">
				<div class="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
					<IconPhoneCall size={22} />
				</div>
				<div>
					<h3 class="font-bold text-sm text-gray-900 dark:text-white">Kontak & Peta Digital</h3>
					<div class="flex items-center gap-2 mt-0.5">
						{#if data.metrics.hasContact}
							<Badge variant="success">Terkonfigurasi</Badge>
						{:else}
							<Badge variant="warning">Belum Diisi</Badge>
						{/if}
						<span class="text-xs text-gray-400">Alamat, WhatsApp, Maps, Sosmed</span>
					</div>
				</div>
			</div>
			<a
				href="/admin/kontak"
				class="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors inline-flex items-center gap-1"
			>
				<span>Kelola</span>
				<IconArrowRight size={14} />
			</a>
		</div>
	</div>

	<!-- Recent Articles Table -->
	<Card>
		<CardHeader class="flex-row items-center justify-between pb-3">
			<div>
				<CardTitle>Warta & Berita Terbaru</CardTitle>
				<CardDescription>5 artikel terakhir yang dipublikasikan atau disimpan di draf.</CardDescription>
			</div>
			<a
				href="/admin/berita"
				class="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
			>
				<span>Lihat Semua Berita</span>
				<IconArrowRight size={14} />
			</a>
		</CardHeader>
		<CardContent>
			{#if data.recentArticles.length === 0}
				<p class="text-xs text-gray-500 py-4 text-center">Belum ada berita yang diterbitkan.</p>
			{:else}
				<div class="overflow-x-auto">
					<table class="w-full text-left text-sm">
						<thead class="bg-gray-50 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 uppercase text-xs">
							<tr>
								<th class="px-4 py-2.5 rounded-l-lg">Judul Berita</th>
								<th class="px-4 py-2.5">Kategori</th>
								<th class="px-4 py-2.5">Status</th>
								<th class="px-4 py-2.5 text-center">Dilihat</th>
								<th class="px-4 py-2.5 rounded-r-lg text-right">Aksi</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-gray-100 dark:divide-gray-800">
							{#each data.recentArticles as art (art.id)}
								<tr class="hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition-colors">
									<td class="px-4 py-3 font-medium text-gray-900 dark:text-white">
										<a
											href="/admin/berita/{art.id}/edit"
											class="hover:text-blue-600 line-clamp-1 transition-colors"
										>
											{art.judul}
										</a>
										<span class="text-[11px] text-gray-400 font-mono">
											{new Date(art.createdAt).toLocaleDateString('id-ID')}
										</span>
									</td>
									<td class="px-4 py-3 text-xs">
										{#if art.categoryName}
											<Badge variant="purple">{art.categoryName}</Badge>
										{:else}
											<span class="text-gray-400">-</span>
										{/if}
									</td>
									<td class="px-4 py-3">
										{#if art.status === 'published'}
											<Badge variant="success">Published</Badge>
										{:else if art.status === 'draft'}
											<Badge variant="warning">Draft</Badge>
										{:else}
											<Badge variant="default">Archived</Badge>
										{/if}
									</td>
									<td class="px-4 py-3 text-center text-xs font-mono text-gray-500">
										<span class="inline-flex items-center gap-1">
											<IconEye size={13} />
											{art.viewsCount}
										</span>
									</td>
									<td class="px-4 py-3 text-right">
										<a
											href="/admin/berita/{art.id}/edit"
											class="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 inline-flex transition-colors"
											title="Sunting"
										>
											<IconEdit size={16} />
										</a>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</CardContent>
	</Card>
</div>
