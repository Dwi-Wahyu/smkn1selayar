import type { PageLoad } from './$types.js';

export const load: PageLoad = async ({ fetch, data }) => {
	const fetchPrograms = async () => {
		const res = await fetch('/api/program-keahlian');
		if (!res.ok) {
			throw new Error('Gagal memuat data program keahlian dari server');
		}
		const json = await res.json();
		return json.programs || [];
	};

	return {
		...data,
		programsPromise: fetchPrograms()
	};
};
