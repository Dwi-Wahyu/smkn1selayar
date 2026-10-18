import { json, type RequestHandler } from '@sveltejs/kit';
import { db } from '#lib/server/db/index.js';
import { partners } from '#lib/server/db/schema.js';
import { eq, asc, and, like, or } from 'drizzle-orm';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const searchQuery = url.searchParams.get('q');
		const conditions = [eq(partners.statusAktif, true)];

		if (searchQuery && searchQuery.trim()) {
			const term = `%${searchQuery.trim()}%`;
			conditions.push(
				or(
					like(partners.nama, term),
					like(partners.bidangKerjasama, term),
					like(partners.deskripsi, term)
				)!
			);
		}

		const items = await db
			.select({
				id: partners.id,
				nama: partners.nama,
				bidangKerjasama: partners.bidangKerjasama,
				deskripsi: partners.deskripsi,
				logo: partners.logo,
				websiteUrl: partners.websiteUrl,
				urutan: partners.urutan,
				statusAktif: partners.statusAktif
			})
			.from(partners)
			.where(and(...conditions))
			.orderBy(asc(partners.urutan));

		return json({
			success: true,
			partners: items
		});
	} catch (err: any) {
		console.error('Error fetching partners via API:', err);
		return json(
			{
				success: false,
				message: 'Terjadi kesalahan saat mengambil data mitra industri',
				partners: []
			},
			{ status: 500 }
		);
	}
};
