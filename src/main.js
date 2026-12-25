import { profil, tempat } from './data.js'
import { tataLetak } from './tata-letak.js'

const $ = (s) => document.querySelector(s)
const badan = document.body
const panel = $('#panel')
const daftar = $('#daftar')
const kanvas = $('#kanvas')
const halaman = tempat.filter((t) => t.jenis !== 'pintasan')
const kurangiGerak = matchMedia('(prefers-reduced-motion: reduce)')

let dunia = null
let modeDaftar = false
let terbuka = null
let asalFokus = null

function el(tag, atribut = {}, ...anak) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(atribut)) e.setAttribute(k, v)
  e.append(...anak.filter(Boolean))
  return e
}

function tautan(l) {
  const isi = [el('strong', {}, l.label), l.nilai && el('span', {}, l.nilai)]
  if (l.contoh) return el('div', {}, ...isi, el('em', {}, 'Contoh'))
  const luar = l.href.startsWith('https:') ? { target: '_blank', rel: 'noopener' } : {}
  const unduh = /^[a-z]+:/.test(l.href) ? {} : { download: '' }
  return el('a', { href: l.href, ...luar, ...unduh }, ...isi)
}

function isi(t, atribut = {}, atributJudul = {}) {
  return el('article', { class: `isi ${t.jenis}`, ...atribut },
    el('h2', atributJudul, t.judul),
    el('p', { class: 'ringkas' }, t.ringkas),
    t.gambar && el('div', { class: 'galeri', tabindex: 0, role: 'group', 'aria-label': `Gambar ${t.judul}` },
      ...t.gambar.map((g) => el('img', { src: g.src, alt: g.alt, width: g.w, height: g.h, loading: 'lazy' }))),
    el('p', {}, t.uraian),
    t.fitur && el('section', {}, el('h3', {}, 'Yang bisa dilakukan'), el('ul', {}, ...t.fitur.map((f) => el('li', {}, f)))),
    t.teknologi && el('section', {}, el('h3', {}, 'Dibuat dengan'), el('p', {}, t.teknologi.join(', '))),
    t.keahlian && el('dl', {}, ...t.keahlian.map((k) => el('div', {}, el('dt', {}, k.nama), el('dd', {}, k.isi)))),
    t.tautan?.length && el('div', { class: 'tautan' }, ...t.tautan.map(tautan)),
    t.catatan && el('p', { class: 'catatan' }, t.catatan),
  )
}

// Alamat (#webtravel, #kontak, ...) menentukan apa yang terbuka, jadi tombol Kembali ikut bekerja.
function ikutiAlamat() {
  const t = halaman.find((x) => x.id === location.hash.slice(1))
  if (modeDaftar) {
    const tujuan = t && document.getElementById(`daftar-${t.id}`)
    if (tujuan) { tujuan.scrollIntoView(); tujuan.focus({ preventScroll: true }) } else scrollTo(0, 0)
    return
  }
  if (t) bukaPanel(t)
  else tutupPanel()
  dunia?.fokus(t?.id ?? null)
}

function bukaPanel(t) {
  if (!terbuka) asalFokus = document.activeElement
  terbuka = t
  $('#isi-panel').replaceChildren(isi(t, {}, { id: 'judul-panel' }))
  const i = halaman.indexOf(t)
  for (const [id, geser] of [['#sebelum', -1], ['#sesudah', 1]]) {
    const n = halaman[(i + geser + halaman.length) % halaman.length]
    $(id).href = `#${n.id}`
    $(id).textContent = geser < 0 ? `← ${n.label}` : `${n.label} →`
  }
  panel.hidden = false
  panel.scrollTop = 0
  badan.classList.add('panel-buka')
  panel.focus({ preventScroll: true })
}

function tutupPanel() {
  if (!terbuka) return
  terbuka = null
  panel.hidden = true
  badan.classList.remove('panel-buka')
  if (asalFokus?.isConnected) asalFokus.focus({ preventScroll: true })
}

const keHalaman = (id) => { location.hash = id }

function aturDaftar(nyala) {
  modeDaftar = nyala
  if (nyala) tutupPanel()
  badan.classList.toggle('mode-daftar', nyala)
  daftar.hidden = !nyala
  $('#dunia').hidden = nyala
  $('#tombol-daftar').textContent = nyala ? 'Pulau' : 'Daftar'
  $('#tombol-daftar').setAttribute('aria-pressed', nyala)
  dunia?.aktif(!nyala)
  ikutiAlamat()
}

function aturMalam(nyala) {
  document.documentElement.classList.toggle('malam', nyala)
  $('#tombol-malam').textContent = nyala ? 'Siang' : 'Malam'
  $('#tombol-malam').setAttribute('aria-pressed', nyala)
  $('meta[name=theme-color]').content = nyala ? '#0a1a30' : '#6fbcd6'
  dunia?.malam(nyala)
}

// Geser pusat pandangan supaya bangunan tidak tertutup teks atau panel.
function geserPandang() {
  const sempit = innerWidth <= 760
  if (terbuka) return sempit ? { x: 0, y: panel.offsetHeight / 2 } : { x: (panel.offsetWidth + 16) / 2, y: 0 }
  return sempit ? { x: 0, y: innerHeight * 0.13 } : { x: -innerWidth * 0.15, y: 0 }
}

$('.pembuka h1').textContent = profil.nama
$('.pembuka p').textContent = profil.pembuka
for (const a of document.querySelectorAll('[data-karya]')) a.href = `#${halaman.find((t) => t.jenis === 'proyek').id}`
daftar.append(
  el('div', {}, el('h1', {}, profil.nama), el('p', { class: 'buka' }, profil.pembuka.split('. ')[0] + '.')),
  ...halaman.map((t) => isi(t, { id: `daftar-${t.id}`, tabindex: -1 })),
)

$('#tutup').onclick = () => keHalaman('')
$('.nama').onclick = (e) => { e.preventDefault(); keHalaman(''); if (modeDaftar) scrollTo(0, 0) }
$('#tombol-malam').onclick = () => aturMalam(!document.documentElement.classList.contains('malam'))
$('#tombol-daftar').onclick = () => aturDaftar(!modeDaftar)
addEventListener('hashchange', ikutiAlamat)
addEventListener('keydown', (e) => { if (e.key === 'Escape' && terbuka) keHalaman('') })

const jam = new Date().getHours()
aturMalam(jam < 6 || jam >= 18)
ikutiAlamat()

function tanpa3D(sebab) {
  console.warn('3D tidak tersedia, memakai tampilan daftar.', sebab)
  dunia?.aktif(false)
  dunia = null
  aturDaftar(true)
  $('#tombol-daftar').hidden = true
}

try {
  const { buatDunia } = await import('./dunia.js')
  dunia = buatDunia({
    kanvas,
    wadahLabel: $('#label'),
    tempat: tataLetak(tempat),
    geserPandang,
    pilih: (t) => keHalaman(t.buka ?? t.id),
    gerak: () => !kurangiGerak.matches,
  })
  kanvas.addEventListener('webglcontextlost', tanpa3D)
  dunia.malam(document.documentElement.classList.contains('malam'), true)
  dunia.fokus(terbuka?.id ?? null, true)
  dunia.aktif(!modeDaftar)
  kanvas.classList.add('siap')
} catch (e) {
  tanpa3D(e)
}
