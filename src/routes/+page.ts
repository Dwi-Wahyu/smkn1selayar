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

export interface PublicStudent {
	id: number;
	nama: string;
	studyProgramId: number;
	programNama: string | null;
	programKode: string | null;
	kelas: string;
	jenisKelamin: 'L' | 'P';
	tahunAjaran: string | null;
}

export interface LandingRombelData {
	teachers: PublicTeacher[];
	students: PublicStudent[];
}

export const load: PageLoad = ({ data, fetch }) => {
	const rombelPromise: Promise<LandingRombelData> = fetch('/api/rombongan-belajar?mode=landing')
		.then(async (res) => {
			if (!res.ok) throw new Error('Gagal memuat data rombongan belajar');
			return (await res.json()) as LandingRombelData;
		})
		.catch(() => ({ teachers: [], students: [] }));

	return {
		...data,
		rombelPromise
	};
};
