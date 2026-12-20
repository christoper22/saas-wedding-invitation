# Marketing — UndangKita (Fase 2, MWF-20261220-001)

Landing page marketing UndangKita. Situs **statis** (Vite + React, tanpa API,
tanpa server, tanpa payment). Satu-satunya tautan keluar adalah demo live
`https://undangankita.ed22.asia/sample`.

## Jalankan

```sh
cd marketing
npm install
npm run dev      # pengembangan
npm run build    # produksi -> dist/
npm run preview  # pratinjau hasil build
```

## Struktur

- `index.html` — judul, meta, font (Playfair Display + Inter).
- `src/main.jsx` — entry React.
- `src/App.jsx` — 7 section: hero + demo live + CTA, cara kerja 3 langkah,
  galeri tema, fitur, harga, FAQ, CTA penutup. Plus header + footer.
- `src/style.css` — token brand + seluruh gaya, mobile-first (base 390px).

## Status copy — BACA SEBELUM DEPLOY

Halaman ini **BELUM BOLEH** deploy ke produksi. Penanda `[MISSING]` di bawah
adalah placeholder yang wajib diganti copy final (AGENTS.md §3: teks publik
harus final atau berlabel SAMPLE yang jelas).

| Slot | Status |
|---|---|
| Tagline hero | FINAL — "Harimu, undangannya, dalam satu tautan." (copy-final.md #1) |
| Sub-hero | FINAL — "Tanpa aplikasi dan tanpa ribet — tamu buka undanganmu langsung dari HP." (#2) |
| 3 langkah cara kerja | FINAL — copy-final.md #3 |
| Daftar fitur (6) | FINAL — copy-final.md #4 |
| FAQ (4) | FINAL — copy-final.md #6 (FAQ ke-5 menyusul setelah tema per tier) |
| FAQ ke-5 | FINAL — "Apa bedanya paket Dasar dan Premium?" (copy-final.md #6, diputuskan 2026-12-20 17:59 WIB) |
| Channel kontak | WhatsApp — DIPUTUSKAN (#7); nomor Christoper 087886185289 (wa.me/6287886185289), diberikan 2026-12-20 17:43 WIB — tombol chat aktif |
| CTA penutup | FINAL — "Siap undang dengan cara baru?" + "Lihat Demo Live" (#8) |
| Footer legal | FINAL — "Dikelola oleh Christoper Febian Wijaya." (#9) |
| Tema per tier (Dasar/Premium) | FINAL — Dasar: Senja di Taman saja; Premium: semua 3 tema (#5, diputuskan 2026-12-20 17:59 WIB "terima jadi") |
| Token brand | FINAL — "Tinta & Mawar" (DESIGN-brand.md, Natsu): Tinta #232946, Mawar #C2706B, Kertas #FAF7F1, Putih #FFFFFF, Abu Hangat #5C5A66, Pasir #E7E0D5, Hijau WA #25D366; Playfair Display + Inter. Seni matahari/bukit di hero/demo/galeri adalah SENI TEMA "Senja di Taman" (bukan token brand) |
| Foto stock tema | [MISSING] — owner menyediakan; saat ini galeri memakai seni CSS (tanpa foto orang, tanpa foto AI) |

Yang sudah final [VERIFIED]: brand UndangKita; harga Dasar Rp149.000 /
Premium Rp199.000, sekali bayar per acara, aktif 6 bulan, tier berdasarkan
template; demo live "Senja di Taman" (Aksara & Kirana, SAMPLE); 3 tema saat
peluncuran (1 live, 2 menyusul); seluruh copy di atas (copy-final.md).

## Payment

Slot saja ("Pembayaran — metode & checkout menyusul" di bawah kartu harga).
Tidak ada kode payment/billing di sini (Fase 3+, Midtrans). Tombol "Pesan"
mengarah ke section kontak (#kontak), yang berisi tombol Chat WhatsApp
(nonaktif — nomor [MISSING]) dan "Lihat Demo Live".

## Deploy (keputusan, belum dieksekusi)

Routing **DIPUTUSKAN** (copy-final.md #10, opsi a): marketing di root
`undangankita.ed22.asia/`, demo pindah ke `/sample`. Implementasi
(memindahkan demo + konfigurasi server) adalah tugas saat deploy — **JANGAN
deploy sekarang**. Halaman ini belum boleh tayang selama masih ada [MISSING]
(nomor WhatsApp + tema per tier).
