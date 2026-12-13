import * as yup from 'yup';

export const schoolProfileSchema = yup.object({
	namaSekolah: yup.string().trim().required('Nama sekolah wajib diisi'),
	npsn: yup.string().trim().required('NPSN wajib diisi'),
	statusSekolah: yup.string().trim().required('Status sekolah wajib diisi'),
	akreditasi: yup.string().trim().nullable(),
	nomorSkAkreditasi: yup.string().trim().nullable(),
	tahunBerdiri: yup.string().trim().nullable(),
	sejarah: yup.string().trim().required('Sejarah sekolah wajib diisi'),
	visi: yup.string().trim().required('Visi sekolah wajib diisi'),
	misi: yup.string().trim().required('Misi sekolah wajib diisi'),
	tujuan: yup.string().trim().nullable(),
	namaKepalaSekolah: yup.string().trim().required('Nama kepala sekolah wajib diisi'),
	nipKepalaSekolah: yup.string().trim().nullable(),
	fotoKepalaSekolah: yup.string().trim().nullable(),
	sambutanKepalaSekolah: yup.string().trim().nullable()
});

export const schoolContactsSchema = yup.object({
	alamat: yup.string().trim().required('Alamat jalan wajib diisi'),
	kelurahanDesa: yup.string().trim().nullable(),
	kecamatan: yup.string().trim().nullable(),
	kabupatenKota: yup.string().trim().required('Kabupaten/Kota wajib diisi'),
	provinsi: yup.string().trim().required('Provinsi wajib diisi'),
	kodePos: yup.string().trim().nullable(),
	telepon: yup.string().trim().nullable(),
	whatsapp: yup.string().trim().nullable(),
	email: yup.string().trim().email('Format email tidak valid').required('Email wajib diisi'),
	jamOperasional: yup.string().trim().nullable(),
	latitude: yup
		.string()
		.trim()
		.nullable()
		.test('valid-latitude', 'Latitude harus berupa angka valid antara -90 dan 90', (val) => {
			if (!val || val === '') return true;
			const num = Number(val);
			return !isNaN(num) && num >= -90 && num <= 90;
		}),
	longitude: yup
		.string()
		.trim()
		.nullable()
		.test('valid-longitude', 'Longitude harus berupa angka valid antara -180 dan 180', (val) => {
			if (!val || val === '') return true;
			const num = Number(val);
			return !isNaN(num) && num >= -180 && num <= 180;
		}),
	mapsEmbedUrl: yup.string().trim().nullable(),
	googleMapsUrl: yup.string().trim().nullable(),
	facebookUrl: yup.string().trim().nullable(),
	instagramUrl: yup.string().trim().nullable(),
	youtubeUrl: yup.string().trim().nullable(),
	tiktokUrl: yup.string().trim().nullable()
});

export const newsArticleSchema = yup.object({
	judul: yup.string().trim().required('Judul berita wajib diisi').min(5, 'Judul minimal 5 karakter'),
	slug: yup.string().trim().required('Slug berita wajib diisi'),
	ringkasan: yup.string().trim().nullable(),
	konten: yup.string().trim().required('Konten berita wajib diisi'),
	thumbnail: yup.string().trim().nullable(),
	categoryId: yup.number().nullable(),
	status: yup.string().oneOf(['draft', 'published', 'archived']).default('draft'),
	isFeatured: yup.boolean().default(false)
});

export const studyProgramSchema = yup.object({
	nama: yup.string().trim().required('Nama program keahlian wajib diisi'),
	kode: yup.string().trim().required('Kode jurusan wajib diisi'),
	slug: yup.string().trim().required('Slug jurusan wajib diisi'),
	deskripsiSingkat: yup.string().trim().nullable(),
	deskripsiLengkap: yup.string().trim().required('Deskripsi lengkap kompetensi wajib diisi'),
	prospekKarir: yup.string().trim().nullable(),
	gambarSampul: yup.string().trim().nullable(),
	urutan: yup.number().default(1),
	statusAktif: yup.boolean().default(true)
});

export const partnerSchema = yup.object({
	nama: yup.string().trim().required('Nama instansi/perusahaan mitra wajib diisi'),
	bidangKerjasama: yup.string().trim().required('Bidang kerjasama wajib diisi'),
	deskripsi: yup.string().trim().nullable(),
	logo: yup.string().trim().nullable(),
	websiteUrl: yup.string().trim().nullable(),
	urutan: yup.number().default(1),
	statusAktif: yup.boolean().default(true)
});

export const galleryItemSchema = yup.object({
	judul: yup.string().trim().required('Judul dokumentasi kegiatan wajib diisi'),
	deskripsi: yup.string().trim().nullable(),
	gambarUrl: yup.string().trim().required('Gambar dokumentasi wajib diunggah'),
	kategori: yup.string().required('Kategori kegiatan wajib dipilih'),
	tanggalKegiatan: yup.date().nullable(),
	urutan: yup.number().default(1),
	isFeatured: yup.boolean().default(false)
});

export const teacherSchema = yup.object({
	nama: yup.string().trim().required('Nama lengkap guru wajib diisi'),
	nip: yup.string().trim().nullable(),
	studyProgramId: yup.number().nullable(),
	pangkat: yup.string().trim().nullable(),
	golongan: yup.string().trim().nullable(),
	jabatan: yup.string().trim().nullable()
});

export const studyGroupSummarySchema = yup.object({
	studyProgramId: yup
		.number()
		.typeError('Program keahlian wajib dipilih')
		.required('Program keahlian wajib dipilih')
		.min(1, 'Program keahlian wajib dipilih'),
	tingkat: yup.string().trim().required('Tingkat kelas wajib diisi'),
	jumlahRombel: yup
		.number()
		.typeError('Jumlah rombel harus berupa angka')
		.integer('Jumlah rombel harus berupa bilangan bulat')
		.min(0, 'Jumlah rombel minimal 0')
		.required('Jumlah rombel wajib diisi'),
	jumlahMurid: yup
		.number()
		.typeError('Jumlah murid harus berupa angka')
		.integer('Jumlah murid harus berupa bilangan bulat')
		.min(0, 'Jumlah murid minimal 0')
		.required('Jumlah murid wajib diisi'),
	tahunAjaran: yup.string().trim().nullable()
});