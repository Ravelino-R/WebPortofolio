import { teks } from './src/bahasa.js'

// Alamat situs setelah terbit. Pratinjau di LinkedIn dan WhatsApp butuh alamat lengkap.
export const ALAMAT = 'https://ravelino-r.github.io/WebPortofolio/'

const aman = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Judul, deskripsi, dan pratinjau tautan. Harus ada di HTML karena pembaca tautan tidak menjalankan JavaScript.
export function kepala(b) {
  const T = teks[b], url = { id: ALAMAT, en: `${ALAMAT}en` }
  const og = {
    'og:type': 'website',
    'og:site_name': 'Ravelino Radissey',
    'og:title': T.judulHalaman,
    'og:description': T.deskripsi,
    'og:url': url[b],
    'og:locale': { id: 'id_ID', en: 'en_US' }[b],
    'og:image': `${ALAMAT}pratinjau-${b}.jpg`,
    'og:image:type': 'image/jpeg',
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': T.altPratinjau,
  }
  return [
    `<title>${aman(T.judulHalaman)}</title>`,
    `<meta name="description" content="${aman(T.deskripsi)}">`,
    ...Object.entries(og).map(([k, v]) => `<meta property="${k}" content="${aman(v)}">`),
    '<meta name="twitter:card" content="summary_large_image">',
    `<link rel="alternate" hreflang="id" href="${url.id}">`,
    `<link rel="alternate" hreflang="en" href="${url.en}">`,
  ].join('\n  ')
}

const TANDA = '<!--kepala-->'

// en.html sama dengan index.html, hanya bahasa dan kepalanya berbeda. GitHub Pages membukanya di alamat /en.
const duaBahasa = {
  name: 'dua-bahasa',
  transformIndexHtml(html, { server }) {
    if (!html.includes(TANDA)) throw new Error(`index.html: ${TANDA} hilang`)
    return server ? html.replace(TANDA, () => kepala('id')) : html // saat build, diisi di generateBundle
  },
  generateBundle: {
    order: 'post',
    handler(_, berkas) {
      const asli = berkas['index.html'].source
      berkas['index.html'].source = asli.replace(TANDA, () => kepala('id'))
      this.emitFile({ type: 'asset', fileName: 'en.html', source: asli.replace('<html lang="id">', '<html lang="en">').replace(TANDA, () => kepala('en')) })
    },
  },
}

// `base: './'` membuat hasil build bisa ditaruh di alamat mana pun, termasuk subfolder.
export default { base: './', plugins: [duaBahasa], build: { target: 'es2022', chunkSizeWarningLimit: 700 } }
