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

- `index.html` — judul, meta, font (Fraunces + Plus Jakarta Sans).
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
| Tagline hero | [MISSING] — dari owner |
| FAQ (pertanyaan & jawaban) | [MISSING] — dari owner |
| Channel kontak/pemesanan | [MISSING] — dari owner |
| Tema per tier (Dasar/Premium) | [MISSING] — dari owner |
| Token brand | FINAL — "Tinta & Mawar" (DESIGN-brand.md, Natsu): Tinta #232946, Mawar #C2706B, Kertas #FAF7F1, Putih #FFFFFF, Abu Hangat #5C5A66, Pasir #E7E0D5; Playfair Display + Inter. Seni matahari/bukit di hero/demo/galeri adalah SENI TEMA "Senja di Taman" (bukan token brand) |
| Foto stock tema | [MISSING] — owner menyediakan; saat ini galeri memakai seni CSS (tanpa foto orang, tanpa foto AI) |

Yang sudah final [VERIFIED]: brand UndangKita; harga Dasar Rp149.000 /
Premium Rp199.000, sekali bayar per acara, aktif 6 bulan, tier berdasarkan
template; demo live "Senja di Taman" (Aksara & Kirana, SAMPLE); fitur-fitur
yang memang ada di produk; 3 tema saat peluncuran (1 live, 2 menyusul).

## Payment

Slot saja. Tidak ada kode payment/billing di sini (Fase 3+, Midtrans).
Tombol "Pesan" mengarah ke section kontak (#kontak), yang channel-nya masih
[MISSING].

## Deploy (keputusan, belum dieksekusi)

Output `dist/` adalah file statis. **Belum diputuskan** di mana ia disajikan:
opsi (a) root `undangankita.ed22.asia` sebagai landing, demo pindah ke
`/sample` atau subdomain; (b) subdomain/ path terpisah untuk marketing.
Keputusan routing ada di Kevin/DC. Jangan deploy sebelum copy [MISSING]
terisi dan routing diputuskan.
