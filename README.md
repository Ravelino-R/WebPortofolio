# WebPortofolio

Portofolio 3D interaktif Ravelino Radissey: pulau melayang, tiap bangunan berisi satu karya. Dibuat dengan Three.js dan Vite. Rancangan: `docs/rancangan.md`.

**[Buka webnya: ravelino-r.github.io/WebPortofolio](https://ravelino-r.github.io/WebPortofolio/)** | **[English version](https://ravelino-r.github.io/WebPortofolio/en)**

![Pulau di siang hari, dengan balon udara, layang-layang, dan bangunan tiap proyek](docs/gambar/siang.jpg)

Malam hari lampu bangunan menyala. Klik pohon di tengah untuk menerbangkan lentera.

![Pulau di malam hari, dengan bulan, lampu bangunan, dan lentera yang terbang](docs/gambar/malam.jpg)

## Perintah

Kalau Node dipasang lewat fnm, tambahkan `fnm exec --using=default` di depan, misalnya `fnm exec --using=default npm.cmd run dev`.

- `npm ci`: pasang kebutuhan proyek.
- `npm run dev`: jalankan di komputer sendiri.
- `npm test`: periksa isi `src/data.js` (gambar, tautan, letak bangunan).
- `npm run build`: hasil akhir di `dist`, bisa ditaruh di hosting mana pun.

## Mengubah isi

Semua teks, gambar, kontak, dan proyek ada di `src/data.js`. Terjemahan Inggrisnya di `src/data-en.js`.

**Bahasa:** setiap teks baru di `data.js` perlu pasangannya di `data-en.js` dengan `id` yang sama; `npm test` memberi tahu yang belum ada. Pengunjung yang browsernya tidak memakai bahasa Indonesia langsung mendapat versi Inggris. Untuk memaksa bahasa, buka `/en` atau tambahkan `?lang=id` di alamat.

**Pratinjau saat tautan dibagikan:** gambarnya `public/pratinjau-id.jpg` dan `public/pratinjau-en.jpg` (1200 x 630, di bawah 300 KB), teksnya di `src/bahasa.js`, dan alamat situsnya di `vite.config.js`.

**Menambah proyek:** simpan gambar di `public/proyek/nama/`, salin salah satu blok proyek, lalu ganti `id`, teks, dan gambarnya. Hapus baris `sudut` dan `hadap`, lalu pakai `bangunan: 'toko'` dengan `warna` bebas. Bangunan otomatis menempati petak kosong berikutnya dan lahan "Proyek Anda?" bergeser sendiri, atau hilang kalau petaknya habis. Pulau punya 15 petak dan masih muat 4 proyek lagi; `npm test` memberi tahu kalau penuh. Setelah itu, buat pulau baru, jangan perluas pulau ini.

**Kontak dan CV:** ubah `nilai` dan `href` di blok `kontak`. Untuk memperbarui CV, timpa `public/Ravelino_Radissey_CV.pdf`. Tautan yang belum siap bisa diberi `contoh: true` supaya tidak bisa diklik.

## Berkas

| File | Isi |
| --- | --- |
| `src/data.js` | Semua isi, dalam bahasa Indonesia |
| `src/data-en.js` | Terjemahan Inggris |
| `src/bahasa.js` | Teks tombol dan menu dua bahasa, pemilihan bahasa |
| `src/bangunan.js` | Bentuk pulau, bangunan, pohon, mobil |
| `src/tata-letak.js` | Pembagian 12 petak di pulau |
| `src/dunia.js` | Kamera, cahaya, siang dan malam, isi langit, klik |
| `src/main.js` | Menu, panel, tampilan daftar |
| `src/style.css` | Warna dan tata letak |

## Menerbitkan

Web terbit sendiri ke GitHub Pages setiap ada perubahan di `main` (`.github/workflows/terbitkan.yml`). Kalau `npm test` gagal, versi lama tetap online.
