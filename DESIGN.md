# Kontrak desain — Senja di Taman

Kelas landing page: standar, Utopy skill v0.2. [MISSING] TEMPLATE-DESIGN.md rumah, standard.md, dan linter DESIGN.md tidak tersedia di mesin ini; dokumen ini disusun dari brief owner, bukan dari isi referensi tersebut.

## Konten dan alasan

[VERIFIED] Produk ialah SaaS undangan pernikahan digital. Audiens publik ialah tamu yang membutuhkan nama pasangan, tanggal, waktu, lokasi, dan RSVP. Admin mengelola undangan, tautan tamu, RSVP, dan galeri. Aset visual yang diizinkan hanya seni CSS. Data demo adalah fiksi berlabel SAMPLE.

[ASSUMPTION] Tiga sifat arah visual: hangat, tenang, jelas. Artefak relevan: undangan cetak, taman, dan langit senja. Properti yang dipindahkan: komposisi editorial, warna tanah, bidang matahari dan bukit dari CSS; tidak memakai foto atau ilustrasi orang. Matahari dan bukit pada cover adalah satu elemen utama yang diingat.

## Token master

- Ivory `#FAF6EF`: latar utama.
- Terracotta `#B4552D`: aksi dan aksen.
- Deep green `#1E3A2F`: teks dan latar bagian lokasi/footer.
- Pale sage `#E9ECDF`: latar pengantar dan RSVP.
- Warm paper `#FFFDF8`: kartu dan input.
- Fraunces: judul/display; Plus Jakarta Sans: isi dan kontrol; fallback Georgia/sans-serif.
- Spasi utama: 8, 16, 24, 40, 60, 100 px sesuai ruang; radius besar hanya bidang seni cover. Border kartu 1 px, bayangan halus hanya form/login.
- Gerak: scroll halus bawaan; reduced motion mematikannya. Fokus terlihat 3 px terracotta. Target sentuh aksi primer minimum 48 px.

## Struktur dan penerimaan

Cover memuat nama, tanggal, countdown, dan aksi menuju rincian. Bagian berikutnya: pengantar, dua acara, lokasi dan tautan peta, galeri CSS, RSVP, amplop digital, footer. Halaman publik satu alur scroll. Pada 390 px semua kolom penting menjadi satu kolom. Dashboard memakai navigasi dan tabel yang dapat digulir pada layar sempit. State loading, tidak ditemukan, respons formulir, dan kosong RSVP memiliki pesan.

[ASSUMPTION] Pengarahan visual ini sesuai brief. [MISSING] Tinjauan render pada 390/768/1024/1440 dan lint kontrak Utopy belum dilakukan.
