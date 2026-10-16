Tugas: Perbaiki SEMUA warning a11y dan warning compiler Svelte/SvelteKit di proyek ini (SvelteKit + Svelte 5 + Vite + Bun) dengan perbaikan yang benar secara semantik dan aksesibilitas.

## ATURAN KETAT (JANGAN DILANGGAR)
- DILARANG menekan warning dengan cara apa pun, termasuk:
  - komentar `<!-- svelte-ignore ... -->`
  - opsi `warningFilter` / `onwarn` di svelte.config.js atau vite.config
  - `compilerOptions.warningFilter`, menonaktifkan rule di eslint, atau menghapus konfigurasi a11y
  - menambahkan role/aria palsu hanya agar warning hilang (misalnya `role="presentation"` pada elemen yang sebenarnya interaktif)
- Perbaiki akar masalahnya: gunakan elemen HTML semantik yang tepat, tambahkan penanganan keyboard yang nyata, dan kelola fokus dengan benar.
- Gunakan best practice svelte yang terinstall pada project
- Jangan mengubah tampilan visual atau perilaku yang sudah ada kecuali memang diperlukan untuk aksesibilitas. Gaya (class Tailwind) harus tetap sama.
- Jangan mengubah file di luar yang diperlukan.

## LANGKAH 1: Kumpulkan semua warning
1. Jalankan `bun run build` dan `bunx svelte-check --tsconfig ./tsconfig.json` (tanpa flag yang menyembunyikan warning). Simpan seluruh output.
2. Jalankan juga `bun dev` sebentar bila perlu, karena ada warning yang baru muncul saat file dikompilasi.
3. Buat daftar lengkap warning per file. Log build bisa terpotong, jadi pastikan Anda mendapat daftar penuh dari svelte-check, bukan hanya contoh di bawah.

## LANGKAH 2: Perbaiki sesuai panduan berikut

Contoh warning yang sudah diketahui:

### 1. `src/lib/components/ui/CardSelect.svelte` (~baris 70)
Warning: `a11y_label_has_associated_control`
- Pastikan setiap `<label>` terhubung ke kontrol: bungkus kontrolnya di dalam `<label>`, atau gunakan `for` + `id` yang cocok dan unik (gunakan `$props.id()` Svelte 5 atau `crypto.randomUUID()` / counter bila perlu id unik).
- Jika yang dimaksud sebenarnya judul grup pilihan (bukan label satu input), ganti dengan `<fieldset>` + `<legend>`, atau `role="radiogroup"`/`aria-labelledby` dengan elemen non-label.
- Pastikan komponen tetap bisa dipakai keyboard (radio/checkbox native sebaiknya dipertahankan).

### 2. `src/lib/components/landing/PrincipalGreetingSection.svelte` (modal dokumen akreditasi, ~baris 190-200)
Warning: `a11y_interactive_supports_focus`, `a11y_click_events_have_key_events`, `a11y_no_noninteractive_element_interactions`
- Struktur saat ini: `<div role="dialog" aria-modal onclick=...>` berisi `<div role="document" onclick=...>`. Itu pola backdrop-click yang tidak aksesibel.
- Pisahkan tanggung jawab:
  - Backdrop: elemen terpisah (mis. `<button type="button" aria-label="Tutup dialog" tabindex="-1">` atau `<div aria-hidden="true">`) yang menangani klik-untuk-tutup. Hindari memasang event listener di elemen non-interaktif.
  - Dialog: pertimbangkan elemen native `<dialog>` dengan `showModal()` dan event `close`/`cancel`, yang otomatis menangani fokus, `Esc`, dan `aria-modal`. Jika tetap memakai div, beri `role="dialog"`, `aria-modal="true"`, `aria-labelledby` ke judul, dan `tabindex="-1"`.
  - Hapus `role="document"` dan `onclick|stopPropagation` pada elemen konten; gunakan struktur backdrop-sibling agar tidak perlu menghentikan propagasi.
- Wajib ada: tutup dengan tombol `Escape`, fokus dipindah ke dialog saat dibuka, fokus dikembalikan ke elemen pemicu saat ditutup, dan fokus tidak keluar dari dialog (focus trap; `<dialog>` native sudah menanganinya).
- Pertahankan transisi `fade` yang ada bila masih memungkinkan.
- Pastikan iframe di dalamnya punya atribut `title` yang deskriptif.

### 3. `src/lib/components/landing/SplashScreen.svelte` (~baris 67)
Warning: `a11y_no_noninteractive_tabindex`, `a11y_no_noninteractive_element_interactions`
- `<div role="status" aria-live="polite">` adalah elemen non-interaktif, jadi tidak boleh punya `tabindex` >= 0 maupun listener klik/keyboard.
- Pindahkan interaksi (klik/tombol untuk melewati splash) ke elemen `<button type="button">` yang nyata di dalam splash, dengan label jelas (mis. "Lewati"). Biarkan container tetap `role="status"` tanpa listener dan tanpa tabindex.
- Jika splash menutupi seluruh layar dan menangkap fokus, pertimbangkan `role="dialog"` + `aria-modal` + pengelolaan fokus, atau pastikan konten di belakangnya `inert` selama splash tampil.
- Hormati `prefers-reduced-motion` bila ada animasi.

### 4. Warning lain yang belum terlihat
Terapkan prinsip yang sama untuk warning apa pun yang muncul di Langkah 1:
- Klik pada elemen non-interaktif → ganti dengan `<button>` atau `<a href>`.
- `<img>` tanpa `alt` → beri alt bermakna (atau `alt=""` bila murni dekoratif).
- Tombol/ikon tanpa teks → tambahkan `aria-label` atau teks tersembunyi (`sr-only`).
- `<a>` tanpa `href` valid → ganti ke `<button>`.
- Warning non-a11y (mis. `state_referenced_locally`, `non_reactive_update`, `export_let_unused`, CSS tidak terpakai, deprecated API Svelte 5) → perbaiki sesuai dokumentasi Svelte 5 (`$state`, `$derived`, `$props`, event attribute seperti `onclick` alih-alih `on:click`), bukan disembunyikan.
- Jika ada warning dari dalam `node_modules` yang tidak bisa diperbaiki, laporkan terpisah dan jangan disembunyikan.

## LANGKAH 3: Verifikasi
1. Jalankan ulang `bun run build` dan `bunx svelte-check`. Hasil akhir harus 0 error dan 0 warning dari kode proyek.
2. Jalankan `bun dev` dan pastikan tidak ada warning `[vite-plugin-svelte]` yang tersisa di terminal.
3. Cek manual dengan keyboard: Tab, Shift+Tab, Enter, Space, dan Escape pada modal akreditasi, splash screen, dan CardSelect.
4. Pastikan `git diff` tidak mengandung `svelte-ignore`, `warningFilter`, atau `onwarn`. Jalankan: `git diff | grep -iE "svelte-ignore|warningFilter|onwarn"` dan pastikan hasilnya kosong.

## LANGKAH 4: Laporan akhir
Berikan ringkasan singkat: daftar file yang diubah, warning yang diperbaiki beserta pendekatan tiap perbaikan, perubahan perilaku yang mungkin terlihat pengguna, dan warning yang tidak bisa diselesaikan (jika ada) beserta alasannya.