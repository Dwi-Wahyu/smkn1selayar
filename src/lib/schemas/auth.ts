import * as yup from 'yup';

export const loginSchema = yup.object({
	username: yup
		.string()
		.trim()
		.required('Username atau Email wajib diisi')
		.min(3, 'Username atau Email minimal 3 karakter'),
	password: yup
		.string()
		.required('Password wajib diisi')
		.min(6, 'Password minimal 6 karakter')
});

export type LoginInput = yup.InferType<typeof loginSchema>;
