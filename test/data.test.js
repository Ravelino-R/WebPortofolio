import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import { tempat } from '../src/data.js'
import { tempatEn, tautanEn } from '../src/data-en.js'
import { kepala, ALAMAT } from '../vite.config.js'
import { teks, isiBahasa, pilihBahasa } from '../src/bahasa.js'
import { tataLetak, selisih, AIR_TERJUN, JARAK_MIN } from '../src/tata-letak.js'
import { pembuat, gabung, satukan } from '../src/bangunan.js'
import { Box3 } from 'three'

const ada = (p) => existsSync(new URL(`../public/${p}`, import.meta.url))

test('id unik dan pintasan menuju tempat yang ada', () => {
  const id = tempat.map((t) => t.id)
  assert.equal(new Set(id).size, id.length)
  for (const t of tempat) if (t.buka) assert.ok(id.includes(t.buka), t.id)
})

test('setiap tempat punya bangunan yang dikenal dan tidak bertumpuk', () => {
  const susunan = tataLetak(tempat)
  for (const t of susunan) {
    assert.ok(pembuat[t.bangunan], `${t.id}: bangunan "${t.bangunan}" tidak dikenal`)
    assert.ok(selisih(t.sudut, AIR_TERJUN) >= JARAK_MIN, `${t.id} menutupi air terjun`)
    for (const u of susunan) {
      if (u !== t) assert.ok(selisih(t.sudut, u.sudut) >= JARAK_MIN, `${t.id} dan ${u.id} terlalu dekat`)
    }
  }
})

test('gambar ada dan punya teks pengganti', () => {
  for (const t of tempat) for (const g of t.gambar ?? []) {
    assert.ok(ada(g.src), g.src)
    assert.ok(g.alt && g.w && g.h, g.src)
  }
})

test('tautan asli punya alamat, dan file lokalnya ada', () => {
  for (const t of tempat) for (const l of t.tautan ?? []) {
    if (l.contoh) continue
    assert.ok(l.href, `${t.id}: ${l.label}`)
    if (!/^(https:|mailto:|tel:)/.test(l.href)) assert.ok(ada(l.href), l.href)
  }
})

test('semua isi punya terjemahan Inggris di data-en.js', () => {
  for (const t of tempat) {
    const e = tempatEn[t.id]
    assert.ok(e, `${t.id}: belum ada di data-en.js`)
    for (const k of ['label', 'judul', 'ringkas', 'uraian', 'catatan']) assert.equal(!!e[k], !!t[k], `${t.id}: ${k}`)
    for (const k of ['fitur', 'keahlian']) assert.equal(e[k]?.length, t[k]?.length, `${t.id}: jumlah ${k}`)
    for (const k of ['pengalaman', 'pendidikan']) {
      const bentuk = (d) => d?.map((r) => Object.keys(r).sort().join())
      assert.deepEqual(bentuk(e[k]), bentuk(t[k]), `${t.id}: ${k}`)
    }
    assert.equal(e.alt?.length, t.gambar?.length, `${t.id}: jumlah alt`)
    for (const l of t.tautan ?? []) assert.ok(tautanEn[l.label], `${t.id}: tautan "${l.label}" belum ada di tautanEn`)
  }
  assert.deepEqual(Object.keys(tempatEn).sort(), tempat.map((t) => t.id).sort())
  assert.deepEqual(Object.keys(teks.en), Object.keys(teks.id))
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  for (const [, k] of html.matchAll(/data-t(?:-aria)?="(\w+)"/g)) assert.ok(teks.id[k] && teks.en[k], `index.html: ${k}`)
})

test('versi Inggris hanya mengganti teks', () => {
  const en = isiBahasa('en').tempat
  en.forEach((t, i) => {
    const a = tempat[i]
    assert.deepEqual([t.id, t.bangunan, t.sudut, t.hadap, t.buka], [a.id, a.bangunan, a.sudut, a.hadap, a.buka])
    assert.deepEqual(t.gambar?.map((g) => g.src), a.gambar?.map((g) => g.src))
    assert.deepEqual(t.tautan?.map((l) => l.href), a.tautan?.map((l) => l.href))
  })
})

test('bahasa dipilih dari alamat, lalu ingatan, lalu browser', () => {
  const di = (search, pathname = '/WebPortofolio/') => ({ search, pathname })
  assert.equal(pilihBahasa(di('?lang=en'), 'id', ['id-ID']), 'en')
  assert.equal(pilihBahasa(di('?lang=xx'), 'id', ['en-US']), 'id')
  assert.equal(pilihBahasa(di(''), null, ['en-US', 'id']), 'id')
  assert.equal(pilihBahasa(di(''), null, ['en-US']), 'en')
  assert.equal(pilihBahasa(di(''), 'toString', ['id-ID']), 'id')
  assert.equal(pilihBahasa(di('', '/WebPortofolio/en'), 'id', ['id-ID']), 'en')
  assert.equal(pilihBahasa(di('?lang=id', '/WebPortofolio/en'), null, ['en-US']), 'id')
})

test('pratinjau tautan lengkap dan gambarnya cukup kecil untuk WhatsApp', () => {
  for (const b of ['id', 'en']) {
    const html = kepala(b)
    const gambar = html.match(/property="og:image" content="([^"]+)"/)[1]
    assert.ok(gambar.startsWith(ALAMAT), gambar)
    const isi = readFileSync(new URL(`../public/${gambar.slice(ALAMAT.length)}`, import.meta.url))
    assert.ok(isi.length < 300_000, `${gambar}: ${isi.length} byte`)
    for (const k of ['og:title', 'og:description', 'og:url', 'og:image:alt']) assert.match(html, new RegExp(`property="${k}" content="[^"]{10,}"`))
  }
})

test('semua jenis bangunan bisa dibuat dan digabung', () => {
  for (const [nama, buat] of Object.entries(pembuat)) assert.ok(gabung(buat()).children.length, nama)
})

test('versi HP digambar dengan sedikit potongan dan ukurannya sama', () => {
  const kotak = (g) => { const b = new Box3().setFromObject(g, true); return [...b.min, ...b.max].map((n) => +n.toFixed(3)) }
  for (const [nama, buat] of Object.entries(pembuat)) {
    const g = gabung(buat())
    const awal = kotak(g)
    satukan(g)
    assert.ok(g.children.length <= 10, `${nama}: ${g.children.length} potongan`)
    assert.deepEqual(kotak(g), awal, nama)
  }
})

test('tiap bangunan proyek punya animasi yang tidak pernah rusak', () => {
  for (const { id, bangunan } of tempat.filter((t) => t.jenis === 'proyek' && t.bangunan !== 'toko')) {
    const g = pembuat[bangunan]()
    const { bagian, gerak } = g.userData
    assert.ok(bagian?.length && gerak, `${id}: belum ada animasi`)
    gabung(g, bagian)
    // Di HP isi tiap potongan disatukan, jadi hanya potongannya yang boleh bergerak, bukan anak di dalamnya.
    const dalam = () => JSON.stringify(bagian.map((o) => { const s = []; o.traverse((a) => { if (a !== o) { a.updateMatrix(); s.push(...a.matrix.elements) } }); return s }))
    const dalamAwal = dalam()
    const pose = () => JSON.stringify(bagian.map((o) => [...o.position, ...o.rotation.toArray().slice(0, 3), ...o.scale]))
    gerak(0)
    const awal = pose()
    for (let t = -0.05; t < 60; t += 0.13) { // waktu bingkai pertama bisa sedikit negatif
      gerak(t)
      assert.ok(!pose().includes('null'), `${id}: nilai rusak pada detik ${t}`)
      for (const o of bagian) assert.ok(o.position.length() < 4, `${id}: bagian terlempar`)
    }
    assert.equal(dalam(), dalamAwal, `${id}: anak di dalam potongan ikut bergerak, padahal di HP disatukan`)
    gerak(1.3)
    assert.notEqual(pose(), awal, `${id}: tidak bergerak`)
  }
})

test('proyek baru mendapat petak sendiri, lahan mengalah saat pulau penuh', () => {
  const tetap = [{ id: 'kontak', sudut: 0 }, { id: 'tentang', sudut: 144 }]
  const lahan = { id: 'lahan', jenis: 'pintasan' }
  const proyek = (n) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, jenis: 'proyek' }))
  const penuh = tataLetak([...tetap, ...proyek(12), lahan])
  assert.equal(penuh.length, 14)
  assert.equal(new Set(penuh.map((t) => t.sudut)).size, 14)
  assert.throws(() => tataLetak([...tetap, ...proyek(13)]), /Pulau penuh/)
})
