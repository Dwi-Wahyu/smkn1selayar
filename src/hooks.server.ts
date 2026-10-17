import { building } from '$app/env';
import { auth } from '#lib/server/auth.ts';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { redirect } from '@sveltejs/kit';
import { type Handle, type HandleServerError, sequence } from '@sveltejs/kit/hooks';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';
import fs from 'node:fs/promises';
import path from 'node:path';

const UPLOAD_MIME_TYPES: Record<string, string> = {
	'.webp': 'image/webp',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.png': 'image/png',
	'.avif': 'image/avif',
	'.svg': 'image/svg+xml',
	'.pdf': 'application/pdf'
};

const UPLOADS_ROOT = path.resolve('static', 'uploads');

const handleDynamicUploads: Handle = async ({ event, resolve }) => {
	const { pathname } = event.url;

	if (
		(event.request.method === 'GET' || event.request.method === 'HEAD') &&
		pathname.startsWith('/uploads/')
	) {
		const relativePath = decodeURIComponent(pathname.slice('/uploads/'.length));
		const resolvedPath = path.resolve(UPLOADS_ROOT, relativePath);

		if (resolvedPath.startsWith(UPLOADS_ROOT + path.sep)) {
			try {
				const stat = await fs.stat(resolvedPath);
				if (stat.isFile()) {
					const ext = path.extname(resolvedPath).toLowerCase();
					const contentType = UPLOAD_MIME_TYPES[ext] || 'application/octet-stream';
					const buffer = event.request.method === 'HEAD' ? null : await fs.readFile(resolvedPath);

					return new Response(buffer, {
						status: 200,
						headers: {
							'content-type': contentType,
							'content-length': stat.size.toString(),
							'cache-control': 'public, max-age=604800, stale-while-revalidate=86400'
						}
					});
				}
			} catch {
				// Lanjutkan ke resolver standar jika berkas tidak ditemukan di static/uploads
			}
		}
	}

	return resolve(event);
};

const handleParaglide: Handle = ({ event, resolve }) => paraglideMiddleware(event.request, ({ request, locale }) => {
	return resolve({ ...event, request }, {
		transformPageChunk: ({ html }) => html.replace('%paraglide.lang%', locale).replace('%paraglide.dir%', getTextDirection(locale))
	});
});

const handleBetterAuth: Handle = async ({ event, resolve }) => {
	const session = await auth.api.getSession({ headers: event.request.headers });

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}

	if (event.url.pathname.startsWith('/admin') && !event.locals.user) {
		return redirect(302, '/login');
	}

	return svelteKitHandler({ event, resolve, auth, building });
};

const handleCacheHeaders: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	const pathname = event.url.pathname;

	if (
		pathname.startsWith('/uploads/') ||
		/\.(webp|jpg|jpeg|png|svg|ico|woff2?)$/i.test(pathname)
	) {
		if (!response.headers.has('cache-control')) {
			response.headers.set('cache-control', 'public, max-age=604800, stale-while-revalidate=86400');
		}
	}

	return response;
};

export const handle: Handle = sequence(
	handleDynamicUploads,
	handleParaglide,
	handleBetterAuth,
	handleCacheHeaders
);

export const handleError: HandleServerError = async ({ error, event, kind }) => {
	const errorId = crypto.randomUUID();

	console.error(`[Server Error ${errorId}] (${kind}) ${event.request.method} ${event.url.pathname}:`, error);

	let safeMessage = 'Terjadi kendala pada server saat memproses permintaan Anda.';
	if (kind === 'framework' || kind === 'validation') {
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
