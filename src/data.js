// Semua isi portofolio ada di sini. Ubah file ini saja untuk mengganti teks atau menambah proyek.
// `contoh: true` berarti datanya belum asli: tampil dengan tanda "Contoh" dan tidak bisa diklik.

export const profil = {
  nama: 'Ravelino Radissey',
  pembuka: 'Saya membuat website. Tiap bangunan di pulau ini menyimpan satu karya.',
}

// bangunan: 'vila', 'dapur', 'mesin', 'bioskop', 'lapangan', 'barbershop', 'tokobug', 'tokoramai', 'klinik', 'toko' (serbaguna, atur `warna`), 'rumah', 'kotakpos', 'lahan'
// sudut: boleh dikosongkan, bangunan otomatis menempati petak kosong berikutnya.
//        Bila diisi: 0 = depan, 96 = kanan (air terjun), -90 = kiri, 180 = belakang. Jarak antarpetak 24 derajat.
// hadap: arah muka bangunan bila tidak ingin lurus ke luar pulau (boleh dikosongkan).
export const tempat = [
  {
    id: 'webtravel',
    jenis: 'proyek',
    bangunan: 'vila',
    sudut: -24,
    label: 'WebTravel',
    judul: 'WebTravel',
    ringkas: 'Situs sewa vila dan mobil di Bali, dengan pemesanan lewat WhatsApp.',
    uraian:
      'Wisatawan memilih vila atau mobil, melihat perkiraan biayanya, lalu mengirim pesan WhatsApp yang sudah tersusun rapi. Pemilik usaha tidak perlu mengurus sistem pembayaran.',
    fitur: [
      'Simulasi biaya sewa mobil, lepas kunci atau dengan sopir',
      'Pencarian vila menurut area, jumlah kamar, dan harga',
      'Dua bahasa, Indonesia dan Inggris',
      'Harga dan isi situs diubah lewat file data yang diperiksa otomatis',
    ],
    teknologi: ['Astro', 'JavaScript', 'TypeScript', 'CSS'],
    catatan: 'Nama, harga, vila, dan foto di dalam situs ini masih contoh.',
    gambar: [
      { src: 'proyek/webtravel/beranda.jpg', alt: 'Beranda WebTravel dengan foto Gunung Batur dan pencarian vila', w: 1280, h: 780 },
      { src: 'proyek/webtravel/hitung-mobil.jpg', alt: 'Simulasi biaya sewa mobil', w: 1280, h: 780 },
      { src: 'proyek/webtravel/pilih-vila.jpg', alt: 'Daftar area di kiri dan foto vila di kanan', w: 1280, h: 660 },
      { src: 'proyek/webtravel/ponsel.jpg', alt: 'Tampilan WebTravel di layar ponsel', w: 1220, h: 820 },
    ],
    tautan: [], // contoh: [{ label: 'Buka situs', href: 'https://...' }]
  },
  {
    id: 'kitchenware',
    jenis: 'proyek',
    bangunan: 'dapur',
    sudut: 24,
    hadap: 5,
    label: 'KitchenWare',
    judul: 'KitchenWare',
    ringkas: 'Halaman depan untuk usaha pembuatan dapur.',
    uraian:
      'Pengunjung menggeser gambar sketsa menjadi dapur jadi, lalu merencanakan dapurnya sendiri sebelum meminta penawaran harga.',
    fitur: [
      'Penggeser dari sketsa pensil ke dapur jadi',
      'Perencana dapur: pilih bentuk, gaya, dan ukuran ruang',
      'Galeri dengan filter gaya',
      'Pemeriksaan otomatis yang menahan peluncuran selama masih ada isi contoh',
    ],
    teknologi: ['Astro', 'JavaScript', 'CSS', 'Python'],
    catatan: 'Foto dapur berasal dari Unsplash dan bukan hasil kerja usaha tersebut.',
    gambar: [
      { src: 'proyek/kitchenware/hero.jpg', alt: 'Halaman depan KitchenWare dengan penggeser sketsa dan dapur jadi', w: 1440, h: 900 },
      { src: 'proyek/kitchenware/planner.jpg', alt: 'Perencana dapur dengan pilihan bentuk, gaya, dan ukuran', w: 1440, h: 900 },
      { src: 'proyek/kitchenware/gallery.jpg', alt: 'Galeri dapur dengan filter gaya', w: 1440, h: 900 },
    ],
    tautan: [],
  },
  {
    id: 'topupshop',
    jenis: 'proyek',
    bangunan: 'mesin',
    sudut: -48,
    hadap: -32,
    label: 'TopUpShop',
    judul: 'TopUpShop',
    ringkas: 'Demo web top up game yang bekerja seperti mesin mainan.',
    uraian:
      'Pembeli memilih kaset game di rak, mengisi akun, lalu menekan nominal. Struknya tercetak langsung di samping mesin, lengkap dengan biaya dan potongan promo.',
    fitur: [
      'Rak kaset yang berputar tanpa ujung, dengan pencarian dan filter',
      'Struk yang menghitung ulang setiap kali pilihan berubah',
      'Kode promo harian dengan hitung mundur sampai tengah malam',
      'Daftar, masuk, dan riwayat transaksi untuk tiap akun',
    ],
    teknologi: ['Astro', 'TypeScript', 'JavaScript', 'CSS'],
    catatan: 'Pembayaran dan harganya simulasi, dan akunnya hanya tersimpan di browser. Ikon game milik penerbitnya masing-masing; TopUpShop tidak berafiliasi dengan mereka.',
    gambar: [
      { src: 'proyek/topupshop/beranda.jpg', alt: 'Beranda TopUpShop dengan rak kaset game dan layar mesin', w: 1440, h: 900 },
      { src: 'proyek/topupshop/mesin.jpg', alt: 'Mesin top up dengan isian akun, tombol nominal, dan struk', w: 1440, h: 900 },
      { src: 'proyek/topupshop/lunas.jpg', alt: 'Struk lunas setelah pembayaran simulasi', w: 1440, h: 900 },
    ],
    tautan: [{ label: 'Lihat kode', nilai: 'GitHub', href: 'https://github.com/Ravelino-R/TopUpShop' }],
  },
  {
    id: 'mytv',
    jenis: 'proyek',
    bangunan: 'bioskop',
    sudut: 48,
    hadap: 15,
    label: 'MyTV',
    judul: 'MyTV',
    ringkas: 'Situs berbagi video dengan bab, catatan, dan playlist.',
    uraian:
      'Penonton bisa mencatat momen penting tepat di detiknya, lalu kembali ke sana dengan sekali klik. Dua belas video bawaannya bukan rekaman, melainkan animasi yang digambar langsung oleh kode.',
    fitur: [
      'Pemutar buatan sendiri dengan bab, pilihan kecepatan, dan tombol pintas',
      'Catatan yang menempel pada detik video',
      'Playlist yang urutannya bisa diatur, riwayat, dan langganan',
      'Unggah video, akun terpisah, serta mode terang dan gelap',
    ],
    teknologi: ['HTML', 'CSS', 'JavaScript', 'Canvas', 'IndexedDB'],
    catatan: 'Ini demo tanpa server: akun, unggahan, dan catatan hanya tersimpan di browser. Kanal dan jumlah tontonannya contoh.',
    gambar: [
      { src: 'proyek/mytv/beranda.jpg', alt: 'Beranda MyTV dengan video pilihan dan kategori', w: 1440, h: 900 },
      { src: 'proyek/mytv/nonton.jpg', alt: 'Halaman menonton dengan pemutar, bab, dan catatan', w: 1440, h: 900 },
      { src: 'proyek/mytv/playlist.jpg', alt: 'Playlist MyTV dalam mode gelap', w: 1440, h: 900 },
    ],
    tautan: [{ label: 'Lihat kode', nilai: 'GitHub', href: 'https://github.com/Ravelino-R/MyTV' }],
  },
  {
    id: 'lapang',
    jenis: 'proyek',
    bangunan: 'lapangan',
    sudut: 120,
    hadap: 5,
    label: 'Lapang',
    judul: 'Lapang',
    ringkas: 'Demo booking lapangan badminton. Jam yang sama tidak bisa dipesan dua orang.',
    uraian:
      'Pemesan memilih jam kosong dari HP tanpa membuat akun. Kalau dua orang memesan jam yang sama bersamaan, database menerima satu dan menolak yang lain.',
    fitur: [
      'Jadwal langsung: jam yang baru dipesan orang lain berubah menjadi "terisi" tanpa memuat ulang',
      'Dobel booking ditolak oleh database, bukan hanya oleh tampilannya',
      'Halaman pemilik untuk mencatat pesanan telepon, hari libur, dan harga',
      'Simulasi bayar lewat QR atau transfer, dengan batas waktu 15 menit',
    ],
    teknologi: ['Astro', 'TypeScript', 'Supabase', 'PostgreSQL'],
    catatan: 'Ini demo: GOR contoh berlaku 24 jam, lalu terhapus. Pembayarannya simulasi, tanpa uang sungguhan.',
    gambar: [
      { src: 'proyek/lapang/jadwal.jpg', alt: 'Jadwal tiga lapangan dengan dua jam terpilih di Lap 1', w: 1440, h: 900 },
      { src: 'proyek/lapang/bayar.jpg', alt: 'Halaman menunggu pembayaran simulasi dengan QR dan sisa waktu', w: 1440, h: 900 },
      { src: 'proyek/lapang/pemilik.jpg', alt: 'Halaman pemilik dengan pesanan per lapangan dan rincian satu pesanan', w: 1440, h: 900 },
      { src: 'proyek/lapang/ponsel.jpg', alt: 'Jadwal, isian pesanan, dan pembayaran Lapang di layar ponsel', w: 1440, h: 900 },
    ],
    tautan: [
      { label: 'Coba situsnya', nilai: 'GitHub Pages', href: 'https://ravelino-r.github.io/Lapang/' },
      { label: 'Lihat kode', nilai: 'GitHub', href: 'https://github.com/Ravelino-R/Lapang' },
    ],
  },
  {
    id: 'antre',
    jenis: 'proyek',
    bangunan: 'barbershop',
    sudut: -96,
    hadap: -108,
    label: 'Antre',
    judul: 'Antre',
    ringkas: 'Demo antrean barbershop. Ambil nomor dari HP, datang saat dipanggil.',
    uraian:
      'Pelanggan menarik karcis di HP dan melihat posisinya bergerak sendiri. Begitu tukang cukur memanggil, server mengirim perubahannya ke HP dan TV di ruang tunggu, tanpa memuat ulang halaman.',
    fitur: [
      'Tiga layar yang tersambung langsung: HP pelanggan, tukang cukur, dan TV',
      'Nomor tidak pernah ganda, walaupun banyak orang mengambilnya bersamaan',
      'Perkiraan waktu tunggu menurut lama cukur dan jumlah kursi',
      'Beranda yang bisa langsung dimainkan tanpa menunggu server',
    ],
    teknologi: ['Go', 'React', 'TypeScript', 'PostgreSQL'],
    catatan: 'Ini demo: barbershop, nama, dan antreannya contoh. Tiap demo berlaku 24 jam.',
    gambar: [
      { src: 'proyek/antre/beranda.jpg', alt: 'Beranda Antre dengan simulasi HP, TV, dan tukang cukur; nomor A-015 sedang dipanggil', w: 1440, h: 900 },
      { src: 'proyek/antre/tukang.jpg', alt: 'Layar tukang cukur dengan dua kursi, daftar tunggu, dan QR untuk pelanggan', w: 1440, h: 900 },
      { src: 'proyek/antre/tv.jpg', alt: 'Layar TV ruang tunggu dengan nomor yang dipanggil berwarna kuning', w: 1440, h: 900 },
      { src: 'proyek/antre/ponsel.jpg', alt: 'Tiga tampilan di HP: menarik karcis, menunggu, dan dipanggil', w: 1440, h: 900 },
    ],
    tautan: [
      { label: 'Coba situsnya', nilai: 'GitHub Pages', href: 'https://ravelino-r.github.io/Antre/' },
      { label: 'Lihat kode', nilai: 'GitHub', href: 'https://github.com/Ravelino-R/Antre' },
    ],
  },
  {
    id: 'bughunt',
    jenis: 'proyek',
    bangunan: 'tokobug',
    sudut: -120,
    hadap: -150,
    label: 'Bug Hunt',
    judul: 'Bug Hunt',
    ringkas: 'Game menguji toko online yang sengaja dibuat rusak. Ada sepuluh bug.',
    uraian:
      'Pemain belanja seperti biasa, menyorot bagian yang salah dengan senter, lalu menyusun laporan bug. Game menjalankan ulang langkah yang dilaporkan di toko baru. Kalau bug-nya muncul lagi, ia masuk ke toples.',
    fitur: [
      'Sepuluh bug dalam tiga tingkat, dari salah ketik sampai kupon yang terbawa ke pesanan berikutnya',
      'Laporan dinilai dari bagian yang salah, aturan yang dilanggar, dan langkah untuk mengulangnya',
      'Tes otomatis membuktikan tiap bug melanggar aturan toko dan bisa dimunculkan',
      'Dua bahasa, dan bisa dimainkan dengan tetikus, sentuhan, atau papan ketik',
    ],
    teknologi: ['React', 'TypeScript', 'Vitest', 'Playwright'],
    catatan: 'Toko, barang, dan pesanannya contoh. Kemajuan hanya tersimpan di browser.',
    gambar: [
      { src: 'proyek/bughunt/senter.jpg', alt: 'Toko Rimba dalam gelap, senter menyorot baris potongan, dan tiga bug ada di toples', w: 1440, h: 900 },
      { src: 'proyek/bughunt/laporan.jpg', alt: 'Formulir laporan bug dengan pilihan kejadian, langkah, dan aturan toko', w: 1440, h: 900 },
      { src: 'proyek/bughunt/beranda.jpg', alt: 'Halaman awal Bug Hunt dengan lima bug berwarna di atas judul', w: 1440, h: 900 },
      { src: 'proyek/bughunt/ponsel.jpg', alt: 'Tiga tampilan di HP: toko, senter, dan formulir laporan', w: 1440, h: 900 },
    ],
    tautan: [
      { label: 'Mainkan', nilai: 'GitHub Pages', href: 'https://ravelino-r.github.io/BugHunt/' },
      { label: 'Lihat kode', nilai: 'GitHub', href: 'https://github.com/Ravelino-R/BugHunt' },
    ],
  },
  {
    id: 'flashcrowd',
    jenis: 'proyek',
    bangunan: 'tokoramai',
    sudut: -168,
    hadap: 155,
    label: 'Flash Crowd',
    judul: 'Flash Crowd',
    ringkas: 'Game menyelamatkan toko online yang tumbang saat flash sale. Ada lima tantangan.',
    uraian:
      'Ribuan pembeli datang bersamaan. Pemain mencari bagian yang kewalahan, memasang perbaikan sesuai anggaran, lalu membuka toko lagi. Kerumunan yang sama diputar berdampingan, jadi terlihat apakah perbaikannya menolong atau malah memperparah.',
    fitur: [
      'Lima tantangan, dari server yang kurang sampai database yang terganggu',
      'Tiap pembeli dihitung satu per satu, dan hasilnya dicocokkan dengan rumus antrean',
      'Jalan depan toko yang hidup: antrean maju, dan orang, toko, serta kendaraannya bisa diklik',
      'Dua bahasa, bisa dimainkan dengan papan ketik, dan gerakannya bisa dimatikan',
    ],
    teknologi: ['React', 'TypeScript', 'Canvas', 'Vitest', 'Playwright'],
    catatan: 'Toko dan pembelinya simulasi, bukan data nyata. Kemajuan hanya tersimpan di browser.',
    gambar: [
      { src: 'proyek/flashcrowd/banding.jpg', alt: 'Dua toko dengan kerumunan yang sama: empat server masih penuh sesak, tiga server dengan cache lancar', w: 1440, h: 900 },
      { src: 'proyek/flashcrowd/hasil.jpg', alt: 'Hasil percobaan dengan tulisan Toko selamat, tabel perbandingan, dan grafik pembeli tiap detik', w: 1440, h: 900 },
      { src: 'proyek/flashcrowd/beranda.jpg', alt: 'Halaman awal Flash Crowd dengan orang mengantre di depan toko dan kendaraan di jalan', w: 1440, h: 900 },
      { src: 'proyek/flashcrowd/ponsel.jpg', alt: 'Tiga tampilan di HP: halaman awal, toko yang penuh, dan hasil', w: 1440, h: 900 },
    ],
    tautan: [
      { label: 'Mainkan', nilai: 'GitHub Pages', href: 'https://ravelino-r.github.io/FlashCrowd/' },
      { label: 'Lihat kode', nilai: 'GitHub', href: 'https://github.com/Ravelino-R/FlashCrowd' },
    ],
  },
  {
    id: 'queryclinic',
    jenis: 'proyek',
    bangunan: 'klinik',
    sudut: -72,
    hadap: -58,
    label: 'Query Clinic',
    judul: 'Query Clinic',
    ringkas: 'Game menyembuhkan query SQL yang lambat, di PostgreSQL sungguhan. Ada lima pasien.',
    uraian:
      'Setiap query difoto rontgen: satu kotak adalah satu blok tabel, dan yang menyala sedang dibaca. Pemain memberi resep, misalnya indeks atau query yang ditulis ulang, lalu memotretnya lagi. Di pasien pertama, 1.539 blok turun menjadi 7.',
    fitur: [
      'PostgreSQL berjalan langsung di browser, tanpa server, dan SQL-nya bisa ditulis sendiri',
      'Yang dinilai jumlah blok yang dibaca, bukan milidetik, jadi adil di semua perangkat',
      'Query yang ditulis ulang harus memberi hasil yang sama, juga di database kedua yang isinya berbeda',
      'Dua bahasa, bisa dimainkan dengan papan ketik, dan mengikuti pengaturan kurangi gerakan',
    ],
    teknologi: ['React', 'TypeScript', 'PostgreSQL', 'PGlite', 'Vitest', 'Playwright'],
    catatan: 'Datanya contoh: 100.000 pesanan yang dibuat di browser. Postgres-nya diunduh sekitar 5,7 MB. Kemajuan hanya tersimpan di browser.',
    gambar: [
      { src: 'proyek/queryclinic/sembuh.jpg', alt: 'Dua film rontgen di kotak lampu: 1.539 blok menyala sebelum diberi indeks, 7 blok sesudahnya', w: 1440, h: 900 },
      { src: 'proyek/queryclinic/kasir.jpg', alt: 'Pasien kasir belum sembuh: pencatatannya ringan, tetapi tiga query lain menjadi lambat', w: 1440, h: 900 },
      { src: 'proyek/queryclinic/rapor.jpg', alt: 'Rapor dengan film kelima pasien setelah sembuh', w: 1440, h: 900 },
      { src: 'proyek/queryclinic/ponsel.jpg', alt: 'Tiga tampilan di HP: halaman awal, pasien yang sembuh, dan pilihan resep', w: 1440, h: 900 },
    ],
    tautan: [
      { label: 'Mainkan', nilai: 'GitHub Pages', href: 'https://ravelino-r.github.io/QueryClinic/' },
      { label: 'Lihat kode', nilai: 'GitHub', href: 'https://github.com/Ravelino-R/QueryClinic' },
    ],
  },
  {
    id: 'tentang',
    jenis: 'tentang',
    bangunan: 'rumah',
    sudut: 144,
    label: 'Tentang saya',
    judul: 'Tentang saya',
    ringkas: 'Saya Ravelino Radissey, lulusan Teknik Informatika yang membuat website.',
    uraian:
      'Saya mengerjakan situs dari rancangan sampai siap dipakai, mulai dari halaman usaha sampai dunia 3D seperti yang sedang Anda jelajahi.',
    // Pengalaman, pendidikan, dan keahlian mengikuti CV di public/. Perbarui keduanya bersamaan.
    pengalaman: [
      {
        nama: 'QA web lepas',
        tempat: 'PT. Interindo Multimedia, Jakarta Barat',
        waktu: 'Jan 2026 – Mei 2026',
        isi: 'Menguji aplikasi web secara manual sebelum rilis, menyusun skenario uji, dan melaporkan bug lengkap dengan langkah untuk mengulangnya.',
      },
      {
        nama: 'Magang backend',
        tempat: 'Telkom Indonesia, tim platform IoT Antares, Jakarta',
        waktu: 'Feb 2025 – Agu 2025',
        isi: 'Ikut memindahkan data dari MongoDB ke database baru dan mengecek hasilnya, membuat fitur backend dengan Golang yang terhubung ke tampilan React, menulis query database, dan membantu menyiapkan layanan di server produksi.',
      },
      {
        nama: 'Magang full-stack',
        tempat: 'LSIDB, Universitas Tarumanagara, Jakarta Barat',
        waktu: 'Agu 2024 – Des 2024',
        isi: 'Membuat halaman surat keterangan untuk layanan mahasiswa sebagai proyek latihan, dengan ASP.NET, CSS, JavaScript, dan SQL Server.',
      },
    ],
    pendidikan: [
      { nama: 'S1 Teknik Informatika', tempat: 'Universitas Tarumanagara', waktu: '2022 – 2026', isi: 'IPK 3,84 dari 4,00' },
    ],
    keahlian: [
      { nama: 'Bahasa pemrograman', isi: 'Golang, C#, Java, Python, JavaScript, TypeScript, C++' },
      { nama: 'Web', isi: 'React, Node.js, ASP.NET, Flask, Astro, Three.js, Bootstrap, HTML, CSS' },
      { nama: 'Database', isi: 'PostgreSQL, SQL Server, MongoDB, Supabase' },
      { nama: 'Pengujian', isi: 'Pengujian manual, skenario uji, laporan bug, Vitest, Playwright' },
      { nama: 'Alat kerja', isi: 'Git, GitHub, GitLab, Docker, Linux/WSL, Figma, Microsoft Excel' },
      { nama: '3D di browser', isi: 'Three.js. Semua bangunan di pulau ini dibuat lewat kode.' },
      { nama: 'Kerapian', isi: 'Tampilan ponsel, akses papan ketik, animasi yang bisa dikurangi' },
    ],
    tautan: [
      { label: 'Profil GitHub', href: 'https://github.com/Ravelino-R' },
      { label: 'Portofolio versi 2D', nilai: 'Satu garis', href: 'https://ravelino-r.github.io/SatuGaris/' },
      { label: 'Unduh CV', nilai: 'PDF, bahasa Inggris', href: 'Ravelino_Radissey_CV.pdf' }, // filenya di public/
    ],
  },
  {
    id: 'kontak',
    jenis: 'kontak',
    bangunan: 'kotakpos',
    sudut: 0,
    label: 'Kontak',
    judul: 'Kirim pesan',
    ringkas: 'Butuh website, atau sedang mencari orang untuk tim Anda?',
    uraian: 'Ceritakan apa yang ingin dibuat, untuk siapa, dan kapan dibutuhkan.',
    tautan: [
      { label: 'WhatsApp', nilai: '+62 812-3741-7484', href: 'https://wa.me/6281237417484' },
      { label: 'Email', nilai: 'ravelino241@gmail.com', href: 'mailto:ravelino241@gmail.com' },
      { label: 'GitHub', nilai: 'Ravelino-R', href: 'https://github.com/Ravelino-R' },
    ],
  },
  // Lahan kosong: mengajak klien. Biarkan di urutan terakhir, letaknya bergeser sendiri saat proyek bertambah.
  { id: 'lahan', jenis: 'pintasan', bangunan: 'lahan', label: 'Proyek Anda?', buka: 'kontak' },
]
