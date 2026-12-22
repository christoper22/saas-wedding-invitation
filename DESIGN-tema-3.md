# DESIGN — Tema 3 "Ruang Putih" (modern minimal) — UndangKita

Status: SPEK BUILD. Arah kreatif dari Weddy, 20 Des 2026 15:23 WIB
(MWF-20261220-001, Fase 2). Bukan karangan — semua di bawah ini dari
arahan Weddy; yang berlabel [ASSUMPTION] adalah tafsir implementasi
yang masih menunggu uji render.

## Thesis
Berani kosong. Percaya diri lewat kekosongan — satu ide per layar,
terbaca dalam 10 detik. Tanpa ornamen, tanpa kutipan panjang.

## Palet [ASSUMPTION — menunggu uji render]
- White `#FFFFFF`: latar utama.
- Ink `#1A1A1A`: teks.
- Grey `#F4F4F2`: latar selingan.
- Single accent `#A34E2E` (dark terracotta): SATU tombol berwarna saja.
  Semua tombol lain putih dengan garis tipis. Tidak ada warna aksen kedua.

## Tipografi
- Judul/display: Fraunces (sama seperti tema 1).
- Isi/kontrol: Plus Jakarta Sans.
- Satu kalimat besar di hero (nama pasangan sebagai kalimat besar).

## Elemen khas (signature)
Satu tombol berwarna saja (aksen terracotta gelap). Semua tombol lain
putih dengan garis tipis. Tanpa bayangan kartu. Ruang sebagai satu-satunya
pemisah antar-section (tanpa garis/divider tebal, tanpa ornamen).

## Struktur section (varian struktural, bukan ganti warna Senja)
Urutan: cover → info cepat (3 baris) → nama pasangan saja → jadwal +
peta satu baris → galeri strip horizontal (swipe) → RSVP tersingkat →
amplop → penutup satu baris.
- Cover: satu kalimat besar (nama pasangan), satu foto kecil di samping
  (seni CSS, BUKAN full-bleed), satu tombol. Tanpa countdown besar,
  tanpa kutipan panjang, tanpa ornamen.
- Info cepat: 3 baris (tanggal, waktu, tempat) — ringkas.
- Pasangan: nama saja (tanpa kartu, tanpa foto besar).
- Jadwal + peta: satu baris (jadwal dan tautan peta sejajar, ringkas).
- Galeri: strip horizontal yang bisa di-swipe (scroll horizontal,
  seni CSS saja; tanpa foto orang, tanpa foto AI — Milestone 4 belum
  termasuk).
- RSVP: formulir tersingkat (nama + kehadiran + pesan, ringkas).
- Amplop, penutup: satu baris penutup. Tanpa countdown besar.

## Gerak (3D, CSS keyframes saja — seperti Milestone 1)
- Restrained dan minimal. TIDAK BOLEH hanya simple fade — gerak harus
  terasa tapi tenang: kartu/galeri masuk dengan tilt 3D yang sangat
  kecil + geser horizontal yang pelan (bukan sekadar opacity).
- Hero: kalimat besar masuk dengan translateY kecil + fade (0.6s,
  sekali jalan). Foto kecil di samping masuk dengan tilt 3D halus.
- Galeri strip: kartu masuk berurutan (stagger) dengan tilt 3D kecil
  saat strip terlihat.
- Section reveal: fade-up pelan saat masuk viewport (seperti tema 1).
- Semua dimatikan di prefers-reduced-motion; konten terlihat tanpa JS.

## Data
Demo couple tetap "Aksara & Kirana", Sabtu 20 Mar 2027 (fiktif, SAMPLE).
Tema dipilih per tenant (settings.theme = 'ruang-putih'); demo preview via
`?theme=ruang-putih` (override client-side, tanpa ubah database).
