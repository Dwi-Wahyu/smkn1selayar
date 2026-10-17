# Panduan Pengujian Performance Efficiency (Efisiensi Kinerja) dengan k6

Pengujian ini dirancang untuk mengevaluasi karakteristik **Performance Efficiency (Efisiensi Kinerja)** sesuai standar **ISO/IEC 25010** pada sistem Website Profil Sekolah dengan skenario beban lalu lintas normal (*normal traffic*).

---

## 1. Karakteristik ISO/IEC 25010 yang Diuji

| Sub-Karakteristik | Definisi & Parameter k6 | Standar Kelayakan (Threshold) |
| :--- | :--- | :--- |
| **Time Behaviour** *(Perilaku Waktu)* | Waktu tanggap (*response time*) dan latensi sistem saat memproses permintaan pengguna. <br>• Metrik: `http_req_duration`, `p(90)`, `p(95)`, `avg` | • 95% request (P95) < **800 ms**<br>• 90% request (P90) < **500 ms**<br>• Rata-rata < **400 ms** |
| **Resource Utilisation** *(Pemanfaatan Sumber Daya)* | Pemanfaatan sumber daya jaringan dan throughput permintaan per detik. <br>• Metrik: `http_reqs` (req/s), `data_received`, `data_sent` | • Throughput stabil tanpa *bottleneck* paket data. |
| **Capacity** *(Kapasitas)* | Kemampuan sistem melayani jumlah pengguna simultan dalam batas operasional normal sekolah. <br>• Metrik: `http_req_failed`, `vus`, `checks` | • Kegagalan request (`http_req_failed`) < **1%**<br>• Tingkat sukses `checks` > **99%** |

---

## 2. Profil Skenario Beban (Normal Traffic)

Beban normal dirancang berdasarkan pola kunjungan harian website sekolah (calon siswa, orang tua, siswa, guru, dinas terkait):

- **Tahap 1 (Ramp-up)**: 0 $\rightarrow$ 10 Virtual Users (VU) selama 30 detik.
- **Tahap 2 (Steady State)**: 20 VU bertahan selama 1 menit 30 detik (aktivitas harian wajar).
- **Tahap 3 (Peak Normal)**: 30 VU selama 1 menit (puncak kunjungan saat jam istirahat / rilis berita baru).
- **Tahap 4 (Ramp-down)**: 30 $\rightarrow$ 0 VU selama 30 detik (penurunan beban bertahap).
- **Think Time**: 1 - 3 detik jeda antarmuka (mensimulasikan perilaku manusia membaca konten).

### Alur Endpoint yang Diuji
1. `GET /` — Halaman Beranda (Profil, Visi Misi, Sambutan, Jurusan, Mitra, Galeri).
2. `GET /berita` — Arsip daftar berita & kategori.
3. `GET /api/berita?...` — API pencarian dinamis (misal: keyword PPDB atau filter kategori).
4. `GET /berita/:slug` — Halaman detail artikel berita lengkap.
5. `GET /login` — Akses ke portal login admin/guru.

---

## 3. Cara Menjalankan Pengujian

### Prasyarat
Pastikan aplikasi sudah berjalan (baik di lingkungan lokal development, preview, maupun server production/staging).

### A. Uji Cepat (Smoke Test / 1 VU, 10 Detik)
Untuk memverifikasi koneksi dan kelayakan awal script:
```bash
k6 run --vus 1 --duration 10s tests/k6/performance-efficiency.js
```

### B. Uji Beban Normal Lengkap (Sesuai Tahapan)
Menjalankan simulasi traffic normal secara penuh (durasi total ~3.5 menit):
```bash
# Menargetkan default (http://localhost:3299):
k6 run tests/k6/performance-efficiency.js

# Menargetkan port/URL kustom:
k6 run -e BASE_URL=http://localhost:5173 tests/k6/performance-efficiency.js

# Menargetkan domain staging / server:
k6 run -e BASE_URL=http://smkn5.dwiwahyu.my.id tests/k6/performance-efficiency.js
```

---

## 4. Hasil & Interpretasi Evaluasi

Setelah pengujian selesai, k6 akan menampilkan laporan di terminal dan menyimpan rekaman metrik lengkap ke `tests/k6/summary-report.json`.

Contoh indikator evaluasi:
1. **LULUS (PASS)**:
   - `http_req_duration`: P95 $\le$ 800ms dan P90 $\le$ 500ms.
   - `http_req_failed`: 0.00% atau $\le$ 1.00%.
   - Seluruh baris metrik bercentang hijau pada terminal.
2. **PERLU OPTIMASI (FAIL)**:
   - P95 > 800ms: Periksa query database (misal penambahan index Drizzle/MySQL) atau caching response HTTP.
   - `http_req_failed` > 1%: Terjadi koneksi timeout, limit koneksi MySQL, atau error 500 di server.
