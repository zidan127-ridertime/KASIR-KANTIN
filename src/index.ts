// =====================================================================
// KASIR KANTIN - Aplikasi Console TypeScript (UAS Pemrograman Dasar)
// Fitur: Create, Read (semua + detail), Update, Delete, Search
// Jalankan: npm install lalu npx ts-node src/index.ts
// =====================================================================
// Struktur file dibagi per BLOK agar anggota tim dapat bekerja paralel
// tanpa bentrok (merge conflict):
//   BLOK 1 : Tipe data, konstanta, dan data awal (seed)
//   BLOK 2 : Fungsi bantu (input, format, hitung, validasi)
//   BLOK 3 : Fitur Create
//   BLOK 4 : Fitur Read (tampil semua dan detail by ID)
//   BLOK 5 : Fitur Update dan Delete
//   BLOK 6 : Fitur Search
//   BLOK 7 : Menu utama dan titik masuk program
// =====================================================================

// Modul bawaan Node.js untuk membaca input dari terminal secara sinkron
import * as fs from "fs";

// =====================================================================
// BLOK 1 : TIPE DATA, KONSTANTA, DAN DATA AWAL
// =====================================================================

// Bentuk (tipe) satu data menu kantin beserta propertinya
interface Menu {
  id: string; // kode unik menu, contoh: "M001" (string)
  nama: string; // nama menu (string)
  kategori: string; // kategori menu: Makanan / Minuman / Camilan (string)
  harga: number; // harga satuan dalam rupiah (number)
  stok: number; // jumlah stok tersedia (number)
  tersedia: boolean; // status apakah menu sedang dijual (boolean)
}

// Daftar kategori yang diizinkan (nilai tetap, tidak berubah -> const)
const DAFTAR_KATEGORI: string[] = ["Makanan", "Minuman", "Camilan"];

// Harga wajib kelipatan nilai ini (nilai tetap -> const)
const KELIPATAN_HARGA: number = 100;

// Persentase diskon promo yang ditampilkan pada detail menu (const)
const PERSEN_PROMO: number = 10;

// Penyimpanan data di memori berupa array of object (isinya berubah -> let)
let daftarMenu: Menu[] = [
  { id: "M001", nama: "Nasi Goreng", kategori: "Makanan", harga: 15000, stok: 20, tersedia: true },
  { id: "M002", nama: "Mie Ayam", kategori: "Makanan", harga: 12000, stok: 15, tersedia: true },
  { id: "M003", nama: "Es Teh Manis", kategori: "Minuman", harga: 4000, stok: 50, tersedia: true },
  { id: "M004", nama: "Jus Alpukat", kategori: "Minuman", harga: 10000, stok: 0, tersedia: false },
  { id: "M005", nama: "Keripik Tempe", kategori: "Camilan", harga: 5000, stok: 30, tersedia: true },
  { id: "M006", nama: "Pisang Goreng", kategori: "Camilan", harga: 6000, stok: 12, tersedia: true },
];

// =====================================================================
// BLOK 2 : FUNGSI BANTU (INPUT, FORMAT, HITUNG, VALIDASI)
// =====================================================================

// Fungsi dengan parameter dan return string: membaca satu baris input pengguna
function tanya(pesan: string): string {
  // Tampilkan pertanyaan tanpa pindah baris
  process.stdout.write(pesan);
  // Penampung 1 byte yang dibaca dari keyboard (stdin = file descriptor 0)
  const buffer: Buffer = Buffer.alloc(1);
  // Penampung seluruh byte dalam satu baris
  const bytes: number[] = [];
  // Ulangi membaca byte demi byte sampai ketemu tombol Enter
  while (true) {
    // Jumlah byte yang berhasil dibaca pada putaran ini
    let terbaca: number = 0;
    try {
      // Baca 1 byte dari stdin
      terbaca = fs.readSync(0, buffer, 0, 1, null);
    } catch (galat) {
      // Ambil kode galat untuk dicek
      const kode: string | undefined = (galat as NodeJS.ErrnoException).code;
      // Jika data belum siap, coba lagi
      if (kode === "EAGAIN") {
        continue;
      }
      // Jika input sudah habis, anggap akhir input; selain itu lempar galat
      if (kode !== "EOF") {
        throw galat;
      }
    }
    // Jika tidak ada byte terbaca berarti input berakhir (EOF)
    if (terbaca === 0) {
      // Jika belum ada karakter sama sekali, tutup program dengan rapi
      if (bytes.length === 0) {
        console.log("\n[Input berakhir] Program ditutup.");
        process.exit(0);
      }
      // Jika sudah ada karakter, akhiri pembacaan baris ini
      break;
    }
    // Ambil nilai byte yang terbaca (0 jika kosong)
    const byte: number = buffer[0] ?? 0;
    // Enter (newline) berarti baris selesai
    if (byte === 10) {
      break;
    }
    // Abaikan karakter carriage return (13) milik Windows, simpan yang lain
    if (byte !== 13) {
      bytes.push(byte);
    }
  }
  // Ubah kumpulan byte menjadi teks UTF-8 lalu buang spasi di tepi
  return Buffer.from(bytes).toString("utf8").trim();
}

// Fungsi tanpa parameter dan tanpa return (void): mencetak garis pemisah
function cetakGaris(): void {
  // Cetak 62 karakter "=" sebagai garis
  console.log("=".repeat(62));
}

// Fungsi dengan parameter dan return string: format angka menjadi rupiah
function formatRupiah(angka: number): string {
  // Pisahkan ribuan dengan titik sesuai format Indonesia
  return "Rp" + angka.toLocaleString("id-ID");
}

// Fungsi dengan parameter dan return number: mengubah teks menjadi angka
function parseAngka(teks: string): number {
  // Teks kosong dianggap tidak valid (NaN), sebab Number("") menghasilkan 0
  if (teks === "") {
    return NaN;
  }
  // Ubah teks menjadi angka (hasil NaN jika bukan angka)
  return Number(teks);
}

// Fungsi dengan parameter dan return number: menghitung harga setelah diskon
function hitungHargaPromo(harga: number, persen: number): number {
  // Potongan harga = harga x persen / 100
  let potongan: number = harga;
  // Kalikan dengan persen (compound *=)
  potongan *= persen;
  // Bagi 100 untuk mendapat nilai rupiah potongan (compound /=)
  potongan /= 100;
  // Harga akhir dimulai dari harga awal
  let hasil: number = harga;
  // Kurangi dengan potongan (compound -=)
  hasil -= potongan;
  // Kembalikan harga setelah diskon
  return hasil;
}

// Fungsi dengan parameter dan return number: total nilai seluruh stok (harga x stok)
function hitungNilaiStok(daftar: Menu[]): number {
  // Penampung total, mulai dari 0
  let total: number = 0;
  // Ulangi setiap menu dengan for...of
  for (const menu of daftar) {
    // Tambahkan nilai stok menu ini ke total (compound +=)
    total += menu.harga * menu.stok;
  }
  // Kembalikan total
  return total;
}

// Fungsi dengan parameter dan return number: rata-rata harga seluruh menu
function hitungRataHarga(daftar: Menu[]): number {
  // Jika data kosong, hindari pembagian dengan nol
  if (daftar.length === 0) {
    return 0;
  }
  // Penampung total harga
  let totalHarga: number = 0;
  // Ulangi setiap menu dengan forEach
  daftar.forEach((menu: Menu) => {
    // Tambahkan harga menu ke total
    totalHarga += menu.harga;
  });
  // Bagi total dengan jumlah data (compound /=)
  totalHarga /= daftar.length;
  // Kembalikan rata-rata
  return totalHarga;
}

// Fungsi dengan parameter dan return number: mencari posisi menu berdasarkan ID
function cariIndeksById(id: string): number {
  // findIndex mengembalikan -1 jika ID tidak ditemukan (tidak sensitif huruf besar/kecil)
  return daftarMenu.findIndex((menu: Menu) => menu.id.toLowerCase() === id.toLowerCase());
}

// Fungsi dengan parameter dan return string: validasi teks wajib diisi (kosong = pesan galat)
function validasiNama(nama: string): string {
  // Cek teks kosong
  if (nama === "") {
    return "Nama tidak boleh kosong.";
  }
  // Cek panjang minimal 3 karakter
  if (nama.length < 3) {
    return "Nama minimal 3 karakter.";
  }
  // Lolos validasi -> pesan galat kosong
  return "";
}

// Fungsi dengan parameter dan return string: validasi harga (angka, positif, kelipatan 100)
function validasiHarga(teks: string): string {
  // Ubah teks ke angka
  const harga: number = parseAngka(teks);
  // Cek bukan angka (kosong/huruf)
  if (Number.isNaN(harga)) {
    return "Harga harus berupa angka.";
  }
  // Cek harga harus lebih dari nol (tidak boleh negatif)
  if (harga <= 0) {
    return "Harga harus lebih dari 0 (tidak boleh negatif).";
  }
  // Cek kelipatan menggunakan operator modulus (%)
  if (harga % KELIPATAN_HARGA !== 0) {
    return "Harga harus kelipatan " + KELIPATAN_HARGA + ".";
  }
  // Lolos validasi
  return "";
}

// Fungsi dengan parameter dan return string: validasi stok (angka bulat, tidak negatif)
function validasiStok(teks: string): string {
  // Ubah teks ke angka
  const stok: number = parseAngka(teks);
  // Cek bukan angka
  if (Number.isNaN(stok)) {
    return "Stok harus berupa angka.";
  }
  // Cek tidak boleh negatif atau pecahan
  if (stok < 0 || !Number.isInteger(stok)) {
    return "Stok harus bilangan bulat dan tidak negatif.";
  }
  // Lolos validasi
  return "";
}

// Fungsi dengan parameter dan return string: validasi kategori terhadap daftar yang diizinkan
function validasiKategori(teks: string): string {
  // Cari kategori yang cocok tanpa membedakan huruf besar/kecil
  const cocok: string | undefined = DAFTAR_KATEGORI.find(
    (k: string) => k.toLowerCase() === teks.toLowerCase()
  );
  // Jika tidak ada yang cocok, kirim pesan galat beserta pilihan yang benar
  if (cocok === undefined) {
    return "Kategori harus salah satu dari: " + DAFTAR_KATEGORI.join(", ") + ".";
  }
  // Lolos validasi
  return "";
}

// Fungsi dengan parameter dan return string: ubah teks kategori ke penulisan baku daftar
function bakukanKategori(teks: string): string {
  // Ambil kategori yang cocok; jika tidak ada, kembalikan teks asli
  return DAFTAR_KATEGORI.find((k: string) => k.toLowerCase() === teks.toLowerCase()) ?? teks;
}

// Fungsi dengan parameter dan return boolean: konfirmasi Y/N, diulang sampai valid
function konfirmasi(pesan: string): boolean {
  // Penampung jawaban pengguna
  let jawaban: string = "";
  // do...while: minta jawaban minimal sekali, ulangi jika bukan Y atau N
  do {
    // Baca jawaban dan jadikan huruf kecil
    jawaban = tanya(pesan + " (Y/N): ").toLowerCase();
    // Tampilkan peringatan jika jawaban tidak valid
    if (jawaban !== "y" && jawaban !== "n") {
      console.log("Jawaban tidak valid, ketik Y atau N.");
    }
  } while (jawaban !== "y" && jawaban !== "n");
  // Kembalikan true jika jawaban Y
  return jawaban === "y";
}

// Fungsi dengan parameter dan return string: meminta input berulang sampai lolos validasi
function tanyaTerValidasi(pesan: string, validator: (teks: string) => string): string {
  // Penampung teks input
  let teks: string = "";
  // Pesan galat dari validator
  let galat: string = "";
  // Ulangi sampai tidak ada galat
  do {
    // Baca input pengguna
    teks = tanya(pesan);
    // Jalankan validasi
    galat = validator(teks);
    // Tampilkan pesan galat bila ada
    if (galat !== "") {
      console.log("  [!] " + galat);
    }
  } while (galat !== "");
  // Kembalikan input yang sudah valid
  return teks;
}

// Fungsi dengan parameter dan tanpa return (void): mencetak satu baris tabel menu
function cetakBarisMenu(nomor: number, menu: Menu): void {
  // Ubah status boolean menjadi teks yang mudah dibaca
  const status: string = menu.tersedia ? "Tersedia" : "Habis";
  // Cetak baris dengan kolom rata menggunakan padEnd/padStart
  console.log(
    String(nomor).padEnd(4) +
      menu.id.padEnd(7) +
      menu.nama.padEnd(18) +
      menu.kategori.padEnd(10) +
      formatRupiah(menu.harga).padStart(11) +
      String(menu.stok).padStart(6) +
      "  " +
      status
  );
}

// Fungsi dengan parameter dan tanpa return (void): mencetak judul kolom tabel
function cetakHeaderTabel(): void {
  // Garis atas
  cetakGaris();
  // Judul kolom
  console.log(
    "No".padEnd(4) +
      "ID".padEnd(7) +
      "Nama".padEnd(18) +
      "Kategori".padEnd(10) +
      "Harga".padStart(11) +
      "Stok".padStart(6) +
      "  Status"
  );
  // Garis bawah judul
  cetakGaris();
}

// =====================================================================
// BLOK 3 : FITUR CREATE (TAMBAH DATA)
// =====================================================================

// Fungsi tanpa parameter dan tanpa return (void): menambah menu baru
function tambahMenu(): void {
  // Judul fitur
  console.log("\n--- TAMBAH MENU BARU ---");
  // Penampung ID yang diinput
  let id: string = "";
  // Ulangi sampai ID tidak kosong dan belum dipakai
  while (true) {
    // Baca ID lalu jadikan huruf besar
    id = tanya("ID menu (contoh M007)  : ").toUpperCase();
    // Validasi 1: ID tidak boleh kosong
    if (id === "") {
      console.log("  [!] ID tidak boleh kosong.");
    } else if (cariIndeksById(id) !== -1) {
      // Validasi 2: cegah duplikasi ID
      console.log("  [!] ID " + id + " sudah dipakai, gunakan ID lain.");
    } else {
      // ID valid, keluar dari perulangan
      break;
    }
  }
  // Baca dan validasi nama
  const nama: string = tanyaTerValidasi("Nama menu               : ", validasiNama);
  // Baca dan validasi kategori
  const kategori: string = bakukanKategori(
    tanyaTerValidasi("Kategori (" + DAFTAR_KATEGORI.join("/") + ") : ", validasiKategori)
  );
  // Baca dan validasi harga
  const harga: number = Number(tanyaTerValidasi("Harga (kelipatan 100)   : ", validasiHarga));
  // Baca dan validasi stok
  const stok: number = Number(tanyaTerValidasi("Stok                     : ", validasiStok));
  // Menu tersedia otomatis jika stok lebih dari 0
  const tersedia: boolean = stok > 0;
  // Simpan menu baru ke akhir array dengan push
  daftarMenu.push({ id, nama, kategori, harga, stok, tersedia });
  // Beri tahu pengguna bahwa data berhasil disimpan
  console.log("Menu \"" + nama + "\" berhasil ditambahkan dengan ID " + id + ".");
}

// =====================================================================
// BLOK 4 : FITUR READ (TAMPIL SEMUA DAN DETAIL BY ID)
// =====================================================================

// Fungsi tanpa parameter dan tanpa return (void): menampilkan seluruh data
function tampilSemuaMenu(): void {
  // Judul fitur
  console.log("\n--- DAFTAR SEMUA MENU ---");
  // Kasus tepi: data kosong
  if (daftarMenu.length === 0) {
    console.log("Data menu masih kosong. Silakan tambah menu terlebih dahulu.");
    return;
  }
  // Cetak judul kolom
  cetakHeaderTabel();
  // Ulangi setiap data dengan for biasa (i sebagai penomoran)
  for (let i: number = 0; i < daftarMenu.length; i++) {
    // Ambil menu pada posisi ke-i
    const item: Menu | undefined = daftarMenu[i];
    // Cetak satu baris menu (nomor mulai dari 1) bila datanya ada
    if (item !== undefined) {
      cetakBarisMenu(i + 1, item);
    }
  }
  // Garis penutup tabel
  cetakGaris();
  // Tampilkan jumlah data
  console.log("Total: " + daftarMenu.length + " menu");
}

// Fungsi tanpa parameter dan tanpa return (void): menampilkan detail 1 menu berdasarkan ID
function tampilDetailMenu(): void {
  // Judul fitur
  console.log("\n--- DETAIL MENU BERDASARKAN ID ---");
  // Kasus tepi: data kosong
  if (daftarMenu.length === 0) {
    console.log("Data menu masih kosong.");
    return;
  }
  // Baca ID yang dicari
  const id: string = tanya("Masukkan ID menu: ");
  // Cari objek menu dengan find (hasil undefined jika tidak ada)
  const menu: Menu | undefined = daftarMenu.find(
    (m: Menu) => m.id.toLowerCase() === id.toLowerCase()
  );
  // Kasus tepi: ID tidak ditemukan
  if (menu === undefined) {
    console.log("Menu dengan ID \"" + id + "\" tidak ditemukan.");
    return;
  }
  // Hitung harga promo memakai fungsi bantu
  const hargaPromo: number = hitungHargaPromo(menu.harga, PERSEN_PROMO);
  // Cetak seluruh properti menu
  cetakGaris();
  console.log("ID        : " + menu.id);
  console.log("Nama      : " + menu.nama);
  console.log("Kategori  : " + menu.kategori);
  console.log("Harga     : " + formatRupiah(menu.harga));
  console.log("Harga promo " + PERSEN_PROMO + "% : " + formatRupiah(hargaPromo));
  console.log("Stok      : " + menu.stok);
  console.log("Status    : " + (menu.tersedia ? "Tersedia" : "Habis"));
  cetakGaris();
}

// =====================================================================
// BLOK 5 : FITUR UPDATE DAN DELETE
// =====================================================================

// Fungsi tanpa parameter dan tanpa return (void): mengubah data menu berdasarkan ID
function ubahMenu(): void {
  // Judul fitur
  console.log("\n--- UBAH DATA MENU ---");
  // Kasus tepi: data kosong
  if (daftarMenu.length === 0) {
    console.log("Data menu masih kosong, tidak ada yang bisa diubah.");
    return;
  }
  // Baca ID yang akan diubah
  const id: string = tanya("Masukkan ID menu yang diubah: ");
  // Cari posisi data di array
  const indeks: number = cariIndeksById(id);
  // Ambil referensi objek menu lama (undefined jika posisi tidak ada)
  const menu: Menu | undefined = daftarMenu[indeks];
  // TINGKAT 1: pastikan ID ditemukan
  if (indeks !== -1 && menu !== undefined) {
    // Tampilkan nilai lama sebelum diubah
    console.log("Data saat ini: " + menu.nama + " | " + menu.kategori + " | " +
      formatRupiah(menu.harga) + " | stok " + menu.stok);
    console.log("(Kosongkan input lalu tekan Enter untuk melewati kolom)");

    // Ubah nama jika pengguna mengisi
    const namaBaru: string = tanya("Nama baru [" + menu.nama + "]: ");
    // TINGKAT 2: hanya proses bila kolom tidak dilewati
    if (namaBaru !== "") {
      // TINGKAT 3: validasi nama baru, simpan jika valid
      if (validasiNama(namaBaru) === "") {
        menu.nama = namaBaru;
      } else {
        console.log("  [!] " + validasiNama(namaBaru) + " Nama tidak diubah.");
      }
    }

    // Ubah kategori jika pengguna mengisi
    const kategoriBaru: string = tanya("Kategori baru [" + menu.kategori + "]: ");
    // Proses hanya bila tidak dilewati
    if (kategoriBaru !== "") {
      // Simpan bila valid
      if (validasiKategori(kategoriBaru) === "") {
        menu.kategori = bakukanKategori(kategoriBaru);
      } else {
        console.log("  [!] " + validasiKategori(kategoriBaru) + " Kategori tidak diubah.");
      }
    }

    // Ubah harga jika pengguna mengisi
    const hargaBaru: string = tanya("Harga baru [" + menu.harga + "]: ");
    // Proses hanya bila tidak dilewati
    if (hargaBaru !== "") {
      // Simpan bila valid
      if (validasiHarga(hargaBaru) === "") {
        menu.harga = Number(hargaBaru);
      } else {
        console.log("  [!] " + validasiHarga(hargaBaru) + " Harga tidak diubah.");
      }
    }

    // Ubah stok jika pengguna mengisi
    const stokBaru: string = tanya("Stok baru [" + menu.stok + "]: ");
    // Proses hanya bila tidak dilewati
    if (stokBaru !== "") {
      // Simpan bila valid
      if (validasiStok(stokBaru) === "") {
        menu.stok = Number(stokBaru);
        // Status tersedia mengikuti stok: tersedia hanya jika stok > 0
        menu.tersedia = menu.stok > 0;
      } else {
        console.log("  [!] " + validasiStok(stokBaru) + " Stok tidak diubah.");
      }
    }
    // Pesan sukses
    console.log("Proses ubah data selesai untuk ID " + menu.id + ".");
  } else {
    // Pesan jika ID tidak ditemukan
    console.log("Menu dengan ID \"" + id + "\" tidak ditemukan.");
  }
}

// Fungsi tanpa parameter dan tanpa return (void): menghapus menu berdasarkan ID dengan konfirmasi
function hapusMenu(): void {
  // Judul fitur
  console.log("\n--- HAPUS MENU ---");
  // Kasus tepi: data kosong
  if (daftarMenu.length === 0) {
    console.log("Data menu masih kosong, tidak ada yang bisa dihapus.");
    return;
  }
  // Baca ID yang akan dihapus
  const id: string = tanya("Masukkan ID menu yang dihapus: ");
  // Cari posisi data
  const indeks: number = cariIndeksById(id);
  // Jika ID tidak ditemukan, beri pesan lalu selesai
  if (indeks === -1) {
    console.log("Menu dengan ID \"" + id + "\" tidak ditemukan.");
    return;
  }
  // Simpan nama menu untuk pesan setelah dihapus
  const namaMenu: string = daftarMenu[indeks]?.nama ?? "";
  // Minta konfirmasi Y/N sebelum menghapus
  if (konfirmasi("Yakin hapus \"" + namaMenu + "\"?")) {
    // splice(posisi, jumlah) membuang 1 elemen dan array tetap konsisten
    daftarMenu.splice(indeks, 1);
    console.log("Menu \"" + namaMenu + "\" berhasil dihapus.");
  } else {
    // Pengguna membatalkan
    console.log("Penghapusan dibatalkan.");
  }
}

// =====================================================================
// BLOK 6 : FITUR SEARCH (KATA KUNCI + FILTER)
// =====================================================================

// Fungsi tanpa parameter dan tanpa return (void): mencari menu berdasarkan kata kunci dan filter
function cariMenu(): void {
  // Judul fitur
  console.log("\n--- CARI MENU ---");
  // Kasus tepi: data kosong
  if (daftarMenu.length === 0) {
    console.log("Data menu masih kosong.");
    return;
  }
  // Baca kata kunci (boleh kosong = semua nama), jadikan huruf kecil
  const kataKunci: string = tanya("Kata kunci nama (kosongkan = semua): ").toLowerCase();
  // Tampilkan pilihan filter tambahan
  console.log("Filter tambahan:");
  console.log("  1. Kategori");
  console.log("  2. Rentang harga");
  console.log("  3. Status ketersediaan");
  console.log("  0. Tanpa filter");
  // Baca pilihan filter
  const pilihanFilter: string = tanya("Pilih filter [0-3]: ");

  // Hasil awal: menu yang namanya memuat kata kunci (case-insensitive)
  let hasil: Menu[] = daftarMenu.filter((m: Menu) => m.nama.toLowerCase().includes(kataKunci));
  // Keterangan filter untuk ditampilkan di hasil
  let keterangan: string = "tanpa filter";

  // Terapkan filter tambahan sesuai pilihan
  switch (pilihanFilter) {
    case "1": {
      // Filter kategori
      const kategori: string = tanya("Kategori (" + DAFTAR_KATEGORI.join("/") + "): ").toLowerCase();
      // Saring hasil berdasarkan kategori
      hasil = hasil.filter((m: Menu) => m.kategori.toLowerCase() === kategori);
      // Catat keterangan filter
      keterangan = "kategori = " + kategori;
      break;
    }
    case "2": {
      // Filter rentang harga: baca batas bawah dan atas
      const minTeks: string = tanya("Harga minimum: ");
      const maksTeks: string = tanya("Harga maksimum: ");
      // Ubah ke angka
      const min: number = parseAngka(minTeks);
      const maks: number = parseAngka(maksTeks);
      // Validasi rentang: harus angka dan min tidak melebihi maks
      if (Number.isNaN(min) || Number.isNaN(maks) || min > maks) {
        console.log("  [!] Rentang harga tidak valid, filter harga diabaikan.");
      } else {
        // Saring hasil yang harganya berada di dalam rentang
        hasil = hasil.filter((m: Menu) => m.harga >= min && m.harga <= maks);
        // Catat keterangan filter
        keterangan = "harga " + formatRupiah(min) + " - " + formatRupiah(maks);
      }
      break;
    }
    case "3": {
      // Filter status: tersedia atau habis
      const status: string = tanya("Status (tersedia/habis): ").toLowerCase();
      // Hanya "tersedia" yang bernilai true, selain itu dianggap habis
      const cariTersedia: boolean = status === "tersedia";
      // Saring hasil berdasarkan status
      hasil = hasil.filter((m: Menu) => m.tersedia === cariTersedia);
      // Catat keterangan filter
      keterangan = "status = " + (cariTersedia ? "tersedia" : "habis");
      break;
    }
    case "0":
      // Tidak ada filter tambahan
      break;
    default:
      // Pilihan tidak dikenal: filter diabaikan
      console.log("  [!] Pilihan filter tidak dikenal, filter diabaikan.");
      break;
  }

  // Tampilkan jumlah hasil
  console.log("\nKata kunci: \"" + kataKunci + "\" | Filter: " + keterangan);
  console.log("Ditemukan " + hasil.length + " menu.");
  // Jika tidak ada hasil, beri pesan khusus
  if (hasil.length === 0) {
    console.log("Tidak ada menu yang cocok dengan pencarian.");
    return;
  }
  // Cetak tabel hasil pencarian
  cetakHeaderTabel();
  // Ulangi hasil dengan forEach (indeks dipakai sebagai nomor urut)
  hasil.forEach((menu: Menu, indeks: number) => {
    cetakBarisMenu(indeks + 1, menu);
  });
  // Garis penutup
  cetakGaris();
}

// =====================================================================
// BLOK 7 : MENU UTAMA DAN TITIK MASUK PROGRAM
// =====================================================================

// Fungsi tanpa parameter dan tanpa return (void): ringkasan data (memakai fungsi hitung)
function tampilRingkasan(): void {
  // Judul fitur
  console.log("\n--- RINGKASAN DATA MENU ---");
  // Hitung jumlah menu yang berstatus tersedia dengan filter
  const jumlahTersedia: number = daftarMenu.filter((m: Menu) => m.tersedia).length;
  // Cetak hasil perhitungan
  console.log("Jumlah menu       : " + daftarMenu.length);
  console.log("Menu tersedia     : " + jumlahTersedia);
  console.log("Menu habis        : " + (daftarMenu.length - jumlahTersedia));
  // Hitung persentase menu tersedia dengan operator pembagian (/); hindari bagi nol
  const persenTersedia: number =
    daftarMenu.length > 0 ? Math.round((jumlahTersedia / daftarMenu.length) * 100) : 0;
  console.log("Persen tersedia   : " + persenTersedia + "%");
  console.log("Rata-rata harga   : " + formatRupiah(Math.round(hitungRataHarga(daftarMenu))));
  console.log("Total nilai stok  : " + formatRupiah(hitungNilaiStok(daftarMenu)));
}

// Fungsi tanpa parameter dan tanpa return (void): mencetak tampilan menu utama
function tampilMenuUtama(): void {
  // Cetak judul dan daftar pilihan
  console.log("\n");
  cetakGaris();
  console.log("              KASIR KANTIN - MENU UTAMA");
  cetakGaris();
  console.log(" 1. Tambah menu baru        (Create)");
  console.log(" 2. Tampilkan semua menu    (Read)");
  console.log(" 3. Detail menu berdasarkan ID (Read)");
  console.log(" 4. Ubah data menu          (Update)");
  console.log(" 5. Hapus menu              (Delete)");
  console.log(" 6. Cari menu               (Search)");
  console.log(" 7. Ringkasan data");
  console.log(" 0. Keluar");
  cetakGaris();
}

// Fungsi utama: perulangan menu sampai pengguna memilih keluar
function jalankanProgram(): void {
  // Penanda program masih berjalan (berubah -> let)
  let berjalan: boolean = true;
  // Sambutan awal
  console.log("Selamat datang di aplikasi Kasir Kantin!");
  // Ulangi menu selama berjalan bernilai true
  while (berjalan) {
    // Tampilkan menu
    tampilMenuUtama();
    // Baca pilihan pengguna
    const pilihan: string = tanya("Pilih menu [0-7]: ");
    // Percabangan switch untuk memilih fitur
    switch (pilihan) {
      case "1":
        // Fitur Create
        tambahMenu();
        break;
      case "2":
        // Fitur Read semua data
        tampilSemuaMenu();
        break;
      case "3":
        // Fitur Read detail by ID
        tampilDetailMenu();
        break;
      case "4":
        // Fitur Update
        ubahMenu();
        break;
      case "5":
        // Fitur Delete
        hapusMenu();
        break;
      case "6":
        // Fitur Search
        cariMenu();
        break;
      case "7":
        // Ringkasan data
        tampilRingkasan();
        break;
      case "0":
        // Keluar: hentikan perulangan
        berjalan = false;
        console.log("Terima kasih, program selesai.");
        break;
      default:
        // Input menu tidak valid ditangani tanpa program berhenti
        console.log("Pilihan \"" + pilihan + "\" tidak valid. Masukkan angka 0-7.");
        break;
    }
  }
}

// Titik masuk: jalankan program
jalankanProgram();
