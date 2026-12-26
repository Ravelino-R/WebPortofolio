import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { tempat } from '../src/data.js'
import { tataLetak, selisih, AIR_TERJUN, JARAK_MIN } from '../src/tata-letak.js'
import { pembuat, gabung } from '../src/bangunan.js'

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

test('semua jenis bangunan bisa dibuat dan digabung', () => {
  for (const [nama, buat] of Object.entries(pembuat)) assert.ok(gabung(buat()).children.length, nama)
})

test('tiap bangunan proyek punya animasi yang tidak pernah rusak', () => {
  for (const { id, bangunan } of tempat.filter((t) => t.jenis === 'proyek' && t.bangunan !== 'toko')) {
    const g = pembuat[bangunan]()
    const { bagian, gerak } = g.userData
    assert.ok(bagian?.length && gerak, `${id}: belum ada animasi`)
    gabung(g, bagian)
    const pose = () => JSON.stringify(bagian.map((o) => [...o.position, ...o.rotation.toArray().slice(0, 3), ...o.scale]))
    gerak(0)
    const awal = pose()
    for (let t = -0.05; t < 60; t += 0.13) { // waktu bingkai pertama bisa sedikit negatif
      gerak(t)
      assert.ok(!pose().includes('null'), `${id}: nilai rusak pada detik ${t}`)
      for (const o of bagian) assert.ok(o.position.length() < 4, `${id}: bagian terlempar`)
    }
    gerak(1.3)
    assert.notEqual(pose(), awal, `${id}: tidak bergerak`)
  }
})

test('proyek baru mendapat petak sendiri, lahan mengalah saat pulau penuh', () => {
  const tetap = [{ id: 'kontak', sudut: 0 }, { id: 'tentang', sudut: 150 }]
  const lahan = { id: 'lahan', jenis: 'pintasan' }
  const proyek = (n) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, jenis: 'proyek' }))
  const penuh = tataLetak([...tetap, ...proyek(9), lahan])
  assert.equal(penuh.length, 11)
  assert.equal(new Set(penuh.map((t) => t.sudut)).size, 11)
  assert.throws(() => tataLetak([...tetap, ...proyek(10)]), /Pulau penuh/)
})
