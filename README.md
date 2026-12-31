# Portal Dinas

Template situs pelayanan publik berbahasa Indonesia. CodeIgniter 4.7 menangani rute, sesi admin, penyimpanan SQLite dan proteksi CSRF. React 19 menyajikan halaman publik dan dashboard. Ikon Lucide dan font Plus Jakarta Sans dimuat dari aset lokal.

## Menjalankan proyek

Gunakan PHP 8.2 atau lebih baru dengan intl, mbstring dan pdo_sqlite. Pastikan PHP dapat menulis di folder writable.

### Mengambil proyek dari GitHub

Jika menggunakan Git, buka terminal dan jalankan perintah berikut.

```sh
git clone https://github.com/ketorom23/portal-dinas.git
cd portal-dinas
```

Jika menggunakan **Code → Download ZIP**, ekstrak arsip dan buka terminal di folder yang berisi `spark` dan `composer.json`.

Baik hasil kloning maupun ZIP dari GitHub memerlukan instalasi dependensi PHP dengan Composer.

```sh
composer install --no-dev
```

Jika menggunakan paket distribusi yang sudah menyertakan `vendor/autoload.php`, lewati instalasi Composer. Aset React siap pakai ada di `public/build`. Node.js hanya diperlukan untuk membangun ulang aset setelah mengubah kode antarmuka.

### Membuat admin dan menjalankan server

Pada instalasi baru, buat akun admin lokal satu kali.

```sh
php spark portal:admin
```

Simpan kata sandi acak yang dicetak di terminal. Nama pengguna adalah `admin`. Jika akun sudah tersedia, langsung jalankan server.

```sh
php spark serve
```

- Beranda ada di [localhost:8080](http://localhost:8080/).
- Dashboard ada di [localhost:8080/admin](http://localhost:8080/admin).
- Untuk menghentikan server tekan Ctrl+C.
- Untuk mengganti kata sandi jalankan `php spark portal:admin --reset`. Sesi lama kehilangan akses admin.

## Mengelola tampilan

Pilih **Template** di dashboard. Klik **Pratinjau** untuk melihat versi desktop atau ponsel. **Terapkan** langsung mengubah situs publik. Muat ulang tab publik yang sudah terbuka. Untuk kembali ke desain lama, terapkan lagi template sebelumnya.

| Template | Tata letak |
| --- | --- |
| Nusantara | Ilustrasi panorama, pencarian dan enam pintasan layanan |
| Cakrawala | Profil dua kolom, panel layanan dengan keterangan |
| Warta | Berita utama, daftar berita pendamping dan layanan |

Gunakan menu **Profil dinas** untuk mengganti nama dinas, daerah, alamat kantor, email, telepon, jam layanan dan deskripsi. Identitas Sukaraya, kontak, berita dan prosedur layanan merupakan contoh fiktif. Tombol pengajuan membuka aplikasi email pengguna. Situs ini belum memiliki sistem tiket atau pelacakan permohonan.

## Mengubah konten dan desain

- `frontend/content.js` menyimpan data layanan, berita, pengumuman dan nama template. Berita ketiga digunakan sebagai pengumuman. Pertahankan setidaknya tiga berita untuk tampilan Warta.
- `frontend/main.jsx` berisi komponen situs publik. `frontend/Admin.jsx` berisi komponen dashboard. `frontend/style.css` mengatur warna dan responsivitas.
- `public/lambang.svg` adalah contoh logo. Ganti dengan logo dinas. Ilustrasi di folder public dijelaskan dalam ILUSTRASI.md.
- `app/Libraries/PortalStore.php` mendefinisikan profil awal. Akun, profil yang disimpan dan template aktif berada di `writable/portal.sqlite`. Cadangkan berkas ini terpisah dari repositori.

Setelah mengubah sumber React atau CSS, gunakan Node.js 22.12+ dan npm untuk membangun ulang aset.

```sh
npm ci
npm run build
```

Gunakan `npm run watch` selama pengembangan. Muat ulang peramban setelah build selesai.

## Memasang di hosting

Arahkan document root ke subfolder `public/`. Aktifkan rewrite untuk CodeIgniter. Salin `env` menjadi `.env` di akar proyek, sesuaikan domain dan gunakan HTTPS.

```ini
CI_ENVIRONMENT = production
app.baseURL = 'https://dinas.example/'
cookie.secure = true
```

Buat admin melalui terminal di server. Ganti seluruh konten contoh dan alamat email sebelum mengumumkan situs ke warga. Untuk GitHub, abaikan file .env, database lokal, sesi, vendor dan node_modules sesuai .gitignore.

