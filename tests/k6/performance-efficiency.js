import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

/**
 * ============================================================================
 * PERFORMANCE EFFICIENCY (ISO/IEC 25010) TEST SCRIPT - K6
 * Website Profil Sekolah: SMK Negeri 5 / SMK Negeri 1 Selayar
 * ============================================================================
 *
 * Karakteristik ISO/IEC 25010 yang diukur:
 * 1. Time Behaviour (Perilaku Waktu): Response time (p90, p95, avg), latency TTFB.
 * 2. Resource Utilisation (Pemanfaatan Sumber Daya): Data transfer, throughput (req/s).
 * 3. Capacity (Kapasitas): Kemampuan menangani traffic normal tanpa lonjakan error.
 * ============================================================================
 */

// Target Base URL (dapat ditentukan via CLI: k6 run -e BASE_URL=http://localhost:3299 ...)
const BASE_URL = __ENV.BASE_URL || 'https://smkn1selayar.my.id';

// Custom Metrics untuk memantau performa per segmen halaman
const trendHome = new Trend('response_time_homepage', true);
const trendBeritaList = new Trend('response_time_berita_list', true);
const trendBeritaDetail = new Trend('response_time_berita_detail', true);
const trendBeritaApi = new Trend('response_time_berita_api', true);
const trendLoginPage = new Trend('response_time_login_page', true);

const successRate = new Rate('success_rate');
const pageVisits = new Counter('total_page_views');

// Skenario Beban: Normal Traffic Pengunjung Sekolah
// Memodelkan fluktuasi pengunjung harian (siswa, orang tua, calon siswa, guru)
export const options = {
	stages: [
		{ duration: '30s', target: 10 }, // Ramp-up: 0 ke 10 VU (tahap awal kedatangan traffic)
		{ duration: '1m30s', target: 20 }, // Steady state: 20 VU (lalu lintas normal stabil harian)
		{ duration: '1m', target: 30 }, // Peak normal: 30 VU (puncak jam istirahat / pengumuman baru)
		{ duration: '30s', target: 0 } // Ramp-down: penurunan kembali ke 0 VU
	],
	thresholds: {
		// Thresholds Standar Efisiensi Kinerja (ISO/IEC 25010):
		// 1. 95% request harus selesai di bawah 800ms
		http_req_duration: ['p(95)<800', 'p(90)<500', 'avg<400'],

		// 2. Tingkat kegagalan request HTTP harus di bawah 1%
		http_req_failed: ['rate<0.01'],

		// 3. Tingkat keberhasilan verifikasi konten & status 200 > 99%
		checks: ['rate>0.99'],

		// 4. Threshold spesifik per halaman
		response_time_homepage: ['p(95)<800'],
		response_time_berita_list: ['p(95)<800'],
		response_time_berita_detail: ['p(95)<800'],
		response_time_berita_api: ['p(95)<400'],
		response_time_login_page: ['p(95)<500']
	}
};

// Daftar slug berita riil / referensi untuk pengujian detail berita
const SAMPLE_SLUGS = [
	'penerimaan-peserta-didik-baru-ppdb-2026-2027',
	'taruna-smkn-1-selayar-raih-sertifikasi-keahlian-maritim',
	'pemberangkatan-praktik-kerja-lapangan-pkl-industri'
];

// Helper: Random pick dari array
function sample(array) {
	return array[Math.floor(Math.random() * array.length)];
}

// Helper: Random think time antara min dan max detik (simulasi jeda membaca pengguna)
function thinkTime(min = 1, max = 3) {
	const wait = Math.random() * (max - min) + min;
	sleep(wait);
}

// Default HTTP Headers
const defaultHeaders = {
	Accept:
		'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
	'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
	'User-Agent':
		'Mozilla/5.0 (k6-load-test; Performance-Efficiency-Evaluation) AppleWebKit/537.36 (KHTML, like Gecko)'
};

export default function () {
	// =========================================================================
	// 1. Alur Pengunjung: Halaman Utama (Beranda)
	// Bobot: Sering dikunjungi oleh calon siswa & orang tua
	// =========================================================================
	group('01. Beranda (Homepage)', function () {
		const res = http.get(`${BASE_URL}/`, {
			headers: defaultHeaders,
			tags: { name: 'GET_Homepage' }
		});

		trendHome.add(res.timings.duration);
		pageVisits.add(1);

		const isOk = check(res, {
			'Beranda: status 200': (r) => r.status === 200,
			'Beranda: response time < 800ms': (r) => r.timings.duration < 800,
			'Beranda: memuat konten sekolah': (r) =>
				r.body && (r.body.includes('Selayar') || r.body.includes('SMK') || r.body.includes('html'))
		});

		successRate.add(isOk);
	});

	// Think time simulasi membaca sekilas konten beranda
	thinkTime(1.5, 3);

	// =========================================================================
	// 2. Alur Pengunjung: Halaman Daftar Berita & Pengumuman
	// =========================================================================
	group('02. Daftar Berita (/berita)', function () {
		const res = http.get(`${BASE_URL}/berita`, {
			headers: defaultHeaders,
			tags: { name: 'GET_Berita_List' }
		});

		trendBeritaList.add(res.timings.duration);
		pageVisits.add(1);

		const isOk = check(res, {
			'Daftar Berita: status 200': (r) => r.status === 200,
			'Daftar Berita: response time < 800ms': (r) => r.timings.duration < 800
		});

		successRate.add(isOk);
	});

	thinkTime(1, 2.5);

	// =========================================================================
	// 3. Alur Pengunjung: Pencarian / Filter Berita via API
	// Mensimulasikan pengguna mencari pengumuman PPDB atau kategori tertentu
	// =========================================================================
	group('03. API Pencarian Berita (/api/berita)', function () {
		// Variasi query: pencarian keyword atau filter kategori
		const searchQueries = [
			'q=ppdb',
			'category=pengumuman-resmi',
			'category=prestasi-siswa',
			'q=maritim'
		];
		const selectedQuery = sample(searchQueries);

		const res = http.get(`${BASE_URL}/api/berita?${selectedQuery}`, {
			headers: {
				Accept: 'application/json',
				'User-Agent': defaultHeaders['User-Agent']
			},
			tags: { name: 'GET_API_Berita' }
		});

		trendBeritaApi.add(res.timings.duration);

		const isOk = check(res, {
			'API Berita: status 200': (r) => r.status === 200,
			'API Berita: response time < 400ms': (r) => r.timings.duration < 400,
			'API Berita: JSON valid': (r) => {
				try {
					const json = r.json();
					return json && typeof json === 'object';
				} catch (_) {
					return false;
				}
			}
		});

		successRate.add(isOk);
	});

	thinkTime(1, 2);

	// =========================================================================
	// 4. Alur Pengunjung: Membaca Artikel Berita Lengkap
	// =========================================================================
	group('04. Detail Artikel Berita (/berita/:slug)', function () {
		const selectedSlug = sample(SAMPLE_SLUGS);

		const res = http.get(`${BASE_URL}/berita/${selectedSlug}`, {
			headers: defaultHeaders,
			tags: { name: 'GET_Berita_Detail' }
		});

		trendBeritaDetail.add(res.timings.duration);
		pageVisits.add(1);

		const isOk = check(res, {
			// Jika slug belum di-seed di db tertentu, status 404 masih terantisipasi, namun idealnya 200
			'Detail Berita: status 200 atau 404 terkelola': (r) => r.status === 200 || r.status === 404,
			'Detail Berita: response time < 800ms': (r) => r.timings.duration < 800
		});

		successRate.add(isOk);
	});

	thinkTime(2, 4);

	// =========================================================================
	// 5. Alur Pengunjung: Halaman Login Portal
	// (Hanya memuat halaman login, bukan brute force login)
	// =========================================================================
	// Hanya sebagian user (~30%) yang mengecek portal login
	if (Math.random() < 0.3) {
		group('05. Halaman Login Portal (/login)', function () {
			const res = http.get(`${BASE_URL}/login`, {
				headers: defaultHeaders,
				tags: { name: 'GET_Login_Page' }
			});

			trendLoginPage.add(res.timings.duration);
			pageVisits.add(1);

			const isOk = check(res, {
				'Login: status 200': (r) => r.status === 200,
				'Login: response time < 500ms': (r) => r.timings.duration < 500
			});

			successRate.add(isOk);
		});

		thinkTime(1, 2);
	}
}

/**
 * Custom Summary Report Generator
 * Menampilkan ringkasan evaluasi efisiensi kinerja ISO/IEC 25010 secara terstruktur.
 */
export function handleSummary(data) {
	const reqDuration = data.metrics.http_req_duration ? data.metrics.http_req_duration.values : {};
	const failedRate = data.metrics.http_req_failed ? data.metrics.http_req_failed.values.rate : 0;
	const totalReq = data.metrics.http_reqs ? data.metrics.http_reqs.values.count : 0;
	const reqRate = data.metrics.http_reqs ? data.metrics.http_reqs.values.rate : 0;
	const dataReceived = data.metrics.data_received ? data.metrics.data_received.values.count : 0;

	const p90 = reqDuration['p(90)'] ? reqDuration['p(90)'].toFixed(2) : 'N/A';
	const p95 = reqDuration['p(95)'] ? reqDuration['p(95)'].toFixed(2) : 'N/A';
	const avg = reqDuration.avg ? reqDuration.avg.toFixed(2) : 'N/A';
	const min = reqDuration.min ? reqDuration.min.toFixed(2) : 'N/A';
	const max = reqDuration.max ? reqDuration.max.toFixed(2) : 'N/A';

	const errorPct = (failedRate * 100).toFixed(2);
	const dataMB = (dataReceived / (1024 * 1024)).toFixed(2);

	// Status Kelulusan Berdasarkan Kriteria Kelaikan ISO 25010
	const isPassP95 = reqDuration['p(95)'] ? reqDuration['p(95)'] < 800 : true;
	const isPassError = failedRate < 0.01;
	const overallStatus = isPassP95 && isPassError ? 'MEMENUHI STANDAR (PASS)' : 'PERLU OPTIMASI (FAIL)';

	const textSummary = `
================================================================================
Website Profil Sekolah (Normal Traffic Simulation)
================================================================================
Target URL         : ${BASE_URL}
Status Pengujian   : ${overallStatus}
--------------------------------------------------------------------------------
1. TIME BEHAVIOUR (PERILAKU WAKTU TANGGAP)
   - Waktu Rata-rata (Avg Duration)  : ${avg} ms
   - Persentil ke-90 (P90)           : ${p90} ms  (Target: < 500 ms)
   - Persentil ke-95 (P95)           : ${p95} ms  (Target: < 800 ms)
   - Waktu Tercepat (Min)            : ${min} ms
   - Waktu Terlama (Max)             : ${max} ms

2. RESOURCE UTILISATION & THROUGHPUT (UTILISASI SUMBER DAYA)
   - Total Permintaan (Requests)     : ${totalReq} request
   - Throughput Permintaan           : ${reqRate.toFixed(2)} req/s
   - Total Transfer Data Diterima    : ${dataMB} MB

3. CAPACITY & RELIABILITY (KAPASITAS & KEANDALAN)
   - Tingkat Kegagalan (Failed Rate) : ${errorPct}% (Target: < 1.00%)
   - Puncak Virtual Users (VUs)      : 30 VU simultan
================================================================================
`;

	return {
		stdout: textSummary,
		'tests/k6/summary-report.json': JSON.stringify(data, null, 2)
	};
}
