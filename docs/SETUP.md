# Menjalankan secara lokal

Perlu Node 22 dan npm. Jika belum tersedia di PATH:

```sh
export PATH="$HOME/.nvm/versions/node/v22.14.0/bin:$PATH"
```

Pasang dependensi dan buat build klien:

```sh
cd server && npm install
cd ../client && npm install && npm run build
```

Jalankan API sekaligus klien hasil build:

```sh
cd ../server
npm start
```

Buka `http://localhost:3001/sample` untuk demo fiktif berlabel SAMPLE. Database dibuat otomatis di `server/data/app.db`. Kata sandi admin tenant demo dibuat acak dan tidak dicetak maupun disimpan di source. Buat tenant sendiri, lalu masuk melalui `/admin` dengan slug tenant + email pemilik + kata sandi (login tidak bisa hanya dengan email):

```sh
cd server
npm run create-tenant -- my-wedding "My Wedding" me@example.com "<PASSWORD_ANDA_MINIMAL_12_KARAKTER>"
```

Kata sandi pada contoh adalah placeholder; gunakan kata sandi pribadi dengan sedikitnya 12 karakter. Argumen perintah dapat terlihat pada riwayat shell dan daftar proses, jadi gunakan sesi shell privat pada mesin bersama. Perintah mencetak URL publik. Admin dapat membuat undangan, menambah seni CSS, membuat tautan tamu bertanda tangan, dan membaca RSVP.

Untuk pengembangan klien terpisah, jalankan `npm run dev` di `client/` dan `server/`. Buka `http://localhost:5173/sample`; Vite meneruskan `/api` ke port 3001. Tautan tamu dari API memakai port 3001 yang menyajikan klien hasil build.

Untuk deployment, atur `PUBLIC_ORIGIN` ke origin HTTPS publik (tanpa slash akhir), `NODE_ENV=production`, `SESSION_SECRET` dengan nilai acak panjang, `DB_PATH` ke lokasi persisten yang dapat ditulis, dan `PORT` sesuai kebutuhan. `.env.example` hanya contoh; Node tidak memuatnya secara otomatis. Berikan variabel melalui environment atau process manager. Buat ulang build klien sebelum menjalankan server.
