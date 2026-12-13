# Spesifikasi Teknologi Pengembangan Sistem

Dokumen ini berisi rangkuman bahasa pemrograman, *framework*, basis data, dan *tools* yang digunakan dalam pengembangan sistem informasi website sekolah (`smk5selayar`) sebagai bahan penyusunan skripsi.

## 1. Bahasa Pemrograman dan Runtime
* **TypeScript (`^6.0.3`):** Digunakan sebagai bahasa pemrograman utama pada sisi *client* maupun *server* dengan konfigurasi *strict mode* aktif (`"strict": true` pada `tsconfig.json`), dipadukan dengan HTML, CSS, dan sintaks komponen Svelte.
* **Bun (`1.4.0`):** Digunakan sebagai *package manager* (`bun.lock`) sekaligus *JavaScript runtime* untuk menjalankan skrip pengelolaan basis data (*seeding*) dan menjalankan aplikasi hasil *build*.
* **Node.js (`v22.23.2` / `@types/node` `^22`):** Lingkungan *runtime* yang didukung oleh adapter server SvelteKit (`@sveltejs/adapter-node`).

## 2. Framework Web, UI, dan Styling
* **SvelteKit (`@sveltejs/kit` `^3.0.0`):** *Full-stack web framework* yang menangani *routing*, *server-side rendering* (SSR), *endpoint* API, dan pemrosesan data di sisi *server* maupun *client*. Menggunakan `@sveltejs/adapter-node` (`^6.0.0`) untuk *build* aplikasi berbasis server.
* **Svelte (`^5.57.1`):** *Framework* antarmuka pengguna (UI) versi 5 yang dijalankan dengan mode *Runes* aktif (`runes: true` pada `vite.config.ts`) untuk pengelolaan *state* dan reaktivitas komponen.
* **Tailwind CSS (`^4.3.0`):** *Utility-first CSS framework* versi 4 yang terintegrasi melalui `@tailwindcss/vite` (`^4.3.0`), dilengkapi plugin `@tailwindcss/forms` (`^0.5.11`) untuk penataan elemen formulir dan `@tailwindcss/typography` (`^0.5.19`) untuk tipografi konten artikel/berita.
* **Vite (`^8.3.0`):** *Build tool* dan *development server* yang digunakan bersama `@sveltejs/vite-plugin-svelte` (`^7.2.0`).

## 3. Basis Data (Database) dan ORM
* **MySQL / MariaDB (`10.3.39-MariaDB`):** Sistem Manajemen Basis Data Relasional (RDBMS) yang digunakan sebagai penyimpanan data utama aplikasi. Pada server produksi, perangkat lunak basis data yang berjalan adalah **MariaDB versi 10.3.39** (`mysql Ver 15.1 Distrib 10.3.39-MariaDB` untuk `debian-linux-gnu` x86_64) yang kompatibel penuh dengan protokol MySQL. Koneksi dari aplikasi ke basis data menggunakan *driver* `mysql2` (`^3.22.4`) dengan metode *connection pool* (`mysql2/promise`).
* **Drizzle ORM (`^0.45.2`):** *Object-Relational Mapping* (ORM) berbasis TypeScript untuk mendefinisikan struktur tabel relasional dan melakukan kueri basis data secara *type-safe*.
* **Drizzle Kit (`^0.31.10`):** *Tool* pendamping Drizzle ORM untuk pembuatan file migrasi (`drizzle-kit generate`), penerapan perubahan skema ke basis data (`drizzle-kit migrate` / `drizzle-kit push`), serta inspeksi data melalui Drizzle Studio (`drizzle-kit studio`).

## 4. Autentikasi, Validasi, dan Library Pendukung
* **Better Auth (`^1.6.24`):** *Library* autentikasi untuk pengelolaan login, sesi pengguna, dan otorisasi akses admin.
* **Yup (`^1.7.1`):** *Library* validasi skema data untuk memastikan keabsahan masukan formulir dan data aplikasi.
* **Tiptap (`^3.31.4`):** *Rich-text editor* (`@tiptap/core`, `@tiptap/starter-kit`, `@tiptap/extension-bubble-menu`, `@tiptap/pm`) yang digunakan untuk penyuntingan konten teks terformat seperti berita atau artikel.
* **Tabler Icons (`@tabler/icons-svelte` `^3.49.0`):** Kumpulan ikon antarmuka berbentuk komponen Svelte.
* **Sharp (`^0.35.5`) dan `@sveltejs/enhanced-img` (`^1.0.0`):** *Tools* untuk pemrosesan dan optimasi gambar aset agar ukuran berkas lebih efisien saat dimuat oleh pengguna.
* **SheetJS / `xlsx` (`^0.18.5`):** *Library* untuk membaca dan memproses berkas *spreadsheet* (`.xlsx`), seperti data guru dan rombongan belajar.
* **MDsveX (`^0.12.7`):** *Preprocessor* Markdown untuk Svelte (`.svx` dan `.md`).

## 5. Pengujian (Testing) dan Pemeriksaan Kode
* **Vitest (`^4.1.8`):** *Framework* pengujian untuk menjalankan *unit test* pada sisi *server* (lingkungan Node) dan pengujian komponen pada sisi *client*.
* **Playwright (`^1.60.0`):** Digunakan bersama `@vitest/browser-playwright` (`^4.1.8`) dan `vitest-browser-svelte` (`^2.1.1`) untuk menjalankan pengujian komponen Svelte secara langsung di peramban Chromium (*headless browser*).
* **k6:** *Tool* pengujian performa dan beban (*load testing*) yang dikonfigurasi pada skrip `tests/k6/performance-efficiency.js`.
* **svelte-check (`^4.6.0`):** *Tool* untuk memeriksa kebenaran tipe TypeScript serta validitas sintaks komponen Svelte.
* **Faker.js (`@faker-js/faker` `^10.6.0`):** *Library* untuk membangkitkan data acak (*dummy data*) pada proses *seeding* basis data.

## 6. Deployment dan Process Manager
* **systemd:** *Process manager* dan *service manager* bawaan sistem operasi Linux yang digunakan langsung untuk menjalankan, memantau, dan me-*restart* layanan aplikasi produksi.