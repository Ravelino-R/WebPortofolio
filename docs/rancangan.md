# Rancangan WebPortofolio

Disetujui 2026-12-25.

**Tujuan.** Portofolio Ravelino Radissey untuk tiga pengunjung: calon klien (cepat menghubungi), perekrut (cepat melihat keahlian dan kode), dan siapa pun yang ingin melihat karyanya (dunia 3D yang asyik dijelajahi).

**Bentuk.** Pulau melayang yang bisa diputar. Vila = WebTravel, dapur = KitchenWare, mesin mainan = TopUpShop, bioskop terbuka = MyTV, lapangan badminton = Lapang, barbershop = Antre, toko ungu dengan toples = Bug Hunt, toko dengan antrean dan gudang kuning = Flash Crowd, klinik dengan kotak lampu = Query Clinic, rumah = Tentang saya, kotak pos = Kontak. Klik bangunan: kamera mendekat dan panel terbuka. Ada mode siang dan malam. Pulau diperluas dari 12 menjadi 15 petak pada 2026-12-28. Kalau penuh lagi, tambahkan pulau baru, jangan perluas pulau ini.

**Aturan.**
- Semua isi bisa dicapai lewat menu biasa dan papan ketik, tanpa menyentuh 3D.
- Ada tampilan daftar. Tampilan ini otomatis dipakai kalau WebGL tidak tersedia.
- Pengaturan "kurangi gerakan" di perangkat dihormati.
- Dua bahasa, Indonesia dan Inggris, berganti tanpa memuat ulang pulau (ditambahkan 2026-12-26).
- Isi hanya diubah di `src/data.js` dan terjemahannya di `src/data-en.js`. Data contoh diberi tanda sampai diganti.
- Tidak mengaku-aku: semua proyek ditulis sebagai situs dengan data contoh, bukan hasil kerja untuk klien.

**Pilihan pendekatan.**
1. Three.js dengan objek dari kode (dipilih): ringan, tanpa lisensi model, mudah diubah.
2. Model dari Blender: lebih rinci, tetapi berat dan sulit ditambah sendiri.
3. Spline: cepat dibuat, tetapi bergantung pada layanan luar.

**Di luar cakupan.** CMS, form dengan server, dan blog.

**Urutan kerja.** Data dan uji datanya, halaman dan panel, dunia 3D, uji di browser, README.
