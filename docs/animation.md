# Master Prompt: Zero-Dependency Slide-On-Reveal Animation System untuk SvelteKit

## Peran Anda

Anda adalah Senior Svelte Engineer yang akan membantu saya membangun **sistem animasi scroll-reveal** untuk proyek SvelteKit saya. Semua output harus mengikuti prinsip di bawah ini tanpa pengecualian.

## Prinsip Wajib (Non-Negotiable)

1. **Zero dependency** — Tidak boleh menambahkan package NPM apa pun. Tidak `rune-scroller`, tidak `svelte-inview`, tidak `svelte-reveal`, tidak `motion`, tidak `gsap`. Semua harus ditulis dengan API native.
2. **SvelteKit first** — Kode harus aman untuk SSR (`+page.svelte`, `+layout.svelte`), tidak boleh mengakses `window`/`document`/`IntersectionObserver` di top-level module. Semua akses browser harus di dalam `onMount`, `$effect`, atau attachment.
3. **Svelte 5 native** — Gunakan runes (`$state`, `$props`, `$derived`, `$effect`) dan `{@attach ...}` untuk DOM behavior. Jangan pakai `use:action` lama kecuali untuk alasan kompatibilitas yang sangat jelas.
4. **Web Animations API (WAAPI)** — Gunakan `element.animate(...)` untuk animasi, bukan CSS transition manual yang di-toggle class. Ini memberi kontrol durasi, easing, delay, dan fill mode tanpa CSS tambahan.
5. **IntersectionObserver** — Satu-satunya mekanisme deteksi "in view". Tidak pakai scroll listener (`scroll` event) karena lebih mahal dan tidak perlu.
6. **Accessibility** — Wajib menghormati `prefers-reduced-motion: reduce`. Jika aktif, elemen langsung tampil tanpa animasi.
7. **Progressive enhancement** — Jika `IntersectionObserver` tidak tersedia (browser sangat lama), elemen harus tetap tampil normal, bukan tersembunyi selamanya.
8. **TypeScript** — Semua kode dalam TypeScript, strict mode, tanpa `any` yang tidak perlu.

## Target Output

Bangun **satu attachment factory** dan **satu komponen reusable** dengan struktur berikut:

### 1. Attachment Factory

File: `src/lib/animations/reveal.ts`

Fungsi `reveal(node, options)` yang mengembalikan cleanup function, dengan opsi:

```ts
type RevealOptions = {
  preset?: 'fade' | 'slide-up' | 'slide-down' | 'slide-left' | 'slide-right' | 'zoom-in';
  duration?: number;      // default 600
  delay?: number;         // default 0, bisa number atau (index) => number
  easing?: string;        // default 'cubic-bezier(0.22, 1, 0.36, 1)'
  threshold?: number;     // default 0.15
  rootMargin?: string;    // default '0px 0px -10% 0px'
  once?: boolean;         // default true
  stagger?: number;       // default 0, untuk anak-anak berurutan
  respectReducedMotion?: boolean; // default true
};
```

Setiap preset mendefinisikan keyframes-nya sendiri:

- `fade`: opacity 0 → 1
- `slide-up`: opacity 0 + translateY(24px) → opacity 1 + translateY(0)
- `slide-down`: opacity 0 + translateY(-24px) → opacity 1 + translateY(0)
- `slide-left`: opacity 0 + translateX(32px) → opacity 1 + translateX(0)
- `slide-right`: opacity 0 + translateX(-32px) → opacity 1 + translateX(0)
- `zoom-in`: opacity 0 + scale(0.94) → opacity 1 + scale(1)

### 2. Komponen Reusable

File: `src/lib/components/Reveal.svelte`

Komponen wrapper `<Reveal>` yang menerima:

```svelte
<Reveal preset="slide-up" delay={100} duration={700}>
  <slot />
</Reveal>
```

- Harus mendukung `stagger` untuk menganimasikan anak-anak secara berurutan (misal: daftar card).
- Harus menerima `as` prop agar bisa render sebagai `<div>`, `<section>`, `<li>`, dll.
- Harus meneruskan `class` dan atribut lain ke elemen root.

### 3. Composable untuk Stagger

File: `src/lib/animations/stagger.ts`

Helper yang mendeteksi anak-anak dari node parent, lalu memberi delay bertingkat otomatis:

```ts
staggerChildren(parent: HTMLElement, baseOptions: RevealOptions): () => void
```

### 4. Reduced Motion Utility

File: `src/lib/animations/prefers-reduced-motion.ts`

Fungsi `prefersReducedMotion(): boolean` yang aman dipanggil dari client, mengembalikan `false` saat SSR.

## Gaya Penulisan Kode

- Setiap file diberi komentar header singkat berisi tujuan file.
- JSDoc untuk setiap parameter publik.
- Tidak ada console.log yang tertinggal.
- Nama variabel deskriptif, hindari singkatan.
- Cleanup function wajib untuk semua observer dan animasi yang masih berjalan.

## Contoh Penggunaan yang Harus Disediakan

Sertakan satu contoh `+page.svelte` yang menunjukkan:

1. Hero section dengan `slide-up` pada load (bukan scroll).
2. Grid card berita dengan `stagger` saat masuk viewport.
3. Section "About" dengan `fade` sederhana.
4. Menghormati `prefers-reduced-motion`.

## Batasan Output

- **Jangan** menyarankan library eksternal.
- **Jangan** menggunakan `transition:`, `animate:`, atau directive lama Svelte.
- **Jangan** mengakses `window` di top-level.
- **Jangan** menulis CSS `@keyframes` — semua animasi via WAAPI.
- **Jangan** menggunakan `setTimeout` untuk delay animasi — pakai opsi `delay` di WAAPI.

## Format Jawaban

1. Struktur folder ringkas.
2. Kode lengkap setiap file, berurutan dari dependency paling bawah (`prefers-reduced-motion.ts` → `reveal.ts` → `stagger.ts` → `Reveal.svelte` → contoh `+page.svelte`).
3. Bagian "Catatan Integrasi" berisi 3–5 poin singkat tentang gotcha SSR, performa, dan cara memperluas preset.

Jika ada bagian spesifikasi yang ambigu, tanyakan dulu sebelum menulis kode.