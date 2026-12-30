// Teks antarmuka dalam dua bahasa, dan penggabung isi data.js dengan terjemahannya.
import { profil, tempat } from './data.js'
import { profilEn, tempatEn, tautanEn } from './data-en.js'

// Kunci yang dipakai index.html lewat data-t (isi teks) dan data-t-aria (aria-label).
export const teks = {
  id: {
    judulHalaman: 'Ravelino Radissey',
    deskripsi: 'Portofolio 3D interaktif Ravelino Radissey. Jelajahi pulau kecil berisi website buatannya.',
    altPratinjau: 'Pulau melayang berisi bangunan kecil, satu untuk tiap proyek Ravelino Radissey',
    menuUtama: 'Menu utama', karya: 'Karya', tentang: 'Tentang', kontak: 'Kontak',
    malam: 'Malam', siang: 'Siang', daftar: 'Daftar', pulau: 'Pulau',
    tempatDiPulau: 'Tempat di pulau', lihatKarya: 'Lihat karya', hubungi: 'Hubungi saya', versi2d: 'Buka versi 2D',
    petunjuk: 'Geser untuk memutar pulau, pilih bangunan untuk masuk.',
    tutup: 'Tutup', contoh: 'Contoh', gambar: 'Gambar', fitur: 'Yang bisa dilakukan', teknologi: 'Dibuat dengan',
    pengalaman: 'Pengalaman', pendidikan: 'Pendidikan', keahlian: 'Keahlian',
    catatanGambar: '',
  },
  en: {
    judulHalaman: 'Ravelino Radissey',
    deskripsi: 'The interactive 3D portfolio of Ravelino Radissey. Explore a small island filled with handmade websites.',
    altPratinjau: 'A floating island with small buildings, one for each project by Ravelino Radissey',
    menuUtama: 'Main menu', karya: 'Work', tentang: 'About', kontak: 'Contact',
    malam: 'Night', siang: 'Day', daftar: 'List', pulau: 'Island',
    tempatDiPulau: 'Places on the island', lihatKarya: 'See my work', hubungi: 'Contact me', versi2d: 'Open the 2D version',
    petunjuk: 'Drag to turn the island, pick a building to go in.',
    tutup: 'Close', contoh: 'Sample', gambar: 'Images of', fitur: 'What it does', teknologi: 'Built with',
    pengalaman: 'Experience', pendidikan: 'Education', keahlian: 'Skills',
    catatanGambar: 'The screenshots show the Indonesian interface.',
  },
}

const keInggris = (s) => tautanEn[s] ?? s

export function isiBahasa(bahasa) {
  if (bahasa !== 'en') return { profil, tempat }
  return {
    profil: { ...profil, ...profilEn },
    tempat: tempat.map((t) => {
      const { alt, ...e } = tempatEn[t.id] ?? {}
      return {
        ...t,
        ...e,
        ...(t.gambar && { gambar: t.gambar.map((g, i) => ({ ...g, alt: alt?.[i] ?? g.alt })) }),
        ...(t.tautan && { tautan: t.tautan.map((l) => ({ ...l, label: keInggris(l.label), ...(l.nilai && { nilai: keInggris(l.nilai) }) })) }),
      }
    }),
  }
}

// Urutan: alamat (?lang=en atau /en), pilihan terakhir pengunjung, lalu bahasa browser.
// Browser yang tidak mencantumkan bahasa Indonesia sama sekali mendapat versi Inggris.
export function pilihBahasa({ search, pathname }, tersimpan, bahasaBrowser) {
  const diminta = new URLSearchParams(search).get('lang') ?? (/\/en(\.html)?$/.test(pathname) ? 'en' : null)
  if (Object.hasOwn(teks, diminta ?? '')) return diminta
  if (Object.hasOwn(teks, tersimpan ?? '')) return tersimpan
  return bahasaBrowser.some((b) => /^(id|in)\b/i.test(b)) ? 'id' : 'en'
}
