import type { PageLoad } from './$types.js';
import { PAGE_LIMIT_OPTIONS } from '#lib/utils/rombongan-belajar.js';
import type { PublicTeacher, PublicRombelSummary } from '../+page.js';

export interface PaginatedRombelData {
	tab: 'guru' | 'rombel';
	page: number;
	limit: number;
	total: number;
	totalPages: number;
	teachers: PublicTeacher[];
	rombelSummaries: PublicRombelSummary[];
}

export const load: PageLoad = ({ data, url, fetch }) => {
	const rawTab = url.searchParams.get('tab');
	const tab = rawTab === 'rombel' || rawTab === 'murid' ? 'rombel' : 'guru';
	const search = (url.searchParams.get('q') ?? '').trim();
	const programFilter = (url.searchParams.get('program') ?? '').trim();
	const rawLimit = Number(url.searchParams.get('limit') ?? 10);
	const limit = PAGE_LIMIT_OPTIONS.includes(rawLimit as (typeof PAGE_LIMIT_OPTIONS)[number])
		? rawLimit
		: 10;
	const rawPage = Number(url.searchParams.get('page') ?? 1);
	const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

	const params = new URLSearchParams();
	params.set('tab', tab);
	if (search) params.set('q', search);
	if (programFilter) params.set('program', programFilter);
	params.set('limit', String(limit));
	params.set('page', String(page));

	const rombelPromise: Promise<PaginatedRombelData> = fetch(
		`/api/rombongan-belajar?${params.toString()}`
	).then(async (res) => {
		if (!res.ok) throw new Error('Gagal memuat data master');
		return (await res.json()) as PaginatedRombelData;
	});

	return {
		...data,
		tab,
		search,
		programFilter,
		page,
		limit,
		rombelPromise
	};
};
