# Kasir Kantin (Aplikasi Console TypeScript)

Proyek UAS Pemrograman Dasar, Program Studi Teknologi Informasi, Fakultas Vokasi, Universitas Brawijaya.
Aplikasi berbasis terminal untuk mengelola data menu kantin: **Create, Read, Update, Delete, dan Search**.
Data disimpan di memori (array of object), dengan 6 data awal (seed).

## Anggota Tim dan Kontribusi

Kelas: T1-__ | Kelompok: __

| Nama | NIM | Akun GitHub | Fitur / bagian kode yang dikerjakan | Pull Request utama |
|------|-----|-------------|-------------------------------------|--------------------|
| Ahmad Zidan Fathurrahman | 263140707111005 | [@zidan127-ridertime](https://github.com/zidan127-ridertime) | Setup repo, BLOK 1-2 (tipe data, seed, fungsi bantu), BLOK 7 (menu utama), Create dan validasi | (isi link PR) |
| `<Nama Anggota 2>` | `<NIM>` | `@<username2>` | Read (semua dan detail), Update, flowchart, laporan Bab I-II | (isi link PR) |
| `<Nama Anggota 3>` | `<NIM>` | `@<username3>` | Delete, Search, ringkasan, README, laporan Bab III | (isi link PR) |

> Hapus baris anggota ke-3 jika tim hanya 2 orang. Perbarui tabel ini setiap progress.

## Fitur

| Menu | Fitur | Keterangan |
|------|-------|------------|
| 1 | Tambah menu (Create) | ID unik, validasi nama, kategori, harga (kelipatan 100), stok |
| 2 | Tampilkan semua menu (Read) | Tabel rapi, pesan khusus jika data kosong |
| 3 | Detail menu berdasarkan ID (Read) | Termasuk harga promo 10%, pesan jika ID tidak ditemukan |
| 4 | Ubah menu (Update) | Nilai lama ditampilkan, kolom kosong dilewati, input tetap divalidasi |
| 5 | Hapus menu (Delete) | Konfirmasi Y/N, array dirapikan dengan `splice` |
| 6 | Cari menu (Search) | Kata kunci tidak sensitif huruf besar/kecil + filter kategori / rentang harga / status, menampilkan jumlah hasil |
| 7 | Ringkasan data | Jumlah menu, tersedia/habis, persentase, rata-rata harga, total nilai stok |
| 0 | Keluar | Menu berulang (loop) sampai pengguna memilih keluar |

## Cara Instal dan Menjalankan

Prasyarat: [Node.js](https://nodejs.org) versi 18 atau lebih baru.

```bash
git clone https://github.com/<username-pemilik>/<nama-repo>.git
cd <nama-repo>
npm install
npx ts-node src/index.ts
```

Alternatif: `npm start`.

## Struktur Proyek

```
.
├── src/
│   └── index.ts        # seluruh kode, dibagi BLOK 1-7
├── docs/               # laporan (.docx), flowchart, screenshot
├── package.json
├── tsconfig.json
├── .gitignore          # mengabaikan node_modules
└── README.md
```

Pembagian blok di `src/index.ts` (agar kerja paralel tidak bentrok):

1. Tipe data, konstanta, dan data awal
2. Fungsi bantu (input, format, hitung, validasi)
3. Fitur Create
4. Fitur Read
5. Fitur Update dan Delete
6. Fitur Search
7. Menu utama dan titik masuk program

## Screenshot

| Menu utama | Create |
|---|---|
| ![Menu utama](docs/screenshots/1-menu-utama.png) | ![Create](docs/screenshots/2-create.png) |

| Read | Update |
|---|---|
| ![Read](docs/screenshots/3-read.png) | ![Update](docs/screenshots/4-update.png) |

| Delete | Search |
|---|---|
| ![Delete](docs/screenshots/5-delete.png) | ![Search](docs/screenshots/6-search.png) |

## Alur Git

Branch: `main` (selalu bisa dijalankan), `develop` (integrasi), `feature/<nama-fitur>` (satu branch per fitur).
Setiap fitur digabung ke `develop` lewat Pull Request yang di-review minimal satu anggota lain; `develop` digabung ke `main` pada tiap batas progress.
Format pesan commit: `tipe: deskripsi singkat`, contoh `feat: tambah fitur hapus data`.
