import 'dotenv/config';
import { createSeedClient } from './client.js';
import { teachers, studyGroupSummaries } from '../schema.js';
import type { MySql2Database } from 'drizzle-orm/mysql2';
import type * as schema from '../schema.js';

export async function cleanRombonganBelajar(db: MySql2Database<typeof schema>) {
	console.log('-> Membersihkan data seeded sebelumnya (teachers & study_group_summaries)...');
	await db.delete(studyGroupSummaries);
	await db.delete(teachers);
	console.log('   Berhasil membersihkan data guru dan rombongan belajar.');
}

if (import.meta.main || process.argv[1]?.endsWith('clean-rombongan-belajar.ts')) {
	const { pool, db } = createSeedClient();
	try {
		await cleanRombonganBelajar(db);
		console.log('=== Pembersihan data seeded selesai ===');
	} catch (err) {
		console.error('Error saat membersihkan data seeded:', err);
		process.exit(1);
	} finally {
		await pool.end();
	}
}
