# Audit bug UI + arsitektur — 2026-11-30

Dicek terhadap kode branch `feat/gainproperties-sale-auction-focus` (34f83f0) + data live `stg.gainproperties.id`.

## A. 5 catatan klien

### 1. Gambar galeri menutupi konten di detail lelang (`/auctions/3`)
- File: `resources/js/Pages/Auctions/Show.jsx:150-200`
- Penyebab: grid `grid-cols-4 h-[400px]` tanpa tinggi baris eksplisit. `<img h-full>` di grid item
  dihitung `auto` saat sizing → baris ikut tinggi asli foto (portrait / resolusi besar) → meluber
  keluar kotak 400px dan menimpa kartu spesifikasi. Kos Putra Bali fotonya 1.7 MB.
- Fix: `grid-rows-[400px]` (atau `grid-rows-1` + `min-h-0` di item), img `absolute inset-0`.
  Mobile: `grid-cols-4` di layar kecil juga sempit → stack di `<md`.
- Galeri yang sama di-copy di `PropertyForSale/Show`, `Investments/Show`, `Crowdfunding/Show` → cek/fix
  sekali lewat komponen `PropertyGallery`.

### 2. Filter tidak memunculkan properti
- File: `resources/js/Pages/PropertyForSale/Index.jsx:271-278` vs admin `resources/views/pages/property/form.blade.php:58-67`
- Penyebab utama: opsi Tipe di publik = `Villa | Apartment | House`; nilai di DB = `Rumah | Apartemen | Kos |
  Restoran | Hotel | Ruko | Villa`. Pilih "Rumah" → kirim `House` → `where property_type = 'House'` → kosong.
  Kos/Hotel/Restoran/Ruko tidak bisa difilter sama sekali.
- Bug lain:
  - `bedroom` dikirim tapi diabaikan controller.
  - `clearFilters` tidak me-reset `listing_category`.
  - Daftar lelang di `/property-for-sale` hanya `upcoming|active`, di `/auctions` semua kecuali
    draft/cancelled (termasuk `no_winner`) → properti "ada namanya" di satu halaman, hilang di halaman lain.
  - Merge sale+auction + paginasi dilakukan di PHP (`->get()` semua lalu `forPage`), plus `shuffle()` saat
    tanpa filter → urutan acak tiap reload, item bisa "pindah" halaman.
- Fix: satu sumber daftar tipe (enum PHP `PropertyType`, dibagikan ke admin form + filter publik via prop).

### 3. Peta tidak muncul padahal admin sudah isi link
- Data staging: 5 dari 15 properti lelang `map_url` = `https://maps.app.goo.gl/...` atau
  `https://www.google.com/maps/place/...`. Google menolak dua format ini di `<iframe>` (X-Frame-Options)
  → kotak peta kosong. Hanya `https://www.google.com/maps/embed?pb=...` yang bisa di-embed.
- Admin form cuma placeholder "Embed url map", tanpa validasi/petunjuk.
- Bonus data salah: embed Kos Putra Bali menunjuk koordinat Bandung (Dago) — terlihat di screenshot 1.
- Fix: (a) validasi di admin: terima iframe/`/maps/embed` saja, atau (b) simpan alamat/koordinat dan
  render `https://www.google.com/maps?q=<lat,lng|alamat>&output=embed`; untuk short link tampilkan
  tombol "Buka di Maps" saja sebagai fallback. `extractMapUrl` di-copy 5x → satu helper.

### 4. Beberapa gambar tidak muncul di tab Auction
- Terbukti: auction #16 dan #17 (keduanya property 18 "Villa Modern Loft Canggu") → URL
  `/storage//storage/properties/18/...` → 404.
- Penyebab: `AuctionController@index` (dan `show`) **memutasi model** `$image->image_url = Storage::url(...)`.
  Eager load `with('property.images')` memakai instance model yang sama untuk auction yang berbagi
  property → `Storage::url` jalan 2x. Bug muncul tiap ada >1 lelang untuk properti yang sama di satu halaman.
- Fix: jangan mutasi model; map ke array/API Resource (seperti `PublicPropertyConsignmentController`)
  atau accessor `getUrlAttribute` di `PropertyImage`.
- Sekunder: foto 1.4–2.5 MB tanpa resize/thumbnail/`loading="lazy"` → lambat di HP.

### 5. Tombol footer tidak berfungsi — pengaruh ke Xendit?
- **Tidak ada pengaruh ke Xendit.** Halaman di screenshot 2–3 adalah `/projects/{slug}` yang masih Blade lama
  (`resources/views/projects/show.blade.php` → `welcome/header.blade.php` + `welcome/footer.blade.php`),
  bukan footer React yang baru.
- Footer Blade: semua link `href="#properti"/"#fitur"` (anchor mati), masih menampilkan Investment,
  Crowdfunding, ROI Simulator, Development (fitur sudah di-hide). Header Blade: "PROPERTY FOR SALE" dan
  "DEVELOPER" ke `#properti`, plus link ke `investments.index`/`crowdfunding.index` (404 karena flag off).
- Juga: email/telepon hardcode (`umahbalimesari@gmail.com`, `+62818580891`), sosmed `href="#"`,
  dan footer membocorkan `Laravel v10.50.0 · PHP v8.3.6` (info disclosure, hapus).
- `PublicProjectController@show`: slug tidak ada → `$project->id` on null → 500 (pakai `firstOrFail`).
- Fix: migrasi `/projects/{slug}` ke Inertia `PublicLayout` (header/footer React yang sudah feature-aware).

## B. Audit arsitektur — reusable & production-grade?

Verdict: **belum production-grade di sisi frontend publik; domain uang (lelang/sale/Xendit) sudah cukup
rapi.**

Yang sudah bagus
- Logika uang di service (`app/Services/Auction`, `Sale`, `Cashout`) + exception domain (`AuctionRejected`).
- Feature flag backend + `lib/features.js` dipakai menu React.
- Test feature cukup banyak (Auction flow, Sale booking, Xendit, withdrawal, guards).
- Webhook Xendit terpisah + tabel event.

Masalah utama (urut prioritas)
1. **Dua stack UI publik**: Inertia React + sisa Blade (`projects/show`, `welcome/*.blade`, `investment/*.blade`,
   `villas/show`, `public/property/show`). Header/footer/flag tidak konsisten → bug #5.
2. **Copy-paste antar halaman**: `extractMapUrl` 5x, `formatCurrency` 7x, galeri+lightbox 4x, placeholder
   `placehold.co` 13 file. Halaman raksasa: `Investments/Show` 1341 baris, `Crowdfunding/Show` 768,
   `PropertyForSale/Show` 674, `Auctions/Show` 615. Perlu komponen: `PropertyGallery`, `LocationMap`,
   `PriceComparison`, `SpecGrid`, `Pagination`, util `money.js` (sudah ada, belum dipakai semua).
3. **Tidak ada lapisan presenter**: tiap controller membentuk array sendiri, sebagian mutasi model (bug #4),
   shape data beda antar halaman (`images` = string[] vs object[]). Perlu `app/Http/Resources/*`.
4. **Magic string tanpa enum**: tipe properti (bug #2), status lelang, kategori listing. Tidak ada `app/Enums`.
5. **Validasi input admin lemah**: `map_url` bebas (bug #3); `detail/timeline/market` di-render
   `dangerouslySetInnerHTML` tanpa sanitasi (risiko XSS dari akun admin).
6. **Query tidak skalabel**: `/property-for-sale` ambil semua record lalu paginasi di memori + shuffle.
7. **Media**: tidak ada resize/thumbnail/webp, tidak ada `loading="lazy"`; upload 2.5 MB tampil apa adanya.
8. **Sampah repo**: `resources/views/layoutss/`, `investments/index.blade.php.bak`, `tmp/`, `mockups/`.
9. **Admin** Blade+Bootstrap, publik React+Tailwind — wajar, tapi daftar opsi (tipe dsb.) harus dari satu sumber.
10. Hal kecil: `PublicProjectController` 500 on bad slug; versi Laravel/PHP bocor di footer; div
    `perbedaanPersen` bagi nol bila `market_value` kosong (NaN/Infinity di "Perbandingan Harga").

## C. Usulan urutan kerja
1. Quick fix (≤1 hari): #4 (stop mutasi), #2 (opsi tipe dari enum + reset filter), #1 (grid rows),
   hapus versi Laravel di footer, `firstOrFail`.
2. #3: validasi + fallback peta, perbaiki data embed salah di admin.
3. #5: pindah `/projects/{slug}` ke Inertia `PublicLayout`, hapus Blade publik lama.
4. Refactor komponen bersama + API Resources + enum, lalu thumbnail gambar.
