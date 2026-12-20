# Arsitektur

- `client/` adalah SPA React. `/:slug` menampilkan undangan tenant dan `/admin` menyediakan login serta pengelolaan. Vite meneruskan `/api` saat pengembangan.
- `server/` menyajikan API JSON dan, bila tersedia, `client/dist`. SQLite memakai `better-sqlite3`, foreign key, dan mode WAL.
- Tabel `tenants` memiliki undangan, RSVP, item galeri, dan sesi server-side. Tenant ditemukan lewat slug (publik dan login); login juga memverifikasi bahwa email pemilik memang milik tenant tersebut. Tidak ada pencarian tenant berdasarkan email saja. Query data tenant memakai `tenant_id`. Operasi pembaruan dan penghapusan tetap menyertakan `tenant_id`.
- Sesi admin memakai token acak dalam cookie httpOnly dan SameSite Strict; database hanya menyimpan hash token. Kata sandi di-hash dengan scrypt dan salt acak.
- RSVP publik memakai tautan tamu sebagai kredensial terbatas bernama yang ditandatangani server dan memiliki masa berlaku. Admin yang telah login membuat tautan tersebut. Token itu memberi izin hanya untuk satu undangan; nama tamu diambil dari token. Satu tamu mempunyai satu RSVP per undangan dan dapat memperbaruinya melalui tautan yang sama.
- Tautan tamu dibangun dari `PUBLIC_ORIGIN` yang dikonfigurasi, bukan header Host. Pada development, fallback ialah `http://localhost:3001`.
- Tenant SAMPLE dibuat satu kali saat server dimulai dengan kata sandi admin acak yang tidak diketahui. Data ini hanya untuk demo visual fiktif.

Implementasi saat ini adalah starter satu proses. Sebelum deployment produksi, tambahkan pembatasan laju login dan RSVP, perlindungan CSRF yang sesuai untuk origin lain, konfigurasi HTTPS dan cookie aman, backup serta pemulihan, dan pembersihan sesi kedaluwarsa.
