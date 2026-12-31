import { FileSearch, MessagesSquare, ChartNoAxesCombined, AtSign, RadioTower, ShieldCheck, Building2, MonitorSmartphone } from 'lucide-react'

export const themes = [
  { id: 'nusantara', name: 'Nusantara', description: 'Pencarian dan akses cepat ke layanan warga.', palette: ['#006452','#1b936a','#ffc94b'] },
  { id: 'cakrawala', name: 'Cakrawala', description: 'Profil instansi dengan panel layanan terperinci.', palette: ['#142e59','#1765ba','#72c7e4'] },
  { id: 'warta', name: 'Warta', description: 'Berita utama dan informasi terkini di depan.', palette: ['#762524','#c25936','#e3ba76'] }
]

export const services = [
  [FileSearch, 'Informasi Publik', 'PPID', 'Ajukan permintaan dokumen atau informasi publik melalui PPID.', 'Jelaskan informasi yang dibutuhkan, tujuan penggunaan, serta cara Anda ingin menerima jawaban.'],
  [MessagesSquare, 'Pengaduan', 'Aspirasi warga', 'Sampaikan keluhan atau usulan terkait pelayanan pemerintah daerah.', 'Sebutkan lokasi, waktu kejadian, dan uraian masalah. Hindari menyertakan data pribadi pihak lain.'],
  [ChartNoAxesCombined, 'Satu Data', 'Statistik daerah', 'Minta data sektoral untuk perencanaan, penelitian, atau kegiatan masyarakat.', 'Tuliskan nama indikator, wilayah, periode, serta format data yang dibutuhkan.'],
  [AtSign, 'Email Dinas', 'Untuk aparatur', 'Ajukan akun surel instansi atau minta bantuan pemulihan akses.', 'Sebutkan unit kerja dan kontak penanggung jawab. Jangan kirim kata sandi atau kode verifikasi.'],
  [RadioTower, 'Akses Internet', 'Jaringan publik', 'Laporkan gangguan atau usulkan titik akses internet untuk fasilitas umum.', 'Cantumkan nama fasilitas, alamat, dan kondisi jaringan saat ini.'],
  [ShieldCheck, 'Keamanan Siber', 'Insiden digital', 'Laporkan indikasi penipuan atau penyalahgunaan akun layanan daerah.', 'Sampaikan kronologi singkat dan waktu kejadian tanpa mengirim informasi rahasia.'],
  [Building2, 'Kunjungan Dinas', 'Agenda', 'Atur kunjungan belajar atau koordinasi dengan dinas.', 'Tulis nama lembaga, tujuan, jumlah peserta, dan usulan waktu kunjungan.'],
  [MonitorSmartphone, 'Literasi Digital', 'Pelatihan', 'Usulkan kegiatan literasi digital untuk sekolah atau komunitas.', 'Cantumkan topik, perkiraan jumlah peserta, lokasi, dan pilihan tanggal.']
].map(([icon,title,tag,body,steps],i)=>({icon,title,tag,body,steps,color:i%6}))

export const news = [
  {title:'Pendampingan layanan digital kini hadir di kantor kecamatan',tag:'Pelayanan',date:'18 Juni 2026',image:'layanan.png',body:'Warga yang membutuhkan bantuan untuk mengakses layanan digital dapat berkonsultasi dengan petugas di kantor kecamatan. Petugas akan mendampingi warga mencari informasi publik, menyiapkan permohonan, dan menggunakan kanal pengaduan.',more:'Bawa perangkat yang biasa digunakan untuk mengakses layanan. Selama pendampingan, masukkan kata sandi dan kode verifikasi secara mandiri.'},
  {title:'Relawan dan warga tanam pohon di ruang terbuka hijau',tag:'Kegiatan',date:'14 Juni 2026',image:'warga.png',body:'Warga bersama relawan menanam bibit pohon di taman kota. Kegiatan ini juga menjadi kesempatan untuk mengenalkan kanal pelaporan kondisi fasilitas umum.',more:'Warga dapat mengirimkan informasi lokasi tanaman yang perlu dirawat melalui layanan pengaduan.'},
  {title:'Jadwal konsultasi informasi publik di kantor dinas',tag:'Pengumuman',date:'10 Juni 2026',image:'kantor.png',body:'Meja layanan informasi menerima konsultasi pada hari kerja. Petugas siap membantu mengidentifikasi jenis dokumen dan unit yang mengelola informasi.',more:'Untuk mengatur jadwal kunjungan, hubungi petugas melalui telepon atau surel dinas.'}
]
