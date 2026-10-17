import 'dotenv/config';
import { eq, or } from 'drizzle-orm';
import { hashPassword } from 'better-auth/crypto';
import * as schema from '../schema.js';
import { createSeedClient, type SeedDb } from './client.js';

export async function seedUser(db: SeedDb): Promise<string> {
	console.log('--- SEEDING ADMIN USER ---');

	const adminEmail = process.env.ADMIN_EMAIL;
	const adminUsername = process.env.ADMIN_USERNAME;
	const adminPassword = process.env.ADMIN_PASSWORD;
	const adminName = process.env.ADMIN_NAME || 'Administrator SMKN 1 Selayar';

	if (!adminEmail || !adminUsername || !adminPassword) {
		throw new Error(
			'Missing admin credentials. Please ensure ADMIN_EMAIL, ADMIN_USERNAME, and ADMIN_PASSWORD are set in .env'
		);
	}

	const hashedPassword = await hashPassword(adminPassword);
	const normalizedUsername = adminUsername.toLowerCase().trim();

	let adminId = '';

	const existingUsers = await db
		.select()
		.from(schema.user)
		.where(
			or(
				eq(schema.user.email, adminEmail.trim()),
				eq(schema.user.username, normalizedUsername)
			)
		)
		.limit(1);

	if (existingUsers.length > 0) {
		const existingUser = existingUsers[0];
		adminId = existingUser.id;
		console.log(`User already exists (id: ${existingUser.id}, email: ${existingUser.email}). Updating credentials...`);

		await db
			.update(schema.user)
			.set({
				name: adminName,
				username: normalizedUsername,
				displayUsername: adminUsername,
				updatedAt: new Date()
			})
			.where(eq(schema.user.id, existingUser.id));

		const existingAccounts = await db
			.select()
			.from(schema.account)
			.where(eq(schema.account.userId, existingUser.id));

		const credentialAccount = existingAccounts.find(
			(acc) => acc.providerId === 'credential'
		);

		if (credentialAccount) {
			await db
				.update(schema.account)
				.set({
					password: hashedPassword,
					updatedAt: new Date()
				})
				.where(eq(schema.account.id, credentialAccount.id));
			console.log(`Password updated for user "${existingUser.email}".`);
		} else {
			await db.insert(schema.account).values({
				id: crypto.randomUUID(),
				accountId: existingUser.id,
				providerId: 'credential',
				userId: existingUser.id,
				password: hashedPassword,
				createdAt: new Date(),
				updatedAt: new Date()
			});
			console.log(`Credential account created for user "${existingUser.email}".`);
		}
	} else {
		adminId = crypto.randomUUID();
		await db.insert(schema.user).values({
			id: adminId,
			name: adminName,
			email: adminEmail.trim(),
			emailVerified: true,
			username: normalizedUsername,
			displayUsername: adminUsername,
			createdAt: new Date(),
			updatedAt: new Date()
		});

		await db.insert(schema.account).values({
			id: crypto.randomUUID(),
			accountId: adminId,
			providerId: 'credential',
			userId: adminId,
			password: hashedPassword,
			createdAt: new Date(),
			updatedAt: new Date()
		});

		console.log(`Admin user created (username: ${adminUsername}, email: ${adminEmail}).`);
	}

	return adminId;
}

if (import.meta.main) {
	const { pool, db } = createSeedClient();
	try {
		await seedUser(db);
		console.log('Admin user seeding completed.');
	} catch (err) {
		console.error('Error seeding user:', err);
		process.exit(1);
	} finally {
		await pool.end();
	}
}
