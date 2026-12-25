# Arsitektur

- `client/` adalah SPA React. `/:slug` menampilkan undangan tenant dan `/admin` menyediakan login serta pengelolaan. Vite meneruskan `/api` saat pengembangan.
- `server/` menyajikan API JSON dan, bila tersedia, `client/dist`. SQLite memakai `better-sqlite3`, foreign key, dan mode WAL.
- Tabel `tenants` memiliki undangan, RSVP, item galeri, dan sesi server-side. Tenant ditemukan lewat slug (publik dan login); login juga memverifikasi bahwa email pemilik memang milik tenant tersebut. Tidak ada pencarian tenant berdasarkan email saja. Query data tenant memakai `tenant_id`. Operasi pembaruan dan penghapusan tetap menyertakan `tenant_id`.
- Sesi admin memakai token acak dalam cookie httpOnly dan SameSite Strict; database hanya menyimpan hash token. Kata sandi di-hash dengan scrypt dan salt acak.
- RSVP publik memakai tautan tamu sebagai kredensial terbatas bernama yang ditandatangani server dan memiliki masa berlaku. Admin yang telah login membuat tautan tersebut. Token itu memberi izin hanya untuk satu undangan; nama tamu diambil dari token. Satu tamu mempunyai satu RSVP per undangan dan dapat memperbaruinya melalui tautan yang sama.
- Tautan tamu dibangun dari `PUBLIC_ORIGIN` yang dikonfigurasi, bukan header Host. Pada development, fallback ialah `http://localhost:3001`.
- Tenant SAMPLE dibuat satu kali saat server dimulai dengan kata sandi admin acak yang tidak diketahui. Data ini hanya untuk demo visual fiktif.

Fase D menambahkan migrasi aditif: `tenants.tier` (default `dasar`), tabel `guests`, serta `gallery_items.photo_url`, `hidden`, dan `sort_order`. Database lama mempertahankan `css_art NOT NULL`; foto baru memakai penanda `photo`. Tenant SAMPLE baru dibuat sebagai Premium, sedangkan tenant SAMPLE yang sudah ada tidak diubah otomatis.

Admin memakai satu kerangka empat tab: Link, Tamu, Galeri, Pengaturan. Semua endpoint `/api/admin/*` membutuhkan sesi dan mengambil tenant hanya dari middleware `auth`. Pengaturan divalidasi dengan allowlist umum dan khas tema; Dasar hanya Senja, Premium tiga tema. Upload PNG/JPEG/WebP dibatasi 5 MB per berkas dan 20 item galeri per tenant, disimpan di `server/uploads/<tenantId>/` yang diabaikan Git. Daftar tamu menggabungkan RSVP berdasarkan nama undangan dan tenant. Login dibatasi lima kegagalan per slug+IP selama 15 menit; email/tenant yang tidak ditemukan tetap menjalankan scrypt dummy.

Implementasi masih satu proses. Sebelum deployment produksi, siapkan backup dan pemulihan, pembersihan sesi kedaluwarsa, serta strategi rate limit lintas proses bila aplikasi diskalakan.
