import { building } from '$app/env';
import { auth } from '#lib/server/auth.ts';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { redirect } from '@sveltejs/kit';
import { type Handle, sequence } from '@sveltejs/kit/hooks';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';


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

export const handle: Handle = sequence(handleParaglide, handleBetterAuth, handleCacheHeaders);
