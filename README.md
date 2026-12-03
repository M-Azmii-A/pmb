# Portal PMB STIKES Andalusia — Panduan & Daftar Akses Login

Dokumentasi ringkas mengenai cara masuk sebagai **Admin** maupun **Calon Mahasiswa (Siswa)**, alur seleksi (**Kelulusan Seleksi Berkas / Kelayakan Tes** lalu **Kelulusan Akhir**), fitur detail pengumuman, serta daftar 15 akun pendaftar bawaan pada sistem PMB STIKES Andalusia.

---

## 1. Akses Login Admin

Aplikasi tidak menyimpan kata sandi bawaan secara *hardcoded* demi keamanan. Tersedia dua cara mengaktifkan dan masuk sebagai Admin:

### A. Aktivasi Langsung via Antarmuka (First-Run Setup)
1. Buka halaman utama portal (`/login`).
2. Jika belum ada akun Admin yang aktif dan `ADMIN_PASSWORD` tidak disetel di *environment*, pilih tab **Aktivasi Admin Pertama Kali**.
3. Masukkan **Nama Admin**, **Email Admin** (saran: `admin@stikesandalusia.ac.id`), dan **Kata Sandi Admin** (minimal 8 karakter).
4. Setelah disimpan, akun Admin langsung aktif dan tersimpan dalam bentuk hash aman (`scrypt`) di server.

### B. Konfigurasi via Environment / Secrets
Atur variabel berikut di file `.env` atau panel Secrets server:
```env
ADMIN_EMAIL=admin@stikesandalusia.ac.id
ADMIN_PASSWORD=<kata-sandi-admin-yang-kuat>
SESSION_SECRET=<opsional-secret-minimal-16-karakter>
SEED_STUDENT_PASSWORD=<opsional-sandi-awal-untuk-15-akun-siswa-bawaan>
```
Jika `ADMIN_PASSWORD` disetel, Anda dapat langsung masuk melalui tab **Masuk** menggunakan `ADMIN_EMAIL` dan `ADMIN_PASSWORD` tersebut.

---

## 2. Akses Login Calon Mahasiswa (Siswa)

Tersedia **tiga cara** untuk masuk ke portal Calon Mahasiswa:

### A. Langsung Masuk ke Salah Satu dari 15 Akun Siswa Bawaan (Tab "Aktivasi Akun Siswa")
Demi keamanan, ke-15 akun siswa bawaan belum memiliki kata sandi awal di kode sumber (`hasPassword: false`). Anda dapat langsung mengaktifkan dan masuk ke akun siswa mana pun dari daftar tabel di bawah **tanpa harus login sebagai Admin terlebih dahulu**:
1. Buka halaman `/login` lalu klik tab **Aktivasi Akun Siswa**.
2. Pilih salah satu pendaftar pada **Bagian 4** di bawah, lalu masukkan **Nomor Pendaftaran** (contoh: `AND-2026-00205`) dan **Email Terdaftar** (contoh: `bintang.pratama@email.com`).
3. Buat **Kata Sandi Baru** (minimal 6 karakter), lalu klik **Aktifkan Sandi & Masuk Portal**.
4. Sistem akan menyimpan sandi Anda dan langsung masuk ke dashboard siswa tersebut. Untuk login selanjutnya, gunakan tab **Masuk** dengan Email / No. Pendaftaran dan kata sandi yang sudah Anda buat.
> Catatan keamanan: Akun yang sudah pernah diaktifkan tidak dapat diklaim ulang lewat tab aktivasi.

### B. Daftar Mandiri sebagai Pendaftar Baru (Tab "Daftar Akun")
1. Klik tab **Daftar Akun** di halaman `/login`.
2. Isi Nama Lengkap, Email, dan Kata Sandi (minimal 6 karakter).
3. Sistem otomatis membuatkan nomor registrasi baru (`AND-2026-xxxxx`) dan mengarahkan Anda ke dashboard siswa untuk mengisi biodata, dokumen, dan pembayaran.

### C. Reset / Pengaturan Sandi oleh Admin atau Environment
- **Melalui Admin:** Masuk sebagai Admin → buka **Data Pendaftar → Kelola / Edit → Biodata & Akun → Reset Kata Sandi Siswa**, lalu klik **Simpan Semua Perubahan**.
- **Melalui `.env`:** Jika `SEED_STUDENT_PASSWORD` disetel di server (minimal 6 karakter), seluruh akun bawaan yang belum memiliki sandi otomatis dapat langsung login lewat tab **Masuk**.

---

## 3. Alur Seleksi & Fitur Portal

1. **Tahap Kelengkapan Persyaratan:** Calon mahasiswa melengkapi Data Diri & Pilihan Prodi, mengunggah seluruh Dokumen wajib, dan melunasi tagihan wajib hingga diverifikasi oleh Admin.
2. **Tahap 1 — Seleksi Berkas & Kelayakan Mengikuti Tes:** Setelah berkas & keuangan lengkap, panitia menetapkan status **Lulus Seleksi Berkas** (*lolos untuk mengikuti tes*) atau **Tidak Lulus Seleksi Berkas** melalui menu **Admin → Verifikasi → Bagian 03** atau **Admin → Data Pendaftar → Kelola / Edit → Tab Seleksi & Kelulusan**.
   - Jika **Lulus Seleksi Berkas**: Siswa dinyatakan **Lolos untuk Mengikuti Tes**, dan akses **Cetak Kartu Peserta (PDF)** otomatis terbuka.
   - Jika **Tidak Lulus Seleksi Berkas**: Akses cetak kartu **tetap terkunci** dan catatan alasan ditampilkan pada dashboard maupun halaman pengumuman siswa.
3. **Tahap 2 — Penetapan Kelulusan Akhir:** Panitia menetapkan status **Kelulusan Akhir** (`Lulus Seleksi` / `Tidak Lulus`) tanpa ujian CBT online di portal.
4. **Pengumuman Interaktif (Klik untuk Detail):** Seluruh pengumuman pada Dashboard maupun halaman `/pengumuman` dapat diklik untuk membuka modal detail lengkap beserta navigasi antar-pengumuman dan kontak Sekretariat PMB. Portal juga mendukung 3 bahasa (**Indonesia**, **English**, **中文**).

---

## 4. Daftar 15 Akun Siswa Bawaan (Siap Diaktifkan & Diuji)

Gunakan kombinasi **No. Pendaftaran** + **Email Login** pada tabel berikut di tab **Aktivasi Akun Siswa** untuk menguji tiap skenario alur seleksi:

| No | No. Pendaftaran | Nama Lengkap | Email Login | Program Studi | Tahap 1: Kelayakan Tes (Seleksi Berkas) | Tahap 2: Kelulusan Akhir |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `AND-2026-00201` | Keisha Azzahra | `keisha.azzahra@email.com` | S1 Ilmu Keperawatan | Menunggu (biodata & berkas belum lengkap) | Dalam Proses |
| 2 | `AND-2026-00202` | Tari Wulandari | `tari.wulandari@email.com` | D3 Kebidanan | **Lolos untuk Tes** (`Lulus Seleksi Berkas`) | **Lulus Seleksi** |
| 3 | `AND-2026-00203` | Reza Mahendra Putra | `reza.mahendra@email.com` | S1 Farmasi | Menunggu verifikasi dokumen & bayar Admin | Dalam Proses |
| 4 | `AND-2026-00204` | Clarissa Stefani Halim | `clarissa.halim@email.com` | D3 Teknologi Laboratorium Medis | **Lolos untuk Tes** (`Lulus Seleksi Berkas`) | **Tidak Lulus** |
| 5 | `AND-2026-00205` | Bintang Pratama | `bintang.pratama@email.com` | S1 Kesehatan Masyarakat | **Lolos untuk Tes** *(Kartu Peserta terbuka)* | Menunggu Kelulusan Akhir |
| 6 | `AND-2026-00206` | Hana Salsabila | `hana.salsabila@email.com` | S1 Administrasi Rumah Sakit | **Lolos untuk Tes** (`Lulus Seleksi Berkas`) | **Lulus Seleksi** |
| 7 | `AND-2026-00207` | Ilham Kurniawan | `ilham.kurniawan@email.com` | S1 Ilmu Keperawatan | **Menunggu Penetapan** *(berkas & bayar sudah lengkap)* | Terkunci hingga lolos berkas |
| 8 | `AND-2026-00208` | Larasati Widyaningrum | `larasati.widya@email.com` | D3 Teknologi Laboratorium Medis | **Lolos untuk Tes** *(Kartu Peserta terbuka)* | Menunggu Kelulusan Akhir |
| 9 | `AND-2026-00209` | Kevin Nathanael | `kevin.nathanael@email.com` | S1 Farmasi | **Lolos untuk Tes** (`Lulus Seleksi Berkas`) | **Lulus Seleksi** |
| 10 | `AND-2026-00210` | Naufal Hakim | `naufal.hakim@email.com` | S1 Administrasi Rumah Sakit | **Tidak Lolos untuk Tes** (`Tidak Lulus Seleksi Berkas`) | Terhenti |
| 11 | `AND-2026-00211` | Cindy Permata Hati | `cindy.permata@email.com` | S1 Kesehatan Masyarakat | **Lolos untuk Tes** (`Lulus Seleksi Berkas`) | **Lulus Seleksi** |
| 12 | `AND-2026-00212` | Yoga Aditya Permana | `yoga.aditya@email.com` | S1 Ilmu Keperawatan | **Lolos untuk Tes** (`Lulus Seleksi Berkas`) | **Tidak Lulus** |
| 13 | `AND-2026-00213` | Melati Kusuma | `melati.kusuma@email.com` | S1 Farmasi | Menunggu (berkas pending, tagihan belum lunas) | Dalam Proses |
| 14 | `AND-2026-00214` | Darmawan Susilo | `darmawan.susilo@email.com` | S1 Administrasi Rumah Sakit | **Lolos untuk Tes** *(Kartu Peserta terbuka)* | Menunggu Kelulusan Akhir |
| 15 | `AND-2026-00215` | Sekar Ayu Ningtyas | `sekar.ningtyas@email.com` | D3 Kebidanan | Menunggu (pendaftar baru, biodata & berkas kosong) | Dalam Proses |

---

## 5. Daftar Rute Halaman

### Rute Umum & Calon Mahasiswa
| Path | Halaman |
| :--- | :--- |
| `/login` | Halaman Masuk, Aktivasi Akun Siswa, Daftar Akun, & Aktivasi Admin |
| `/dashboard` | Dashboard Calon Mahasiswa (termasuk Pengumuman yang dapat diklik) |
| `/datadiri` | Formulir Data Diri & Pilihan Prodi |
| `/dokumen` | Unggah & Status Kelengkapan Dokumen |
| `/keuangan` | Tagihan, Rekening Tujuan, & Bukti Pembayaran |
| `/progres` | Linimasa Progres Seleksi 5 Tahap (Data, Berkas, Bayar, Kelayakan Tes, Kelulusan) |
| `/cetakkartu` | Pratinjau & Unduh Kartu Peserta PDF (terbuka setelah Lolos untuk Tes) |
| `/pengumuman` | Papan Pengumuman Detail (Klik untuk membaca), Status Kelayakan Tes, & Kelulusan Akhir |

### Rute Panel Admin
| Path | Halaman |
| :--- | :--- |
| `/admin` | Beranda & Ringkasan Statistik Admin |
| `/admin/pendaftar` | Data Pendaftar (CRUD, Reset Sandi, Kelayakan Tes, Kelulusan, PDF) |
| `/admin/verifikasi` | Antrean Verifikasi Dokumen, Pembayaran & Penetapan Kelayakan Tes |
| `/admin/verifikasi/dokumen` | Antrean Verifikasi Dokumen & Penetapan Kelayakan Tes |
| `/admin/verifikasi/pembayaran` | Antrean Verifikasi Pembayaran |
| `/admin/pengumuman` | Kelola Pengumuman Portal |
| `/admin/master` | Konfigurasi Prodi, Jalur, Rekening Bank, & Template Persyaratan |
| `/admin/pengaturan` | Pengaturan Identitas Kampus, Jadwal & Reset Data Simulasi |

---

## 6. Perintah Pengembangan & Uji

```bash
npm run dev      # Menjalankan backend Express + frontend Vite pada port 3000
npm test         # Menjalankan unit test domain PMB
npm run lint     # Pengecekan tipe TypeScript (tsc --noEmit)
npm run build    # Build produksi Vite (dist/)
npm start        # Menjalankan server produksi
```

