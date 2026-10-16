import { describe, it, expect } from 'vitest';
import { loginSchema } from './auth.js';

describe('loginSchema (Yup)', () => {
	it('should validate valid username and password', async () => {
		const validData = {
			username: 'admin',
			password: 'password123'
		};
		const result = await loginSchema.validate(validData);
		expect(result.username).toBe('admin');
		expect(result.password).toBe('password123');
	});

	it('should validate valid email and password', async () => {
		const validData = {
			username: 'admin@example.com',
			password: 'password123'
		};
		const result = await loginSchema.validate(validData);
		expect(result.username).toBe('admin@example.com');
	});

	it('should fail when username is empty', async () => {
		const invalidData = {
			username: '',
			password: 'password123'
		};
		await expect(loginSchema.validate(invalidData)).rejects.toThrow();
	});

	it('should fail when username is too short', async () => {
		const invalidData = {
			username: 'ab',
			password: 'password123'
		};
		await expect(loginSchema.validate(invalidData)).rejects.toThrow(
			'Username atau Email minimal 3 karakter'
		);
	});

	it('should fail when password is too short', async () => {
		const invalidData = {
			username: 'admin',
			password: '123'
		};
		await expect(loginSchema.validate(invalidData)).rejects.toThrow(
			'Password minimal 6 karakter'
		);
	});
});
