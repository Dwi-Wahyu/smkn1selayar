export type JenisKelamin = 'L' | 'P';

export const JENIS_KELAMIN_LABELS: Record<JenisKelamin, string> = {
	L: 'Laki-laki',
	P: 'Perempuan'
};

export const JENIS_KELAMIN_OPTIONS: Array<{ value: JenisKelamin; label: string }> = [
	{ value: 'L', label: 'Laki-laki' },
	{ value: 'P', label: 'Perempuan' }
];

export function formatJenisKelamin(kode: string | null | undefined): string {
	if (kode === 'L') return JENIS_KELAMIN_LABELS.L;
	if (kode === 'P') return JENIS_KELAMIN_LABELS.P;
	return '-';
}

export function parseJenisKelamin(input: unknown): JenisKelamin | null {
	const raw = String(input ?? '')
		.trim()
		.toLowerCase();
	if (raw === 'l' || raw === 'laki-laki' || raw === 'laki laki' || raw === 'pria') {
		return 'L';
	}
	if (raw === 'p' || raw === 'perempuan' || raw === 'wanita') {
		return 'P';
	}
	return null;
}

export const PAGE_LIMIT_OPTIONS = [10, 25, 50, 100] as const;
