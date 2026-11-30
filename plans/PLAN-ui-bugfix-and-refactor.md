# Plan — fix bug UI klien + refactor frontend publik (gainproperties)

Status: draft 2026-11-30 · Sumber temuan: `plans/AUDIT-ui-bugs-2026-11-30.md`
Base: `feat/gainproperties-sale-auction-focus` (34f83f0). Admin tetap Blade+Bootstrap; target refactor = halaman publik.

## Prinsip
- Fase 1 kecil & aman dulu (klien bisa test di staging), refactor menyusul bertahap — tiap fase = 1 PR, bisa di-deploy sendiri.
- Tiap bug dapat test regresi (Feature test PHP) sebelum/bersama fix.
- Satu sumber kebenaran: enum/opsi di PHP, dibagikan ke admin form dan React lewat props.
- Tidak menyentuh alur uang (AuctionService, SaleBookingService, Xendit) selain lapisan tampilan.

---

## Fase 1 — Quick fix bug klien (PR #1, ±1 hari)

| # | Bug | Perubahan | Test |
|---|-----|-----------|------|
| 4 | Gambar lelang 404 `/storage//storage/` | `AuctionController@index/show`: berhenti mutasi model; tambah accessor `url` di `PropertyImage` & `PropertyDocument` (`$appends`), frontend pakai `img.url`. | Feature: 2 lelang 1 properti → kedua URL gambar `/storage/properties/...` tanpa dobel. |
| 2 | Filter tipe kosong | Enum `App\Enums\PropertyType` (Rumah, Apartemen, Kos, Restoran, Hotel, Ruko, Villa + label). Admin form loop enum; controller kirim `propertyTypes` prop; `PropertyForSale/Index` render opsi dari prop. Validasi `type` = `Rule::enum`. Hapus field `bedroom` (atau implement `where bedroom >=`). `clearFilters` reset `listing_category`. | Feature: `?type=Kos` mengembalikan listing Kos; `?type=Rumah` mengembalikan Rumah. |
| 1 | Galeri meluber | `Auctions/Show` (+ 3 halaman lain): `grid-rows-[400px]`, item `min-h-0`, img `absolute inset-0 object-cover`; di `<md` jadi 1 foto + strip thumbnail. | Manual staging: properti foto portrait (Kos Putra Bali, auction 3), viewport 1440/768/375. |
| 5a | Info bocor + 500 | Hapus `Laravel v… · PHP v…` dari `welcome/footer.blade.php`; `PublicProjectController` pakai `firstOrFail()`. | Feature: slug tidak ada → 404. |
| — | NaN "Perbandingan Harga" | Guard `market_value` kosong/0 → sembunyikan blok. | — |

Deliverable: PR + catatan uji untuk klien (URL staging yang dicek).

## Fase 2 — Peta (PR #2, ±0.5–1 hari)
1. Helper PHP `App\Support\MapEmbed::fromInput(string): ?array` → `{embed_url, open_url}`:
   - iframe → ambil `src`; `/maps/embed?pb=` → pakai langsung;
   - `google.com/maps/place/...@lat,lng` → `https://www.google.com/maps?q=lat,lng&output=embed`;
   - `maps.app.goo.gl` (short link) → `embed_url = null`, `open_url = link` (tombol "Buka di Maps").
2. Kirim hasilnya dari server (bukan parse di 5 file JSX); hapus semua `extractMapUrl`.
3. Admin form: helper text + validasi format; preview iframe setelah input.
4. Data: minta klien/admin perbaiki embed yang koordinatnya salah (Kos Putra Bali → Bandung) — daftar di laporan.
- Test: unit `MapEmbed` untuk 4 format input.

## Fase 3 — Satukan stack publik ke Inertia (PR #3, ±1–2 hari)
1. Migrasi `/projects/{slug}` (`projects/show.blade.php`) ke `Pages/Projects/Show.jsx` dengan `PublicLayout`
   → header/footer React yang sudah feature-aware (Investment/Crowdfunding/ROI otomatis hilang).
2. Audit route publik lain yang masih Blade: `PublicPropertyController@show` (`public/property/show`), `villa/{slug}`,
   `campaigns/{campaign}` → migrasi atau redirect ke halaman setara / matikan jika tidak dipakai.
3. Hapus Blade publik yang tidak dirujuk: `welcome/*.blade.php`, `investment/*.blade.php`, `welcome.blade.php`,
   `investment.blade.php`, `layoutss/`, `investments/index.blade.php.bak`.
4. Kontak footer (email/telepon/sosmed) hanya dari `WebsiteSetting`.
- Test: Feature — setiap route publik GET 200/404 dan tidak merender view Blade lama; FeatureFlagsTest diperluas
  (link Investment tidak muncul saat flag off).

## Fase 4 — Lapisan data: Resources + Enum + Query (PR #4, ±2 hari)
1. `app/Http/Resources/Public/`: `PropertyCardResource`, `PropertyDetailResource`, `AuctionCardResource`,
   `AuctionDetailResource`, `ImageResource`. Shape seragam (`images: [{url, thumb_url}]`, `map: {embed_url, open_url}`,
   `price_comparison: {...}|null`). Semua controller publik (Sale, Auction, Investment, Crowdfunding) memakai ini.
2. Enum: `AuctionStatus` (+ `isPubliclyListed()`), `ListingCategory`. Satukan aturan "lelang mana yang tampil
   publik" di scope `PropertyAuction::scopePubliclyListed()` dipakai `/auctions` dan `/property-for-sale`
   (keputusan produk: apakah `no_winner/closed` tetap tampil? → tanya klien).
3. Query listing: pindah ke `App\Queries\PublicListingQuery` — filter di SQL, paginasi di DB
   (UNION sale+auction atau dua query + cursor), hapus `->get()` semua + `shuffle()` (ganti urutan
   deterministik, mis. terbaru/featured).
4. Request object `PublicListingFilterRequest` untuk validasi param filter.
- Test: snapshot shape Resource; filter + paginasi lintas kategori.

## Fase 5 — Komponen React bersama (PR #5–6, ±2–3 hari)
Struktur:
```
resources/js/
  Components/Property/  PropertyGallery.jsx (grid + lightbox), LocationMap.jsx, SpecGrid.jsx,
                        PriceComparison.jsx, DocumentList.jsx, PropertyCard.jsx, ListingFilters.jsx
  Components/UI/        Pagination.jsx, Badge.jsx, EmptyState.jsx, ImageWithFallback.jsx
  lib/                  money.js (formatCurrency tunggal), placeholder.js
  hooks/                useLightbox.js, useQueryFilters.js
```
Langkah:
1. Ekstrak dari `Auctions/Show` lalu pakai di `PropertyForSale/Show`; target tiap Page < 300 baris.
2. Ganti 7× `formatCurrency` → `lib/money.js`; 13× `placehold.co` → placeholder lokal (`/images/placeholder-property.webp`), tidak bergantung layanan eksternal.
3. `Pagination` aman: render label dari data, bukan `dangerouslySetInnerHTML`.
4. Investments/Crowdfunding (fitur di-hide) ikut dimigrasi belakangan — jangan blok rilis.
- Tooling: tambah ESLint + Prettier (config minimal) dan Vitest + Testing Library untuk komponen kunci
  (Gallery, ListingFilters, LocationMap). Script `npm run lint`, `npm test`.

## Fase 6 — Media & keamanan konten (PR #7, ±1–2 hari)
1. Resize saat upload (Intervention Image atau `spatie/laravel-medialibrary`): simpan `thumb` (≈600px) dan
   `large` (≈1600px) webp; job backfill untuk gambar lama (artisan command, dry-run dulu).
2. `<img loading="lazy" decoding="async" width/height>`; kartu pakai `thumb_url`.
3. Validasi upload: max size, mime.
4. Sanitasi HTML `detail/timeline/market` (mis. `mews/purifier`) sebelum simpan/render.

## Fase 7 — Kebersihan & CI (PR #8, ±0.5 hari)
- Hapus `tmp/`, `mockups/` dari repo (atau `.gitignore`), `.playwright-mcp/` ke `.gitignore`.
- CI (GitHub Actions): `composer test` (sqlite + pgsql), `npm run lint`, `npm test`, `npm run build`.
- Smoke test Playwright terhadap staging: `/`, `/property-for-sale` (+filter Kos), `/auctions` (gambar 200),
  `/auctions/{id}` (galeri tinggi ≤ 420px, peta), `/projects/{slug}`.

---

## Urutan & estimasi
| Fase | Isi | Estimasi | Bisa paralel? |
|------|-----|----------|---------------|
| 1 | Quick fix 5 bug | 1 hari | — (mulai segera) |
| 2 | Peta | 0.5–1 hari | setelah 1 |
| 3 | Blade → Inertia | 1–2 hari | paralel dengan 2 |
| 4 | Resources/Enum/Query | 2 hari | setelah 1 |
| 5 | Komponen React + tooling | 2–3 hari | setelah 4 |
| 6 | Media & sanitasi | 1–2 hari | paralel dengan 5 |
| 7 | Cleanup & CI | 0.5 hari | kapan saja |
Total ±8–11 hari kerja.

## Keputusan yang perlu klien
1. Lelang status `no_winner`/`closed` tetap tampil di `/auctions` (sebagai arsip) atau disembunyikan?
2. Urutan default listing: terbaru, harga, atau "featured" pilihan admin (ganti `shuffle`)?
3. Peta: cukup tombol "Buka di Maps" untuk short link, atau admin wajib isi embed/koordinat?
4. Halaman `villa/{slug}`, `campaigns/{id}`, `properties/{id}` (Blade lama) masih dipakai?

## Definition of done (production grade)
- Tidak ada view Blade di route publik; header/footer satu sumber, patuh feature flag.
- Tidak ada mutasi model untuk presentasi; semua props publik lewat Resource.
- Tidak ada opsi/status hardcode di JSX; dari enum PHP.
- Page component < 300 baris; helper tidak terduplikasi.
- Gambar punya thumbnail + lazy load; HTML admin disanitasi; tidak ada info versi bocor.
- CI hijau: PHP tests, lint, JS tests, build; smoke Playwright staging lulus.
