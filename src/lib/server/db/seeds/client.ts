import 'dotenv/config';
import mysql from 'mysql2/promise';
import { drizzle } from 'drizzle-orm/mysql2';
import type { MySql2Database } from 'drizzle-orm/mysql2';
import * as schema from '../schema.js';

export type SeedDb = MySql2Database<typeof schema>;

export function createSeedClient() {
	const databaseUrl = process.env.DATABASE_URL;
	if (!databaseUrl) {
		console.error('DATABASE_URL is not set in environment.');
		process.exit(1);
	}

	const pool = mysql.createPool(databaseUrl);
	const db: SeedDb = drizzle(pool, { schema, mode: 'default' });

	return { pool, db };
}
