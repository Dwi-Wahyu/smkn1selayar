import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types.js';
import { auth } from '#lib/server/auth.js';
import { db } from '#lib/server/db/index.js';
import { user } from '#lib/server/db/schema.js';
import { eq } from 'drizzle-orm';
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

		let existingUser: { id: string } | undefined;
		try {
			const isEmail = username.includes('@');
			const foundUsers = await db
				.select({ id: user.id })
				.from(user)
				.where(isEmail ? eq(user.email, username) : eq(user.username, username))
				.limit(1);
			existingUser = foundUsers[0];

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
				if (existingUser) {
					return fail(400, {
						errors: {
							password: 'Password yang Anda masukkan salah.'
						},
						values: { username }
					});
				}

				return fail(400, {
					errors: {
						username: 'Username atau email tidak terdaftar.'
					},
					values: { username }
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
