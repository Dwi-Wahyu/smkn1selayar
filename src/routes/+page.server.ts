import { db } from '#lib/server/db/index.js';
import {
	schoolProfile,
	schoolContacts,
	newsArticles,
	newsCategories,
	studyPrograms,
	galleryItems,
	partners
} from '#lib/server/db/schema.js';
import { eq, desc, asc } from 'drizzle-orm';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async () => {
	try {
		// 1. Ambil Profil Sekolah
		const profileList = await db.select().from(schoolProfile).limit(1);
		const profile = profileList[0] || null;

		// 2. Ambil Kontak Sekolah
		const contactsList = await db.select().from(schoolContacts).limit(1);
		const contacts = contactsList[0] || null;

		// 3. Ambil Berita & Pengumuman yang Terpublikasi
		const newsList = await db
			.select({
				id: newsArticles.id,
				judul: newsArticles.judul,
				slug: newsArticles.slug,
				ringkasan: newsArticles.ringkasan,
				konten: newsArticles.konten,
				thumbnail: newsArticles.thumbnail,
				isFeatured: newsArticles.isFeatured,
				viewsCount: newsArticles.viewsCount,
				publishedAt: newsArticles.publishedAt,
				categoryId: newsArticles.categoryId,
				kategoriNama: newsCategories.nama,
				kategoriSlug: newsCategories.slug
			})
			.from(newsArticles)
			.leftJoin(newsCategories, eq(newsArticles.categoryId, newsCategories.id))
			.where(eq(newsArticles.status, 'published'))
			.orderBy(desc(newsArticles.isFeatured), desc(newsArticles.publishedAt));

		// 4. Ambil Kategori Berita
		const categoriesList = await db.select().from(newsCategories).orderBy(asc(newsCategories.nama));

		// 5. Ambil Program Keahlian Aktif
		const programsList = await db
			.select()
			.from(studyPrograms)
			.where(eq(studyPrograms.statusAktif, true))
			.orderBy(asc(studyPrograms.urutan));

		// 6. Ambil Galeri Dokumentasi Sekolah
		const galleryList = await db
			.select()
			.from(galleryItems)
			.orderBy(asc(galleryItems.urutan), desc(galleryItems.id));

		// 7. Ambil Mitra DU/DI Aktif
		const partnersList = await db
			.select()
			.from(partners)
			.where(eq(partners.statusAktif, true))
			.orderBy(asc(partners.urutan));

		return {
			profile,
			contacts,
			news: newsList,
			categories: categoriesList,
			programs: programsList,
			gallery: galleryList,
			partners: partnersList
		};
	} catch (error) {
		console.error('Error saat memuat data landing page dari database:', error);

		return {
			profile: null,
			contacts: null,
			news: [],
			categories: [],
			programs: [],
			gallery: [],
			partners: []
		};
	}
};
