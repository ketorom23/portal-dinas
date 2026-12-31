# Portal Dinas

Template situs pelayanan publik berbahasa Indonesia. CodeIgniter 4.7 menangani rute, sesi admin, penyimpanan SQLite dan proteksi CSRF. React 19 menyajikan halaman publik dan dashboard. Ikon Lucide dan font Plus Jakarta Sans dimuat dari aset lokal.

## Menjalankan proyek

Gunakan PHP 8.2 atau lebih baru dengan intl, mbstring, fileinfo dan pdo_sqlite. Pastikan PHP dapat menulis di folder writable.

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

## Mengelola konten

Buka [dashboard admin](http://localhost:8080/admin). Pada ponsel, gunakan pilihan menu di bawah identitas dinas.

- **Berita**. Siapkan kategori melalui [Kategori berita](http://localhost:8080/admin#kategori). Pilih [Tulis berita](http://localhost:8080/admin#berita/baru), isi judul, kategori, tanggal, teks dan sampul opsional. Mengganti nama kategori memperbarui semua berita terkait. Untuk menghapus kategori, pindahkan seluruh berita termasuk draf terlebih dahulu.
- **Kegiatan**. Isi tanggal, waktu setempat dan lokasi. Agenda mendatang diurutkan dari tanggal terdekat, dilanjutkan kegiatan terdahulu.
- **Galeri**. Buat album sampai 12 foto. Pilih beberapa berkas sekaligus atau tambahkan lewat Edit. Foto pertama menjadi sampul. Pengunjung dapat memakai tombol panah atau putar otomatis.
- **Pengumuman**, **Dokumen**, **Layanan**, dan **Tanya jawab** memiliki formulir tersendiri. Untuk dokumen, unggah satu PDF. Untuk layanan, pilih ikon dan jelaskan cara mengajukan.
- **Simpan draf** menyimpan konten untuk admin. **Terbitkan** langsung menampilkan konten pada situs publik. Tanggal tampilan berfungsi sebagai keterangan dan urutan, bukan jadwal otomatis. Gunakan **Jadikan draf** untuk menarik konten. **Hapus** juga menghapus lampiran terkait.
- Buka detail di halaman publik dan pilih **Salin tautan** untuk membagikan konten. Tautan berhenti menampilkan detail jika konten ditarik atau dihapus.

Gambar menerima JPG, PNG dan WebP hingga 24 megapiksel. Batas per berkas 2 MB, termasuk PDF. Jika unggahan album mencapai batas PHP, simpan dalam beberapa tahap. Periksa pengaturan `upload_max_filesize`, `post_max_size` dan `max_file_uploads` di server.

## Data dan pembaruan situs

Saat pertama kali halaman dibuka, tabel konten dan lampiran ditambahkan otomatis ke `writable/portal.sqlite`. Data awal berasal dari `app/Database/portal-seed.json` dan hanya dimuat saat inisialisasi. Database juga memuat akun, profil, tema, foto dan PDF. Cadangkan database saat tidak ada penulisan dan pertahankan berkas lokal ini saat memperbarui kode. Jangan sertakan database dalam repositori atau arsip publik.

Ketiga template memakai konten yang sama. Perubahan melalui admin muncul ketika halaman publik dimuat ulang. Animasi mengikuti pengaturan pengurangan gerak perangkat.

## Mengubah desain

- `frontend/main.jsx` berisi antarmuka publik. `frontend/Admin.jsx` dan `frontend/Cms.jsx` menangani dashboard serta editor.
- `frontend/style.css` dan `frontend/portal.css` mengatur warna, animasi dan tata letak responsif.
- `public/lambang.svg` adalah contoh logo. Ilustrasi dijelaskan di ILUSTRASI.md.
- `app/Libraries/Publications.php` mengelola konten dan lampiran. `app/Libraries/PortalStore.php` mendefinisikan pengaturan awal.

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

