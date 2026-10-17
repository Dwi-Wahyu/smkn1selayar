import type { HandleClientError } from '@sveltejs/kit/hooks';

export const handleError: HandleClientError = async ({ error, event, kind }) => {
	const errorId = crypto.randomUUID();

	console.error(`[Client Error ${errorId}] (${kind}) at ${event.url.pathname}:`, error);

	let safeMessage = 'Terjadi gangguan tak terduga pada peramban Anda.';
	if (kind === 'framework') {
		const status = (error as { status?: number }).status;
		if (status === 404) {
			safeMessage = 'Halaman yang Anda tuju tidak ditemukan.';
		} else if (status === 403) {
			safeMessage = 'Akses ditolak. Anda tidak memiliki izin untuk halaman ini.';
		} else {
			safeMessage = (error as { message?: string }).message || safeMessage;
		}
	} else if (kind === 'app' && error && typeof error === 'object' && 'message' in error) {
		safeMessage = (error as { message: string }).message;
	}

	return {
		message: safeMessage,
		errorId
	};
};
