import type { PageLoad } from './$types.js';

export interface PublicTeacher {
	id: number;
	nama: string;
	nip: string | null;
	studyProgramId: number | null;
	programNama: string | null;
	programKode: string | null;
	pangkat: string | null;
	golongan: string | null;
	jabatan: string | null;
}

export interface PublicRombelSummary {
	id: number;
	studyProgramId: number;
	programNama: string | null;
	programKode: string | null;
	tingkat: string;
	jumlahRombel: number;
	jumlahMurid: number;
	tahunAjaran: string | null;
}

export interface LandingRombelData {
	teachers: PublicTeacher[];
	rombelSummaries: PublicRombelSummary[];
}

export const load: PageLoad = ({ data, fetch }) => {
	const rombelPromise: Promise<LandingRombelData> = fetch('/api/rombongan-belajar?mode=landing')
		.then(async (res) => {
			if (!res.ok) throw new Error('Gagal memuat data master');
			return (await res.json()) as LandingRombelData;
		})
		.catch(() => ({ teachers: [], rombelSummaries: [] }));

	return {
		...data,
		rombelPromise
	};
};
