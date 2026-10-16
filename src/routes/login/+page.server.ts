import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types.js';
import { auth } from '#lib/server/auth.js';
import { loginSchema } from '#lib/schemas/auth.js';
import { APIError } from 'better-auth/api';
import type { ValidationError } from 'yup';

export const load: PageServerLoad = (event) => {
	if (event.locals.user) {
		return redirect(302, '/admin');
	}
	return {};
};

export const actions: Actions = {
	default: async (event) => {
		const formData = await event.request.formData();
		const username = (formData.get('username')?.toString() ?? '').trim();
		const password = formData.get('password')?.toString() ?? '';

		// Validate using Yup schema
		try {
			await loginSchema.validate({ username, password }, { abortEarly: false });
		} catch (validationErr) {
			const err = validationErr as ValidationError;
			const fieldErrors: Record<string, string> = {};
			if (err.inner && err.inner.length > 0) {
				for (const issue of err.inner) {
					if (issue.path && !fieldErrors[issue.path]) {
						fieldErrors[issue.path] = issue.message;
					}
				}
			} else if (err.path) {
				fieldErrors[err.path] = err.message;
			}

			return fail(400, {
				errors: fieldErrors,
				values: { username },
				message: 'Harap periksa kembali input Anda.'
			});
		}

		try {
			const isEmail = username.includes('@');
			if (isEmail) {
				await auth.api.signInEmail({
					body: {
						email: username,
						password,
						callbackURL: '/admin'
					}
				});
			} else {
				await auth.api.signInUsername({
					body: {
						username,
						password,
						callbackURL: '/admin'
					}
				});
			}
		} catch (error) {
			if (error instanceof APIError) {
				return fail(400, {
					errors: {
						username: 'Username atau password tidak sesuai',
						password: 'Username atau password tidak sesuai'
					},
					values: { username },
					message: error.message || 'Kredensial login tidak valid.'
				});
			}

			return fail(500, {
				errors: {},
				values: { username },
				message: 'Terjadi kesalahan pada sistem saat login.'
			});
		}

		return redirect(302, '/admin');
	}
};
