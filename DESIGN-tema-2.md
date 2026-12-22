# DESIGN — Tema 2 "Khusyuk" (sakral/formal) — UndangKita

Status: SPEK BUILD. Arah kreatif dari Weddy, 20 Des 2026 15:23 WIB
(MWF-20261220-001, Fase 2). Bukan karangan — semua di bawah ini dari
arahan Weddy; yang berlabel [ASSUMPTION] adalah tafsir implementasi
yang masih menunggu uji render.

## Thesis
Keheningan sebagai kemewahan. Sakral lewat sunyi dan ruang kosong yang
lebar — bukan lewat ornamen. Untuk pemberkatan gereja / akad yang khidmat.

## Palet [ASSUMPTION — menunggu uji render]
- Warm ivory `#F7F3EA`: latar utama.
- Dark deep green `#1E3A2F`: teks dan latar bagian gelap.
- Calm gold `#A68A4B`: dekorasi saja (aksen), menahan diri — satu titik
  emas, bukan deretan ornamen.
- Tidak ada warna festive (merah/meriah) dan tidak ada gradasi pelangi.

## Tipografi
- Judul/display: Fraunces (sama seperti tema 1 — keluarga serif yang
  tenang; tidak memakai font dekoratif baru).
- Isi/kontrol: Plus Jakarta Sans.
- Nama mempelai: besar, di tengah, tanpa foto besar di atasnya.

## Elemen khas (signature)
Satu garis vertikal tipis "garis doa" dari cover sampai penutup, dengan
satu titik aksen emas yang bertumpu pada nama mempelai. Garis adalah
satu elemen vertikal yang tenang — bukan ornamen berulang.

## Struktur section (varian struktural, bukan ganti warna Senja)
Urutan: cover → doa pembuka → pasangan (dua kartu vertikal) → jadwal
(satu kartu, waktu besar, peta satu ketuk di bawah) → galeri kecil
(3 foto vertikal) → RSVP → amplop → penutup.
- Cover: nama + tanggal, TANPA foto besar di atas nama.
- Doa pembuka: teks intro pasangan (dari settings.intro) sebagai blok
  doa/ayat pembuka — tidak mengarang ayat; memakai data tenant.
- Pasangan: dua kartu vertikal (satu per mempelai), bukan kartu
  horizontal seperti Senja.
- Jadwal: SATU kartu (Akad + Resepsi dalam satu kartu, waktu besar),
  tautan peta satu ketuk di bawah kartu. Countdown KECIL di bawah jadwal
  (bukan countdown besar di hero seperti Senja).
- Galeri: strip vertikal 3 foto (seni CSS saja; tanpa foto orang, tanpa
  foto AI — Milestone 4 foto stock belum termasuk).
- RSVP, amplop, penutup: sama fungsinya dengan Senja, ditata ulang
  dengan token Khusyuk (ruang lebih lega, tanpa bayangan kartu yang
  berat).

## Gerak (3D, CSS keyframes saja — seperti Milestone 1)
- Restrained dan khidmat. TIDAK BOLEH ada animasi festive (tidak ada
  confetti, pantulan meriah, atau gerakan cepat).
- Garis doa: tumbuh perlahan dari atas ke bawah saat cover terlihat
  (scaleY, 1.2s, sekali jalan).
- Kartu pasangan & jadwal: masuk dengan tilt 3D yang sangat pelan
  (rotateX kecil, 0.8s, stagger tipis) — sama mekanismenya dengan
  card-enter-3d tema 1, tapi lebih lambat dan lebih kecil sudutnya.
- Section reveal: fade-up pelan saat masuk viewport (seperti tema 1).
- Semua dimatikan di prefers-reduced-motion; konten terlihat tanpa JS.

## Data
Demo couple tetap "Aksara & Kirana", Sabtu 20 Mar 2027 (fiktif, SAMPLE).
Tema dipilih per tenant (settings.theme = 'khusyuk'); demo preview via
`?theme=khusyuk` (override client-side, tanpa ubah database).
