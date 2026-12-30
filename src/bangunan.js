// Semua objek 3D, dibuat dari bentuk dasar. Sisi depan bangunan menghadap +z.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const simpanan = new Map()
export function cat(warna) {
  if (!simpanan.has(warna)) simpanan.set(warna, new THREE.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 0.9 }))
  return simpanan.get(warna)
}

// Bahan yang menyala saat malam. dunia.js mengatur emissiveIntensity.
export const kaca = new THREE.MeshStandardMaterial({ color: '#9fd0dc', emissive: '#ffb347', emissiveIntensity: 0, roughness: 0.3 })
export const lampu = new THREE.MeshStandardMaterial({ color: '#fff1cf', emissive: '#ffb347', emissiveIntensity: 0 })
const air = new THREE.MeshStandardMaterial({ color: '#4cc0d4', roughness: 0.15 })

export function jala(geo, bahan, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, typeof bahan === 'string' ? cat(bahan) : bahan)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  return m
}
// y adalah alas benda, bukan titik tengahnya.
const kotak = (w, h, d, b, x, y, z) => jala(new THREE.BoxGeometry(w, h, d), b, x, y + h / 2, z)
const tabung = (r1, r2, h, b, x, y, z, n = 8) => jala(new THREE.CylinderGeometry(r1, r2, h, n), b, x, y + h / 2, z)
const grup = (...anak) => new THREE.Group().add(...anak)

function atapLimas(w, h, d, b, x, y, z) {
  const m = jala(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4), b, x, y + h / 2, z)
  m.scale.set(w, h, d)
  return m
}
function atapPelana(w, h, d, b, x, y, z) {
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)])
  return jala(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), b, x, y, z - d / 2)
}

export function pohon(skala = 1, daun = '#4f9650') {
  const g = grup(
    tabung(0.07, 0.11, 0.6, '#7a5238', 0, 0, 0, 6),
    jala(new THREE.IcosahedronGeometry(0.5, 0), daun, 0, 0.95, 0),
    jala(new THREE.IcosahedronGeometry(0.34, 0), daun, 0.2, 1.35, 0.08),
  )
  g.scale.setScalar(skala)
  return g
}

export function palem(skala = 1) {
  const g = new THREE.Group()
  for (let i = 0; i < 5; i++) {
    const r = tabung(0.075 - i * 0.006, 0.09 - i * 0.006, 0.36, '#9a7350', i * i * 0.025, i * 0.34, 0, 6)
    r.rotation.z = -i * 0.07
    g.add(r)
  }
  for (let i = 0; i < 7; i++) {
    const daun = jala(new THREE.ConeGeometry(0.15, 1.1, 4).scale(1, 1, 0.25).translate(0, 0.55, 0), i % 2 ? '#3f9a5a' : '#56ad5c')
    daun.rotation.x = 1.75 + (i % 2) * 0.25
    const poros = grup(daun)
    poros.rotation.y = (i / 7) * Math.PI * 2
    poros.position.set(0.42, 1.7, 0)
    g.add(poros)
  }
  g.add(jala(new THREE.IcosahedronGeometry(0.1, 0), '#7a5238', 0.5, 1.6, 0.1))
  g.scale.setScalar(skala)
  return g
}

export function tiangLampu() {
  return grup(
    tabung(0.035, 0.05, 1.05, '#2e4850', 0, 0, 0, 6),
    jala(new THREE.IcosahedronGeometry(0.13, 1), lampu, 0, 1.15, 0),
  )
}

export function mobil() {
  const g = grup(
    kotak(0.5, 0.2, 1, '#e4483b', 0, 0.12, 0),
    kotak(0.44, 0.2, 0.52, kaca, 0, 0.32, -0.06),
    kotak(0.46, 0.05, 0.54, '#e4483b', 0, 0.52, -0.06),
    kotak(0.12, 0.08, 0.03, lampu, 0.15, 0.2, 0.5),
    kotak(0.12, 0.08, 0.03, lampu, -0.15, 0.2, 0.5),
    kotak(0.34, 0.1, 0.16, '#8a5a3c', 0, 0.57, -0.06), // koper di atap
  )
  for (const x of [-0.25, 0.25]) for (const z of [-0.3, 0.3]) {
    g.add(jala(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 10).rotateZ(Math.PI / 2), '#22333a', x, 0.12, z))
  }
  return gabung(g)
}

export function awan() {
  const g = grup(
    jala(new THREE.IcosahedronGeometry(0.8, 1), '#ffffff', 0, 0, 0),
    jala(new THREE.IcosahedronGeometry(0.55, 1), '#ffffff', 0.85, -0.12, 0.1),
    jala(new THREE.IcosahedronGeometry(0.5, 1), '#ffffff', -0.8, -0.15, 0),
  )
  g.traverse((o) => { o.castShadow = o.receiveShadow = false })
  gabung(g).scale.y = 0.65
  return grup(g)
}

// Bagian yang bergerak: `bagian` tidak ikut digabung, `jalan(t)` dipanggil tiap bingkai dengan waktu dalam detik.
function hidupkan(g, bagian, jalan) {
  g.add(...bagian)
  g.userData.bagian = bagian
  g.userData.gerak = jalan
  return g
}

function vila() {
  const batu = '#d9cdb8', kayu = '#8a5a3c', atap = '#d0573a'
  const g = grup(
    kotak(3.3, 0.16, 2.9, batu, 0, 0, 0),
    kotak(1.7, 1.15, 1.2, '#fff6e6', -0.55, 0.16, -0.7),
    atapLimas(2.4, 0.95, 1.95, atap, -0.55, 1.3, -0.6),
    atapLimas(0.9, 0.5, 0.75, atap, -0.55, 1.95, -0.6),
    kotak(0.55, 0.8, 0.04, kaca, -0.95, 0.18, -0.09),
    kotak(0.55, 0.8, 0.04, kaca, -0.2, 0.18, -0.09),
    kotak(0.06, 0.8, 0.06, kayu, -0.58, 0.18, -0.08),
    // bale di samping
    kotak(0.95, 0.22, 0.95, kayu, 1.05, 0.16, -0.8),
    kotak(0.75, 0.1, 0.75, '#fff6e6', 1.05, 0.38, -0.8),
    atapLimas(1.35, 0.7, 1.35, '#c79a56', 1.05, 1.2, -0.8),
    // kolam
    kotak(1.9, 0.06, 0.95, '#f4ead6', -0.35, 0.16, 0.8),
    kotak(1.7, 0.03, 0.75, air, -0.35, 0.21, 0.8),
  )
  for (const x of [0.65, 1.45]) for (const z of [-1.2, -0.4]) g.add(kotak(0.07, 0.86, 0.07, kayu, x, 0.38, z))
  for (const x of [-1.35, 0.25]) g.add(kotak(0.08, 1.15, 0.08, kayu, x, 0.16, 0.2))
  for (const x of [0.95, 1.35]) {
    const kursi = grup(kotak(0.26, 0.08, 0.6, '#fff6e6', 0, 0.12, 0), kotak(0.26, 0.3, 0.06, '#e4483b', 0, 0.16, -0.3))
    kursi.position.set(x, 0.14, 0.85)
    g.add(kursi)
  }
  const p = palem(0.95); p.position.set(-1.5, 0.1, 0.1); gabung(p)
  // pelampung hanyut di kolam, dengan riak di sekelilingnya
  const pelampung = new THREE.Group()
  for (let i = 0; i < 8; i++) pelampung.add(jala(new THREE.TorusGeometry(0.13, 0.05, 6, 3, Math.PI / 4).rotateX(Math.PI / 2).rotateY((i * Math.PI) / 4), i % 2 ? '#ffffff' : '#e4483b'))
  gabung(pelampung)
  const riak = [0, 0.5].map(() => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.19, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false }))
    m.position.y = 0.25
    return m
  })
  return hidupkan(g, [p, pelampung, ...riak], (t) => {
    p.rotation.z = Math.sin(t * 1.1) * 0.05
    p.rotation.x = Math.sin(t * 0.8 + 1) * 0.03
    const x = -0.35 + Math.sin(t * 0.35) * 0.52, z = 0.8 + Math.sin(t * 0.55) * 0.08
    pelampung.position.set(x, 0.265 + Math.sin(t * 2) * 0.012, z)
    pelampung.rotation.set(Math.sin(t * 1.7) * 0.08, t * 0.4, 0)
    riak.forEach((m, i) => {
      const u = (t * 0.45 + i * 0.5) % 1
      m.position.x = x; m.position.z = z
      m.scale.setScalar(1 + u * 0.5)
      m.material.opacity = 0.7 * (1 - u)
    })
  })
}

function dapur() {
  const hijau = '#2c5d49', kayu = '#c08a55', putih = '#f7f3ea'
  const g = grup(
    kotak(3.2, 0.14, 2.7, '#8a5a3c', 0, 0, 0),
    kotak(3.2, 2.1, 0.12, '#f0d9b5', 0, 0.14, -1.29),
    kotak(0.12, 2.1, 2.58, '#f0d9b5', -1.54, 0.14, 0),
    kotak(3.3, 0.1, 0.24, hijau, 0, 2.24, -1.29),
    kotak(0.24, 0.1, 2.7, hijau, -1.54, 2.24, 0),
    // lemari bawah dan meja
    kotak(2.9, 0.62, 0.55, hijau, 0.05, 0.14, -0.95),
    kotak(2.95, 0.07, 0.62, kayu, 0.05, 0.76, -0.94),
    kotak(0.55, 0.62, 1.1, hijau, -1.2, 0.14, -0.15),
    kotak(0.62, 0.07, 1.15, kayu, -1.19, 0.76, -0.15),
    // kompor, oven, penghisap asap
    kotak(0.7, 0.05, 0.5, '#22333a', 0.35, 0.83, -0.93),
    kotak(0.5, 0.34, 0.03, kaca, 0.35, 0.26, -0.66),
    kotak(0.35, 0.55, 0.3, '#b8c4c4', 0.35, 1.68, -1.08),
    tabung(0.25, 0.42, 0.25, '#b8c4c4', 0.35, 1.44, -1.02, 4),
    tabung(0.15, 0.13, 0.18, '#e4483b', 0.2, 0.88, -0.93, 10),
    tabung(0.11, 0.1, 0.13, '#ffbe3d', 0.52, 0.88, -0.9, 10),
    // jendela dan rak
    kotak(0.85, 0.65, 0.04, putih, -0.6, 1.18, -1.22),
    kotak(0.73, 0.53, 0.05, kaca, -0.6, 1.24, -1.21),
    kotak(0.65, 0.06, 0.24, kayu, 1.15, 1.35, -1.1),
    tabung(0.08, 0.06, 0.16, '#e4483b', 0.98, 1.41, -1.1),
    tabung(0.07, 0.07, 0.22, '#5aa8b8', 1.17, 1.41, -1.1),
    tabung(0.08, 0.06, 0.14, '#ffbe3d', 1.35, 1.41, -1.1),
    // meja tengah
    kotak(1.35, 0.6, 0.6, kayu, 0.45, 0.14, 0.4),
    kotak(1.55, 0.08, 0.75, putih, 0.45, 0.74, 0.4),
    tabung(0.18, 0.1, 0.1, '#5aa8b8', 0.65, 0.82, 0.4, 10),
    jala(new THREE.IcosahedronGeometry(0.075, 0), '#e4483b', 0.61, 0.95, 0.4),
    jala(new THREE.IcosahedronGeometry(0.075, 0), '#ffbe3d', 0.71, 0.95, 0.43),
  )
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
    if ((i + j) % 2) g.add(kotak(0.58, 0.015, 0.58, putih, -1.12 + i * 0.6, 0.14, -0.7 + j * 0.6))
  }
  for (const x of [-0.65, -0.1, 0.8, 1.25]) g.add(kotak(0.16, 0.03, 0.03, '#ffbe3d', x, 0.62, -0.66))
  for (const x of [0.1, 0.8]) {
    g.add(tabung(0.15, 0.15, 0.06, '#e4483b', x, 0.52, 0.98, 12), tabung(0.03, 0.05, 0.38, '#22333a', x, 0.14, 0.98))
  }
  // lampu gantung pada balok, porosnya di balok supaya bisa berayun
  g.add(kotak(0.08, 0.08, 2, kayu, 1.05, 2.3, -0.4))
  const gantung = grup(
    tabung(0.01, 0.01, 0.5, '#22333a', 0, -0.5, 0), tabung(0.05, 0.2, 0.18, '#e4483b', 0, -0.65, 0, 12),
    jala(new THREE.IcosahedronGeometry(0.08, 1), lampu, 0, -0.66, 0),
  )
  gantung.position.set(1.05, 2.3, 0.4)
  gabung(gantung)
  // tutup panci yang bergetar dan uapnya
  const tutup = gabung(grup(tabung(0.16, 0.16, 0.03, '#b8c4c4', 0, 0, 0, 10), tabung(0.035, 0.035, 0.05, '#22333a', 0, 0.03, 0, 6)))
  const uap = Array.from({ length: 5 }, () => {
    const m = jala(new THREE.IcosahedronGeometry(0.09, 1), '#ffffff')
    m.castShadow = m.receiveShadow = false
    return m
  })
  return hidupkan(g, [gantung, tutup, ...uap], (t) => {
    gantung.rotation.set(Math.sin(t * 1.3) * 0.05, 0, Math.sin(t * 1.6) * 0.13)
    const getar = Math.max(0, Math.sin(t * 1.4)) // mendidih sebentar, lalu tenang
    tutup.position.set(0.2, 1.065 + Math.abs(Math.sin(t * 17)) * 0.035 * getar, -0.93)
    tutup.rotation.z = Math.sin(t * 17) * 0.09 * getar
    uap.forEach((m, i) => {
      const u = (t * 0.4 + i / uap.length) % 1
      m.position.set(0.2 + Math.sin(u * 5 + i * 2) * 0.05 - u * 0.12, 1.1 + u * 0.75, -0.8 + u * 0.3)
      m.scale.setScalar(Math.max(0.001, Math.sin(u * Math.PI)))
    })
  })
}

function rumah() {
  const g = grup(
    kotak(2.5, 0.12, 2.2, '#d9cdb8', 0, 0, 0),
    kotak(2, 1.5, 1.6, '#f3e3c8', 0, 0.12, -0.1),
    atapPelana(2.5, 1.15, 2.1, '#2f6f86', 0, 1.6, -0.1),
    kotak(0.3, 0.9, 0.3, '#b5533c', 0.65, 2, -0.5),
    kotak(0.48, 0.95, 0.06, '#d0573a', 0.5, 0.12, 0.72),
    kotak(0.85, 0.65, 0.05, '#ffffff', -0.4, 0.55, 0.7),
    kotak(0.73, 0.53, 0.06, kaca, -0.4, 0.61, 0.71),
    kotak(0.95, 0.12, 0.2, '#8a5a3c', -0.4, 0.42, 0.8),
    jala(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 14).rotateX(Math.PI / 2), kaca, 0, 2.05, 0.95),
  )
  for (const x of [-0.7, -0.4, -0.1]) g.add(jala(new THREE.IcosahedronGeometry(0.1, 0), '#e4483b', x, 0.6, 0.82))
  return g
}

function kotakpos() {
  const g = grup(
    tabung(0.55, 0.65, 0.12, '#d9cdb8', 0, 0, 0, 9),
    kotak(0.14, 0.85, 0.14, '#8a5a3c', 0, 0.1, 0),
    kotak(0.6, 0.38, 0.85, '#e4483b', 0, 0.92, 0),
    jala(new THREE.CylinderGeometry(0.3, 0.3, 0.85, 12, 1, false, 0, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2), '#e4483b', 0, 1.3, 0),
    kotak(0.4, 0.05, 0.03, '#22333a', 0, 1.25, 0.43),
    kotak(0.04, 0.4, 0.05, '#ffbe3d', 0.33, 1.2, 0.1),
    kotak(0.04, 0.16, 0.22, '#ffbe3d', 0.33, 1.5, 0.16),
  )
  const surat = grup(kotak(0.44, 0.3, 0.03, '#ffffff', 0, 0, 0))
  const segel = jala(new THREE.CircleGeometry(0.05, 10), '#e4483b', 0, 0.15, 0.02)
  surat.add(segel)
  surat.position.y = 2
  g.add(surat)
  g.userData.apung = surat
  return g
}

function lahan() {
  const g = grup(kotak(2.6, 0.06, 2.2, '#c79a56', 0, 0, 0))
  for (const x of [-1.2, 1.2]) for (const z of [-1, 1]) g.add(kotak(0.1, 0.4, 0.1, '#ffbe3d', x, 0, z))
  for (const z of [-1, 1]) g.add(kotak(2.4, 0.04, 0.04, '#ffffff', 0, 0.3, z))
  for (const x of [-1.2, 1.2]) g.add(kotak(0.04, 0.04, 2, '#ffffff', x, 0.3, 0))
  g.add(kotak(0.08, 0.9, 0.08, '#8a5a3c', -0.4, 0, 0.3), kotak(0.08, 0.9, 0.08, '#8a5a3c', 0.4, 0, 0.3), kotak(1.2, 0.6, 0.08, '#ffffff', 0, 0.75, 0.32))
  // tanda tambah di papan
  g.add(kotak(0.34, 0.08, 0.03, '#d0573a', 0, 1.01, 0.38), kotak(0.08, 0.34, 0.03, '#d0573a', 0, 0.88, 0.38))
  for (let i = 0; i < 3; i++) g.add(kotak(0.7, 0.12, 0.22, '#b5533c', 0.5, 0.06 + i * 0.12, -0.5))
  return g
}

function toko(warna = '#5aa8b8') {
  const g = grup(
    kotak(2.6, 0.12, 2.2, '#d9cdb8', 0, 0, 0),
    kotak(2.2, 1.6, 1.5, '#fff6e6', 0, 0.12, -0.2),
    kotak(2.4, 0.16, 1.7, warna, 0, 1.72, -0.2),
    kotak(1.5, 0.4, 0.1, warna, 0, 1.88, 0.5),
    kotak(1.2, 0.8, 0.05, kaca, -0.35, 0.4, 0.55),
    kotak(0.5, 1, 0.05, warna, 0.7, 0.12, 0.55),
  )
  for (let i = 0; i < 6; i++) {
    const kain = kotak(0.37, 0.05, 0.6, i % 2 ? '#ffffff' : warna, -0.925 + i * 0.37, 1.32, 0.8)
    kain.rotation.x = 0.35
    g.add(kain)
  }
  return g
}

// Mesin top up seukuran rumah: layar, celah kaset, tombol nominal, struk, dan rak kaset di samping.
function mesin() {
  const ungu = '#8246ee', tua = '#5a27b4', kuning = '#ffc629', layar = '#24104f', putih = '#ffffff'
  const g = grup(
    kotak(3.3, 0.14, 2.5, '#d2c1ff', 0, 0, 0),
    // badan mesin
    kotak(2, 0.2, 1.4, tua, -0.55, 0.14, -0.35),
    kotak(1.9, 2.2, 1.2, ungu, -0.55, 0.34, -0.4),
    kotak(2.05, 0.14, 1.35, tua, -0.55, 2.54, -0.4),
    // layar dengan diamond
    kotak(1.6, 0.95, 0.06, layar, -0.55, 1.45, 0.21),
    kotak(0.6, 0.1, 0.04, lampu, -0.2, 2.02, 0.24),
    kotak(0.42, 0.08, 0.04, lampu, -0.29, 1.82, 0.24),
    // meja tombol
    kotak(1.9, 0.5, 0.5, ungu, -0.55, 0.34, 0.42),
    kotak(1.9, 0.08, 0.55, tua, -0.55, 0.84, 0.44),
    // celah struk dan kertasnya
    kotak(0.62, 0.1, 0.04, layar, -0.05, 0.7, 0.67),
    // celah kaset di atap
    kotak(0.95, 0.06, 0.34, layar, -0.55, 2.68, -0.4),
    // rak kaset
    kotak(0.1, 1.75, 0.8, '#6843b8', 0.62, 0.14, -0.5),
    kotak(0.1, 1.75, 0.8, '#6843b8', 1.54, 0.14, -0.5),
    kotak(1, 0.08, 0.8, '#8d66e3', 1.08, 0.3, -0.5),
    kotak(1, 0.08, 0.8, '#8d66e3', 1.08, 1.05, -0.5),
  )
  const berlian = jala(new THREE.OctahedronGeometry(0.27, 0).scale(1, 1.15, 0.45), kaca, -0.95, 1.94, 0.44)
  const tombol = [0, 1, 2, 3, 4, 5].map((i) => kotak(0.3, 0.1, 0.16, kuning, -1.15 + (i % 3) * 0.6, 0.92, i < 3 ? 0.32 : 0.56))
  // struk memanjang dari celahnya, jadi porosnya di tepi atas kertas
  const struk = grup(kotak(0.5, 0.52, 0.03, putih, 0, -0.52, 0), ...[0, 1, 2].map((i) => kotak(0.36, 0.04, 0.02, '#9177c6', 0, -0.44 + i * 0.12, 0.02)))
  struk.position.set(-0.05, 0.74, 0.7)
  gabung(struk)
  const kaset = (warna, k = 1) => {
    const o = grup(kotak(0.5, 0.6, 0.14, warna, 0, 0, 0), kotak(0.36, 0.34, 0.03, putih, 0, 0.12, 0.08), kotak(0.3, 0.05, 0.03, layar, 0, 0.51, 0.07))
    o.scale.setScalar(k)
    return o
  }
  const warnaRak = ['#2f73d8', '#f58220', '#1f9d8f', '#e0485a']
  warnaRak.forEach((w, i) => {
    const o = kaset(w, 0.8)
    o.position.set(0.86 + (i % 2) * 0.44, i < 2 ? 1.13 : 0.38, -0.35)
    g.add(o)
  })
  // koin
  for (let i = 0; i < 3; i++) g.add(tabung(0.17, 0.17, 0.06, kuning, 1.05 + (i % 2) * 0.03, 0.14 + i * 0.07, 0.6, 12))
  const koin = jala(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 12), kuning, 1.08, 0.38, 0.6)
  g.add(tabung(0.17, 0.17, 0.06, kuning, 1.42, 0.14, 0.75, 12))
  // Kaset yang melayang di atas celahnya. dunia.js menggerakkan grup ini di sekitar y = 2.
  const besar = kaset('#ff5f8f', 1.25)
  besar.position.y = 0.85
  const apung = grup(besar)
  apung.position.set(-0.55, 2, -0.4)
  g.add(apung)
  g.userData.apung = apung
  return hidupkan(g, [berlian, ...tombol, struk, koin], (t) => {
    berlian.rotation.y = t * 1.2
    const urut = [0, 4, 2, 3, 1, 5][Math.floor(t * 1.5) % 6], tekan = Math.sin(((t * 1.5) % 1) * Math.PI)
    tombol.forEach((b, i) => { b.position.y = 0.97 - (i === urut ? tekan * 0.07 : 0) })
    // mencetak tersendat seperti printer struk, diam sebentar, lalu disobek
    const u = t % 6
    struk.scale.y = u < 3.5 ? 0.12 + (0.88 * Math.floor((u / 3.5) * 9)) / 9 : u < 5.7 ? 1 : 1 - ((u - 5.7) / 0.3) * 0.88
    const l = Math.min(1, (t % 3.2) / 0.9)
    koin.position.y = 0.38 + Math.sin(l * Math.PI) * 0.75
    koin.rotation.x = l * Math.PI * 4
  })
}

// Bioskop terbuka: layar besar di belakang, bangku penonton dan proyektor di depan.
function bioskop() {
  const ungu = '#7c3aed', tua = '#3b1f78', muda = '#d8c7ff', krem = '#fff6e6', kayu = '#8a5a3c'
  const g = grup(
    kotak(3.4, 0.14, 2.7, '#e6dcf7', 0, 0, 0),
    kotak(3.1, 0.12, 0.7, tua, 0, 0.14, -0.9),
    // bingkai dan layar bergambar fajar
    kotak(2.9, 1.9, 0.14, ungu, 0, 0.5, -1),
    kotak(2.6, 1.5, 0.04, '#ffb27a', 0, 0.75, -0.92),
    kotak(2.6, 0.55, 0.045, '#ff8f7d', 0, 0.75, -0.92),
    // garis waktu di bawah layar, dengan tanda bab
    kotak(2.6, 0.08, 0.04, tua, 0, 0.58, -0.92),
    // proyektor
    kotak(0.05, 0.5, 0.05, '#22333a', 1.2, 0.14, 0.95),
    kotak(0.34, 0.26, 0.46, '#4a3a6e', 1.2, 0.62, 0.95),
    jala(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 10).rotateX(Math.PI / 2), kaca, 1.2, 0.75, 0.67),
  )
  // punggung bukit di dalam layar
  const bukit = (titik, warna, z) => {
    const m = jala(new THREE.ShapeGeometry(new THREE.Shape(titik.map(([x, y]) => new THREE.Vector2(x, y)))), warna, 0, 0.75, z)
    m.castShadow = false
    g.add(m)
  }
  bukit([[-1.3, 0], [1.3, 0], [1.3, 0.55], [0.85, 0.75], [0.3, 0.42], [-0.35, 0.8], [-0.9, 0.5], [-1.3, 0.65]], '#8a5bc4', -0.885)
  bukit([[-1.3, 0], [1.3, 0], [1.3, 0.25], [0.7, 0.48], [0, 0.2], [-0.7, 0.45], [-1.3, 0.2]], '#4a2f8a', -0.88)
  // tiang dan untaian lampu
  for (const x of [-1.58, 1.58]) g.add(kotak(0.09, 2.6, 0.09, kayu, x, 0.14, -1))
  for (let i = 0; i <= 8; i++) {
    const u = i / 8
    g.add(jala(new THREE.IcosahedronGeometry(0.055, 0), lampu, -1.58 + u * 3.16, 2.74 - Math.sin(u * Math.PI) * 0.2, -1))
  }
  // dua baris bangku menghadap layar
  for (const [z, warna] of [[0.05, '#e4483b'], [0.75, '#ffbe3d']]) for (const x of [-1.1, -0.5, 0.1]) {
    g.add(kotak(0.46, 0.2, 0.36, warna, x, 0.14, z), kotak(0.46, 0.34, 0.1, warna, x, 0.3, z + 0.2))
  }
  // popcorn
  g.add(tabung(0.15, 0.11, 0.28, '#e4483b', 0.68, 0.14, 0.9, 8))
  for (const [x, y, z] of [[0.62, 0.45, 0.88], [0.74, 0.45, 0.92], [0.68, 0.46, 0.98]]) g.add(jala(new THREE.IcosahedronGeometry(0.075, 0), krem, x, y, z))
  const letup = [[0.68, 0.5, 0.86, 0], [0.64, 0.47, 0.94, 0.4], [0.73, 0.47, 0.88, 0.7]].map(([x, y, z, fase]) => {
    const m = jala(new THREE.IcosahedronGeometry(0.06, 0), krem, x, y, z)
    return Object.assign(m, { userData: { y, fase } })
  })
  // matahari di layar naik mengikuti garis waktu video
  const surya = jala(new THREE.CircleGeometry(0.36, 20), lampu, 0.35, 1.45, -0.893)
  surya.castShadow = false
  const garis = jala(new THREE.BoxGeometry(2.6, 0.08, 0.05).translate(1.3, 0, 0), lampu, -1.3, 0.62, -0.92)
  // gulungan film berlubang, supaya putarannya terlihat
  const rol = [0.84, 1.1].map((z) => {
    const r = grup(jala(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 14).rotateZ(Math.PI / 2), muda))
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2
      r.add(jala(new THREE.CylinderGeometry(0.038, 0.038, 0.06, 8).rotateZ(Math.PI / 2), tua, 0, Math.sin(a) * 0.085, Math.cos(a) * 0.085))
    }
    r.position.set(1.2, 1.02, z)
    return gabung(r)
  })
  // Tombol putar yang melayang. dunia.js menggerakkan grup ini di sekitar y = 2.
  const segitiga = new THREE.Shape([new THREE.Vector2(-0.13, -0.2), new THREE.Vector2(0.23, 0), new THREE.Vector2(-0.13, 0.2)])
  const apung = grup(
    jala(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 24).rotateX(Math.PI / 2), ungu, 0, 1.1, 0),
    jala(new THREE.ExtrudeGeometry(segitiga, { depth: 0.22, bevelEnabled: false }), krem, 0, 1.1, -0.11),
  )
  apung.position.set(0, 2, -1)
  g.add(apung)
  g.userData.apung = apung
  return hidupkan(g, [surya, garis, ...rol, ...letup], (t) => {
    const u = (t % 14) / 14
    garis.scale.x = Math.max(0.01, u)
    surya.position.y = 1.12 + Math.sin(u * Math.PI) * 0.72 // terbit, lalu terbenam tepat saat video berulang
    for (const r of rol) r.rotation.x = t * 1.8
    for (const m of letup) {
      const l = Math.min(1, ((t * 0.8 + m.userData.fase) % 1) / 0.6)
      m.position.y = m.userData.y + Math.sin(l * Math.PI) * 0.32
      m.rotation.set(l * 5, l * 3, 0)
    }
  })
}

// Lapangan badminton, sedikit serong supaya net dan lintasan koknya terlihat dari depan.
function lapangan() {
  const hijau = '#0b7a55', putih = '#ffffff', tua = '#0b2a21', SERONG = -0.4
  const g = grup(
    kotak(3.4, 0.12, 2.4, '#dfe8e3', 0, 0, 0),
    kotak(2.9, 0.03, 1.66, hijau, 0, 0.12, 0),
    // tiang net dan pita atasnya
    tabung(0.035, 0.035, 0.68, tua, 0, 0.12, -0.84, 6),
    tabung(0.035, 0.035, 0.68, tua, 0, 0.12, 0.84, 6),
    kotak(0.035, 0.07, 1.66, putih, 0, 0.73, 0),
  )
  // garis memanjang, garis melintang, dan garis tengah
  for (const z of [-0.74, -0.6, 0.6, 0.74]) g.add(kotak(2.68, 0.01, 0.035, putih, 0, 0.15, z))
  for (const x of [-1.32, -1.14, -0.42, 0.42, 1.14, 1.32]) g.add(kotak(0.035, 0.01, 1.5, putih, x, 0.15, 0))
  for (const x of [-0.87, 0.87]) g.add(kotak(0.9, 0.01, 0.035, putih, x, 0.15, 0))
  // anyaman net
  for (let i = 1; i < 14; i++) g.add(kotak(0.012, 0.36, 0.014, tua, 0, 0.38, -0.84 + i * 0.12))
  for (let i = 0; i < 4; i++) g.add(kotak(0.012, 0.014, 1.66, tua, 0, 0.38 + i * 0.1, 0))
  // empat lampu sorot menunduk ke tengah lapangan; nyalanya tembus ke belakang supaya terlihat dari semua sisi
  for (const x of [-1.58, 1.58]) for (const z of [-1.08, 1.08]) {
    const kepala = grup(kotak(0.42, 0.26, 0.08, tua, 0, -0.13, 0), kotak(0.16, 0.18, 0.14, lampu, -0.1, -0.09, 0), kotak(0.16, 0.18, 0.14, lampu, 0.1, -0.09, 0))
    kepala.position.set(x, 2.15, z)
    kepala.rotation.set(0.45, Math.atan2(-x, -z), 0, 'YXZ')
    g.add(tabung(0.028, 0.042, 2, tua, x, 0.12, z, 6), kepala)
  }
  // bangku pemain
  for (const x of [-0.75, 0.75]) g.add(kotak(0.7, 0.06, 0.2, '#e8502f', x, 0.28, -1.02), kotak(0.06, 0.16, 0.16, tua, x - 0.28, 0.12, -1.02), kotak(0.06, 0.16, 0.16, tua, x + 0.28, 0.12, -1.02))
  g.children.forEach((o) => { o.position.applyAxisAngle(ATAS, SERONG); o.rotation.order = 'YXZ'; o.rotation.y += SERONG })

  // Kok: gabus di depan, bulu di belakang. Arah terbangnya +x.
  const kok = gabung(grup(
    jala(new THREE.IcosahedronGeometry(0.09, 1), '#e8502f', 0.15, 0, 0),
    jala(new THREE.CylinderGeometry(0.075, 0.19, 0.28, 9).rotateZ(-Math.PI / 2), putih, -0.03, 0, 0),
  ))
  kok.rotation.order = 'YXZ'
  const raket = [-1, 1].map((sisi) => {
    const r = gabung(grup(
      tabung(0.028, 0.034, 0.34, '#1d5fb4', 0, 0, 0, 6),
      jala(new THREE.TorusGeometry(0.17, 0.024, 5, 14).rotateY(Math.PI / 2), '#1d5fb4', 0, 0.5, 0),
      jala(new THREE.CylinderGeometry(0.16, 0.16, 0.01, 14).rotateZ(Math.PI / 2), putih, 0, 0.5, 0),
    ))
    r.position.set(sisi * 1.36, 0.42, 0).applyAxisAngle(ATAS, SERONG)
    r.rotation.order = 'YXZ'
    return r
  })
  return hidupkan(g, [kok, ...raket], (t) => {
    const pukulan = t / 1.4, u = pukulan % 1, arah = Math.floor(pukulan) % 2 ? -1 : 1
    kok.position.set(arah * (u * 2 - 1) * 1.22, 0.92 + 4 * u * (1 - u) * 0.8, 0).applyAxisAngle(ATAS, SERONG)
    kok.rotation.set(0, SERONG, Math.atan2(4.2 * (1 - 2 * u), arah * 3.05))
    raket.forEach((r, i) => {
      const sisi = i ? 1 : -1
      const jarak = Math.abs(((pukulan - i + 3) % 2) - 1) // 0 tepat saat raket ini memukul
      r.rotation.set(0, SERONG, -sisi * (0.45 - 0.75 * Math.max(0, 1 - jarak / 0.22)))
    })
  })
}
// Barbershop: tiang bergaris berputar, papan nomor berganti, dan pelanggan maju satu per satu ke pintu.
function barbershop() {
  const hitam = '#1b2027', putih = '#ffffff', kuning = '#d9ee2b', merah = '#e4483b', biru = '#1d5fb4'
  const g = grup(
    kotak(3.4, 0.14, 2.7, '#dfe3e6', 0, 0, 0),
    kotak(2.7, 1.5, 1.5, '#f4f6f7', -0.2, 0.14, -0.55),
    kotak(2.9, 0.14, 1.7, hitam, -0.2, 1.64, -0.55),
    kotak(2.74, 0.18, 1.54, hitam, -0.2, 0.14, -0.55),
    // jendela, cermin di sisi kiri, dan pintu yang terbuka
    kotak(1.25, 0.8, 0.06, kaca, -0.8, 0.5, 0.21),
    kotak(1.37, 0.06, 0.12, hitam, -0.8, 0.44, 0.22),
    kotak(0.04, 0.8, 0.09, hitam, -0.8, 0.5, 0.21),
    kotak(0.06, 0.7, 0.8, kaca, -1.55, 0.55, -0.55),
    kotak(0.62, 1.12, 0.05, hitam, 0.35, 0.14, 0.21),
    kotak(0.48, 1, 0.06, lampu, 0.35, 0.16, 0.215),
    // papan nomor di atap
    kotak(1.5, 0.82, 0.16, hitam, -0.2, 1.9, -0.05),
    kotak(0.08, 0.14, 0.08, hitam, -0.7, 1.77, -0.05),
    kotak(0.08, 0.14, 0.08, hitam, 0.3, 1.77, -0.05),
    // kursi cukur di teras
    tabung(0.2, 0.24, 0.06, hitam, -1.1, 0.14, 0.85, 12),
    tabung(0.05, 0.05, 0.2, '#9aa7a5', -1.1, 0.2, 0.85),
    kotak(0.42, 0.12, 0.42, merah, -1.1, 0.38, 0.85),
    kotak(0.42, 0.44, 0.1, merah, -1.1, 0.48, 0.66),
    kotak(0.26, 0.14, 0.08, merah, -1.1, 0.94, 0.66),
    kotak(0.06, 0.06, 0.34, hitam, -1.34, 0.6, 0.84),
    kotak(0.06, 0.06, 0.34, hitam, -0.86, 0.6, 0.84),
    // dudukan dan tutup tiang bergaris
    tabung(0.15, 0.17, 0.1, hitam, 0.93, 0.6, 0.38, 12),
    tabung(0.17, 0.15, 0.1, hitam, 0.93, 1.42, 0.38, 12),
    jala(new THREE.IcosahedronGeometry(0.11, 1), lampu, 0.93, 1.58, 0.38),
    kotak(0.08, 0.08, 0.24, hitam, 0.93, 0.61, 0.26),
    kotak(0.08, 0.08, 0.24, hitam, 0.93, 1.43, 0.26),
  )
  // tenda bergaris di atas jendela dan pintu
  for (let i = 0; i < 9; i++) {
    const o = kotak(0.26, 0.05, 0.5, i % 2 ? putih : kuning, -1.24 + i * 0.26, 1.42, 0.4)
    o.rotation.x = 0.45
    g.add(o)
  }
  const layar = new THREE.MeshStandardMaterial({ color: kuning, emissive: kuning, emissiveIntensity: 0.7 })
  // angka tujuh ruas: "1" tetap, angka di kanannya berganti dari 2 sampai 5
  const ruas = (x, y, tegak) => kotak(tegak ? 0.07 : 0.24, tegak ? 0.24 : 0.07, 0.04, layar, x, y - (tegak ? 0.12 : 0.035), 0.05)
  g.add(ruas(-0.36, 2.45, true), ruas(-0.36, 2.17, true))
  const X = 0.02, angka = [ruas(X, 2.59), ruas(X + 0.14, 2.45, true), ruas(X + 0.14, 2.17, true), ruas(X, 2.03), ruas(X - 0.14, 2.17, true), ruas(X - 0.14, 2.45, true), ruas(X, 2.31)]
  const NYALA = ['1101101', '1111001', '0110011', '1011011'] // 2, 3, 4, 5

  // Garis miring: muka tabung dibagi tiga warna menurut sudut dan tingginya.
  const badan = new THREE.CylinderGeometry(0.13, 0.13, 0.74, 12, 12, true).toNonIndexed(), p = badan.attributes.position
  const warna = [putih, merah, putih, biru].map((w) => ({ w, titik: [] }))
  for (let i = 0; i < p.count; i += 6) {
    const muka = i / 6
    for (let k = i; k < i + 6; k++) warna[Math.floor(((muka % 12) + Math.floor(muka / 12)) / 3) % 4].titik.push(p.getX(k), p.getY(k), p.getZ(k))
  }
  const tiang = gabung(grup(...warna.map(({ w, titik }) => {
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(titik, 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((titik.length / 3) * 2), 2)) // gabung() butuh atribut yang sama
    geo.computeVertexNormals()
    return jala(geo, w)
  })))
  tiang.position.set(0.93, 1.06, 0.38)

  // Empat orang bergiliran: tiga tempat antre, dan satu di balik pintu.
  const TEMPAT = [[0.35, 0.9], [0.88, 1], [1.4, 0.9], [1.5, 0.1]], PINTU = [0.35, 0.3]
  const orang = [kuning, '#ff8f7d', '#4cc0d4', '#8a5bc4'].map((baju) => gabung(grup(
    tabung(0.1, 0.15, 0.36, baju, 0, 0, 0, 8),
    jala(new THREE.IcosahedronGeometry(0.12, 1), '#e8b48c', 0, 0.46, 0),
    jala(new THREE.IcosahedronGeometry(0.125, 1).scale(1, 0.7, 1), '#3a2a22', 0, 0.52, -0.025),
  )))
  return hidupkan(g, [tiang, ...angka, ...orang], (t) => {
    tiang.rotation.y = t * 1.5
    t = Math.max(0, t)
    const giliran = Math.floor(t / 4), u = Math.min(1, t % 4), maju = u * u * (3 - 2 * u)
    const nyala = NYALA[giliran % 4]
    angka.forEach((r, i) => { r.scale.z = nyala[i] === '1' ? 1 : 0.01; r.position.z = nyala[i] === '1' ? 0.05 : 0 })
    orang.forEach((o, i) => {
      const dari = (((i - giliran) % 4) + 4) % 4
      const a = TEMPAT[dari], b = dari ? TEMPAT[dari - 1] : PINTU
      o.position.set(a[0] + (b[0] - a[0]) * maju, 0.14 + Math.abs(Math.sin(u * Math.PI * 3)) * 0.07, a[1] + (b[1] - a[1]) * maju)
      // masuk pintu: mengecil; datang dari belakang: membesar
      o.scale.setScalar(dari === 0 ? Math.max(0.01, 1 - maju) : dari === 3 ? Math.max(0.01, maju) : 1)
    })
  })
}

// Toko Bug Hunt: bug keluar dari pintu, berhenti disorot senter, lalu melompat ke toples.
function tokobug() {
  const ungu = '#651cad', muda = '#a062e2', pucat = '#f0e6ff', koral = '#ff798d', tinta = '#25084a', putih = '#ffffff'
  const g = grup(
    kotak(3.4, 0.14, 2.7, pucat, 0, 0, 0),
    kotak(1.6, 1.3, 1.3, putih, -0.75, 0.14, -0.55),
    kotak(1.8, 0.16, 1.5, ungu, -0.75, 1.44, -0.55),
    kotak(1.64, 0.18, 1.34, muda, -0.75, 0.14, -0.55),
    // jendela dan pintu
    kotak(0.6, 0.55, 0.06, kaca, -1.12, 0.52, 0.1),
    kotak(0.7, 0.06, 0.12, ungu, -1.12, 0.46, 0.11),
    kotak(0.5, 0.86, 0.05, tinta, -0.4, 0.14, 0.09),
    // dasar toples
    tabung(0.66, 0.7, 0.08, ungu, 0.9, 0.14, 0.1, 20),
    // kaki senter
    tabung(0.05, 0.16, 0.2, tinta, -1.38, 0.14, 1.02),
  )
  for (let i = 0; i < 6; i++) { // tenda bergaris
    const o = kotak(0.27, 0.05, 0.45, i % 2 ? putih : koral, -1.425 + i * 0.27, 1.18, 0.28)
    o.rotation.x = 0.45
    g.add(o)
  }
  // papan nama yang miring, karena tokonya memang rusak
  const papan = grup(kotak(1.05, 0.6, 0.12, koral, 0, 0, 0), kotak(0.1, 0.24, 0.05, tinta, 0, 0.27, 0.06), kotak(0.1, 0.09, 0.05, tinta, 0, 0.11, 0.06))
  papan.position.set(-0.75, 1.66, -0.1)
  papan.rotation.z = -0.2
  g.add(papan)
  // senter rebah, menghadap titik sorot
  for (const [r1, r2, p, warna, x] of [[0.09, 0.09, 0.42, tinta, -1.4], [0.15, 0.09, 0.14, koral, -1.12], [0.13, 0.13, 0.03, lampu, -1.04]]) {
    g.add(jala(new THREE.CylinderGeometry(r1, r2, p, 12).rotateZ(-Math.PI / 2), warna, x, 0.42, 1.02))
  }

  const bening = (warna, opacity) => new THREE.MeshStandardMaterial({ color: warna, transparent: true, opacity, depthWrite: false, roughness: 0.1 })
  const toples = jala(new THREE.CylinderGeometry(0.62, 0.62, 1.4, 24, 1, true), bening('#d9c4ff', 0.35), 0.9, 0.92, 0.1)
  const cahaya = jala(new THREE.ConeGeometry(0.32, 0.9, 16, 1, true).rotateZ(Math.PI / 2), bening('#ffe27a', 0.55), -0.58, 0.38, 1.02)
  cahaya.material.emissive.set('#ffd34d')
  cahaya.material.emissiveIntensity = 0.6
  toples.castShadow = cahaya.castShadow = false
  const tutup = gabung(grup(tabung(0.68, 0.68, 0.2, ungu, 0, 0, 0, 20), tabung(0.6, 0.66, 0.06, muda, 0, 0.2, 0, 20)))

  const bug = [koral, '#35d39b', '#ffb04d', '#49b8f0', '#dc5fc3'].map((warna) => gabung(grup(
    jala(new THREE.IcosahedronGeometry(0.19, 1).scale(1, 0.8, 1.2), warna, 0, 0.19, 0),
    ...[-0.13, 0, 0.13].map((z) => kotak(0.56, 0.035, 0.04, tinta, 0, 0.1, z)),
    ...[-0.085, 0.085].flatMap((x) => [
      jala(new THREE.IcosahedronGeometry(0.08, 1), putih, x, 0.29, 0.15),
      jala(new THREE.IcosahedronGeometry(0.04, 1), tinta, x, 0.3, 0.215),
    ]),
  )))
  const PINTU = [-0.4, 0.2], SOROT = [-0.3, 1.02], halus = (u) => u * u * (3 - 2 * u), jepit = (u) => Math.min(1, Math.max(0, u))
  return hidupkan(g, [toples, cahaya, tutup, ...bug], (t) => {
    t = Math.max(0, t)
    const giliran = Math.floor(t / 5), u = (t % 5) / 5
    const lompat = jepit((u - 0.7) / 0.25)
    cahaya.scale.setScalar(Math.max(0.01, jepit((u - 0.35) / 0.06) * jepit((0.74 - u) / 0.04)))
    const buka = Math.sin(lompat * Math.PI)
    tutup.position.set(0.9 + buka * 0.3, 1.62 + buka * 0.65, 0.1)
    tutup.rotation.z = -buka * 0.5
    bug.forEach((b, i) => {
      const lama = (((giliran - i) % 5) + 5) % 5 // 0: keluar toko, 1 sampai 3: di toples, 4: hilang, menunggu giliran
      const a = t * 0.5 + i * 1.257
      // yang baru masuk ada di atas, lalu turun pelan-pelan supaya tidak bertumpuk
      const dalam = [0.9 + Math.sin(a) * 0.32, lama ? 1.21 - (lama + u) * 0.27 : 0.94, 0.1 + Math.cos(a) * 0.32]
      if (lama) {
        b.position.set(...dalam)
        b.rotation.set(0, a + Math.PI / 2, 0)
        b.scale.setScalar(lama < 4 ? 0.8 : Math.max(0.01, 0.8 - u * 5))
        return
      }
      const jalan = halus(jepit(u / 0.4)), l = halus(lompat), kaget = u > 0.4 && !lompat ? Math.abs(Math.sin(t * 9)) * 0.06 : 0
      const x = PINTU[0] + (SOROT[0] - PINTU[0]) * jalan, z = PINTU[1] + (SOROT[1] - PINTU[1]) * jalan
      b.position.set(x + (dalam[0] - x) * l, 0.14 + kaget + (dalam[1] - 0.14) * l + Math.sin(lompat * Math.PI) * 1.75, z + (dalam[2] - z) * l)
      b.rotation.set(0, u < 0.4 ? Math.sin(t * 14) * 0.12 : (a + Math.PI / 2) * l, 0)
      b.scale.setScalar(Math.max(0.01, jepit(u * 8) - 0.2 * l))
    })
  })
}

// Toko Flash Crowd: antrean berkelok maju ke loket, kardus keluar dari gudang, lalu pembeli pulang membawa belanjaan.
function tokoramai() {
  const biru = '#4a9dff', kuning = '#ffb703', merah = '#d31f26', tinta = '#0b2340', krem = '#fff4dc', putih = '#ffffff'
  const g = grup(
    kotak(3.4, 0.14, 2.7, '#bcc6d2', 0, 0, 0),
    // loket: tiga dinding, meja, dan papan nama
    kotak(1.5, 1.2, 0.1, krem, -0.75, 0.14, -0.95),
    kotak(0.1, 1.2, 1, krem, -1.45, 0.14, -0.5),
    kotak(0.1, 1.2, 1, krem, -0.05, 0.14, -0.5),
    kotak(1.3, 0.4, 0.22, biru, -0.75, 0.14, -0.05),
    kotak(1.4, 0.05, 0.3, tinta, -0.75, 0.54, -0.05),
    kotak(1.66, 0.14, 1.2, tinta, -0.75, 1.34, -0.5),
    kotak(1, 0.09, 0.05, lampu, -0.75, 1.24, -0.3),
    // gudang database dengan rak, pintu, dan cerobong
    kotak(1.4, 1.5, 1.5, kuning, 0.88, 0.14, -0.5),
    atapPelana(1.64, 0.5, 1.66, tinta, 0.88, 1.64, -0.5),
    kotak(0.2, 0.62, 0.2, '#51606e', 1.25, 1.7, -0.85),
    kotak(0.5, 0.5, 0.04, tinta, 0.88, 0.14, 0.26),
  )
  for (let i = 0; i < 6; i++) { // tenda bergaris
    const o = kotak(0.27, 0.05, 0.42, i % 2 ? putih : merah, -1.425 + i * 0.27, 1.2, 0.22)
    o.rotation.x = 0.45
    g.add(o)
  }
  for (let i = 0; i < 6; i++) g.add(kotak(0.3, 0.24, 0.05, i % 4 ? kaca : merah, 0.48 + (i % 3) * 0.4, i < 3 ? 1.22 : 0.86, 0.255))

  const petir = new THREE.Shape([[0.08, 0.36], [-0.2, -0.06], [-0.03, -0.06], [-0.1, -0.36], [0.2, 0.08], [0.03, 0.08]].map(([x, y]) => new THREE.Vector2(x, y)))
  const papan = gabung(grup(
    kotak(0.8, 0.9, 0.1, merah, 0, -0.45, 0),
    jala(new THREE.ExtrudeGeometry(petir, { depth: 0.05, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#ffd84a', emissive: '#ffd84a', emissiveIntensity: 0.6 }), 0, 0, 0.05),
  ))

  // Jalur berkelok: datang, mengantre, sampai di loket (titik ke-6), lalu pulang ke kanan.
  const JALUR = [[0.1, 1.12], [-0.42, 1.12], [-0.88, 1.12], [-1.36, 1.08], [-1.4, 0.68], [-1.06, 0.45], [-0.62, 0.42], [0.35, 0.66], [1.5, 0.72]]
  const LOKET = 6, RUAS = JALUR.length - 1, halus = (u) => u * u * (3 - 2 * u), jepit = (u) => Math.min(1, Math.max(0, u))
  const orang = [kuning, '#ff8f7d', putih, '#8a5bc4', '#35b88a', merah, '#2f6fd0', '#ff9f5a'].map((baju, i) => gabung(grup(
    tabung(0.09, 0.14, 0.34, baju, 0, 0, 0, 8),
    jala(new THREE.IcosahedronGeometry(0.115, 1), i % 3 ? '#e8b48c' : '#a86f4b', 0, 0.43, 0),
    jala(new THREE.IcosahedronGeometry(0.12, 1).scale(1, 0.7, 1), i % 4 === 2 ? merah : '#2e211b', 0, 0.49, -0.025),
  )))
  const tas = [0, 1].map(() => gabung(grup(kotak(0.15, 0.17, 0.09, '#0c7a55', 0, 0, 0), kotak(0.08, 0.05, 0.02, tinta, 0, 0.17, 0))))
  const kardus = gabung(grup(kotak(0.22, 0.18, 0.2, '#b9742f', 0, 0, 0), kotak(0.05, 0.185, 0.205, '#e8c38a', 0, 0, 0)))
  const asap = [0, 1, 2].map(() => jala(new THREE.IcosahedronGeometry(0.15, 1), putih))

  return hidupkan(g, [papan, kardus, ...tas, ...orang, ...asap], (t) => {
    t = Math.max(0, t)
    const giliran = Math.floor(t / 2.2), u = (t % 2.2) / 2.2, maju = halus(jepit(u / 0.65))
    papan.position.set(-0.75, 1.98 + Math.sin(t * 2) * 0.03, -0.35)
    papan.rotation.y = Math.sin(t * 1.3) * 0.22
    orang.forEach((o, i) => {
      const ruas = (giliran + i) % RUAS, a = JALUR[ruas], b = JALUR[ruas + 1]
      const x = a[0] + (b[0] - a[0]) * maju, z = a[1] + (b[1] - a[1]) * maju, y = 0.14 + Math.abs(Math.sin(maju * Math.PI * 3)) * 0.06
      const besar = Math.max(0.01, ruas === 0 ? jepit(maju * 3) : ruas === RUAS - 1 ? jepit((1 - maju) * 4) : 1)
      o.position.set(x, y, z)
      o.scale.setScalar(besar)
      const bawa = tas[ruas - LOKET] // setelah loket, tiap orang membawa belanjaan
      if (!bawa) return
      bawa.position.set(x + 0.17, y + 0.06, z + 0.06)
      bawa.scale.setScalar(besar)
    })
    // kardus meluncur dari pintu gudang ke meja loket, siap untuk pembeli berikutnya
    const kirim = halus(jepit((u - 0.45) / 0.45))
    kardus.position.set(0.88 - 1.3 * kirim, 0.14 + 0.45 * kirim + Math.sin(kirim * Math.PI) * 0.35, 0.34 - 0.36 * kirim)
    kardus.scale.setScalar(Math.max(0.01, u < 0.45 ? jepit(1 - u * 8) : jepit((u - 0.45) * 12)))
    if (u < 0.45) kardus.position.set(-0.42, 0.59, -0.02) // yang tadi diambil pembeli di loket
    asap.forEach((o, i) => {
      const naik = (t * 0.35 + i / 3) % 1
      o.position.set(1.25 + naik * 0.25, 2.35 + naik * 0.8, -0.85)
      o.scale.setScalar(Math.max(0.01, Math.sin(naik * Math.PI)))
    })
  })
}

// Klinik Query Clinic: tabung database masuk ke meja periksa, difoto, diberi kapsul, lalu difoto lagi sampai kotaknya padam.
function klinik() {
  const gelap = '#2b2522', dinding = '#fffaf0', film = '#0f1c1e', logam = '#c9c4c0', biru = '#3f78b5'
  const menyala = (warna, kuat) => new THREE.MeshStandardMaterial({ color: warna, emissive: warna, emissiveIntensity: kuat })
  const terang = menyala('#dff3f8', 0.45), kotakNyala = menyala('#ffffff', 0.9), hijau = menyala('#35c98f', 0.45), KOLOM = 9, BARIS = 5, SEL = 0.17
  const letak = (k, b) => [(k - (KOLOM - 1) / 2) * SEL - 0.25, 1.02 + b * SEL]
  const g = grup(
    kotak(3.4, 0.14, 2.7, '#dfe9ea', 0, 0, 0),
    kotak(3.1, 2.05, 0.12, dinding, 0, 0.14, -1.1),
    kotak(0.12, 1.5, 1.1, dinding, -1.5, 0.14, -0.55),
    kotak(3.3, 0.14, 0.5, gelap, 0, 2.19, -0.98),
    // kotak lampu dengan satu film yang dijepit
    kotak(2.1, 1.3, 0.08, gelap, -0.25, 0.76, -1.02),
    kotak(1.94, 1.14, 0.04, terang, -0.25, 0.84, -0.97),
    kotak(1.7, 0.98, 0.03, film, -0.25, 0.9, -0.94),
    kotak(0.1, 0.16, 0.05, logam, -0.75, 1.82, -0.92),
    kotak(0.1, 0.16, 0.05, logam, 0.25, 1.82, -0.92),
    // pintu, meja periksa, dan rel alat rontgen
    kotak(0.5, 1.1, 0.04, kaca, 1.18, 0.14, -1.03),
    kotak(1.9, 0.12, 0.72, '#f7fbfc', 0, 0.62, 0.4),
    kotak(1.5, 0.48, 0.4, biru, 0, 0.14, 0.4),
    kotak(0.3, 0.06, 0.6, '#ffffff', -0.72, 0.74, 0.4),
    kotak(2.2, 0.06, 0.08, logam, 0, 0.5, 0.82),
  )
  for (let k = 0; k < KOLOM; k++) for (let b = 0; b < BARIS; b++) g.add(kotak(0.13, 0.13, 0.02, '#2c4144', ...letak(k, b), -0.92))
  for (const [k, b] of [[1, 3], [4, 1], [7, 2]]) g.add(kotak(0.13, 0.13, 0.03, kotakNyala, ...letak(k, b), -0.915)) // yang tetap dibaca setelah sembuh
  const kolom = Array.from({ length: KOLOM }, (_, k) =>
    gabung(grup(...Array.from({ length: BARIS }, (_, b) => kotak(0.13, 0.13, 0.03, kotakNyala, ...letak(k, b), -0.91)))))

  const papan = gabung(grup(kotak(0.24, 0.72, 0.14, hijau, 0, -0.36, 0), kotak(0.72, 0.24, 0.14, hijau, 0, -0.12, 0)))
  const pasien = gabung(grup(
    ...[0, 1, 2].flatMap((i) => [tabung(0.27, 0.27, 0.17, '#e8edf2', 0, i * 0.21, 0, 14), tabung(0.24, 0.24, 0.05, biru, 0, i * 0.21 + 0.165, 0, 14)]),
    kotak(0.05, 0.07, 0.03, gelap, -0.09, 0.27, 0.26), kotak(0.05, 0.07, 0.03, gelap, 0.09, 0.27, 0.26),
    kotak(0.24, 0.07, 0.03, '#f0b48c', 0.1, 0.49, 0.245),
  ))
  const alat = gabung(grup(
    kotak(0.1, 1.35, 0.1, logam, 0, 0, 0.42), kotak(0.1, 0.1, 0.5, logam, 0, 1.3, 0.2),
    kotak(0.34, 0.2, 0.34, gelap, 0, 1.16, 0), kotak(0.2, 0.04, 0.2, terang, 0, 1.12, 0),
  ))
  const kapsul = gabung(grup(tabung(0.09, 0.09, 0.14, '#e2422e', 0, 0, 0, 10), tabung(0.09, 0.09, 0.14, '#fff4dc', 0, 0.14, 0, 10)))
  const ngengat = gabung(grup(kotak(0.03, 0.03, 0.12, gelap, 0, 0, 0), kotak(0.12, 0.015, 0.1, '#9a7350', -0.07, 0.02, 0), kotak(0.12, 0.015, 0.1, '#9a7350', 0.07, 0.02, 0)))

  const PUTARAN = 11, jepit = (u) => Math.min(1, Math.max(0, u)), halus = (u) => u * u * (3 - 2 * u)
  return hidupkan(g, [papan, pasien, alat, kapsul, ngengat, ...kolom], (t) => {
    t = Math.max(0, t)
    const u = t % PUTARAN, bagian = (awal, lama) => halus(jepit((u - awal) / lama))
    const foto1 = bagian(1.6, 1.6), foto2 = bagian(5.6, 1.6), pulang = bagian(9, 1.3)
    papan.position.set(1.18, 2.85, -0.98)
    papan.rotation.y = Math.sin(t * 1.2) * 0.35
    // sehat: melompat senang, lalu pulang ke kiri
    const lompat = u > 7.3 && u < 9 ? Math.abs(Math.sin((u - 7.3) * 5.5)) * 0.25 : 0
    pasien.position.set(1.35 * (1 - bagian(0, 1.3)) - 1.3 * pulang, 0.74 + lompat, 0.4)
    pasien.rotation.z = u > 1.3 && u < 5 ? Math.sin(t * 9) * 0.05 : 0 // menggigil selama sakit
    pasien.scale.setScalar(Math.max(0.01, Math.min(jepit(u / 0.4), 1 - pulang)))
    alat.position.set(-0.95 + 1.9 * (foto1 - foto2), 0.52, 0.42)
    kapsul.position.set(0, 2.1 - 0.72 * bagian(4, 0.9), 0.4)
    kapsul.rotation.z = 0.5 + t * 2
    kapsul.scale.setScalar(Math.max(0.01, Math.min(jepit((u - 3.7) * 4), jepit((5.1 - u) * 5))))
    // foto pertama menyalakan semua kolom, foto kedua memadamkannya dari arah sebaliknya
    kolom.forEach((o, k) => o.scale.set(1, 1, foto1 * KOLOM > k + 0.5 && (1 - foto2) * KOLOM > k + 0.5 ? 1 : 0.01))
    kolom.forEach((o) => { o.position.z = o.scale.z === 1 ? 0 : -1.05 }) // yang padam bersembunyi di dalam dinding
    ngengat.position.set(-0.25 + Math.sin(t * 0.9) * 1.1, 1.75 + Math.sin(t * 2.3) * 0.35, -0.55 + Math.cos(t * 1.3) * 0.22)
    ngengat.rotation.set(0.5, t * 0.9, Math.sin(t * 14) * 0.5)
  })
}

const ATAS = new THREE.Vector3(0, 1, 0)

// Menyatukan semua jala yang bahannya sama, agar kartu grafis menggambar jauh lebih sedikit objek.
// Anak di `kecuali` tetap terpisah karena bergerak sendiri.
export function gabung(g, kecuali = []) {
  for (const o of kecuali) o.removeFromParent()
  g.updateMatrixWorld(true)
  const balik = g.matrixWorld.clone().invert()
  const kelompok = new Map()
  g.traverse((o) => {
    if (!o.isMesh) return
    const kunci = `${o.material.uuid}${o.castShadow}`
    if (!kelompok.has(kunci)) kelompok.set(kunci, { bahan: o.material, bayang: o.castShadow, geo: [] })
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    kelompok.get(kunci).geo.push(geo.applyMatrix4(balik.clone().multiply(o.matrixWorld)))
  })
  g.clear()
  for (const { bahan, bayang, geo } of kelompok.values()) {
    const m = jala(mergeGeometries(geo), bahan)
    m.castShadow = bayang
    g.add(m)
  }
  if (kecuali.length) g.add(...kecuali)
  return g
}

// ---- Versi HP ----
// Lambert jauh lebih murah dihitung daripada Standard, dan nyaris sama untuk permukaan yang tidak mengilap.
const versiRingan = new Map()
export function bahanRingan(b) {
  if (!b.isMeshStandardMaterial) return b
  if (!versiRingan.has(b)) {
    const { color, emissive, emissiveIntensity, map, vertexColors, transparent, opacity, side, depthWrite, flatShading } = b
    versiRingan.set(b, new THREE.MeshLambertMaterial({ color, emissive, emissiveIntensity, map, vertexColors, transparent, opacity, side, depthWrite, flatShading }))
  }
  return versiRingan.get(b)
}
const berwarna = new Map([THREE.FrontSide, THREE.DoubleSide].map((side) => [side, new THREE.MeshLambertMaterial({ vertexColors: true, side })]))
const polos = (b) => b.isMeshStandardMaterial && !b.map && !b.vertexColors && !b.transparent && !b.emissive.getHex()

// Seperti gabung, tetapi warna ditanam ke titik-titik bentuknya, jadi semua warna polos cukup satu kali digambar.
export function satukan(g, kecuali = []) {
  for (const o of kecuali) o.removeFromParent()
  g.updateMatrixWorld(true)
  const balik = g.matrixWorld.clone().invert()
  const kelompok = new Map()
  g.traverse((o) => {
    if (!o.isMesh) return
    const b = o.material
    const bahan = polos(b) ? berwarna.get(b.side) : bahanRingan(b)
    const kunci = `${bahan.uuid}${o.castShadow}`
    if (!kelompok.has(kunci)) kelompok.set(kunci, { bahan, bayang: o.castShadow, terima: o.receiveShadow, geo: [] })
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    if (polos(b)) {
      if (b.flatShading) geo.computeVertexNormals()
      geo.deleteAttribute('uv')
      const n = geo.attributes.position.count, rgb = b.color.toArray()
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => rgb[i % 3]), 3))
    }
    if (o !== g) geo.applyMatrix4(balik.clone().multiply(o.matrixWorld))
    kelompok.get(kunci).geo.push(geo)
  })
  const jadi = [...kelompok.values()].map(({ bahan, bayang, terima, geo }) => {
    const m = jala(geo.length > 1 ? mergeGeometries(geo) : geo[0], bahan)
    m.castShadow = bayang
    m.receiveShadow = terima
    return m
  })
  g.clear()
  if (g.isMesh) { // potongan bergerak yang berupa satu jala: isinya diganti di tempat
    const [pertama, ...sisa] = jadi
    g.geometry = pertama.geometry
    g.material = pertama.material
    if (sisa.length) g.add(...sisa)
  } else g.add(...jadi)
  if (kecuali.length) g.add(...kecuali)
  return g
}

export const pembuat = { vila, dapur, rumah, kotakpos, lahan, toko, mesin, bioskop, lapangan, barbershop, tokobug, tokoramai, klinik }

// Jarak tepi pulau dari pusat pada sudut tertentu (radian).
const JARI = 16.4
export const tepi = (a) => JARI + 0.5 * Math.sin(3 * a + 1) + 0.35 * Math.sin(5 * a)
export const letak = (derajat, r) => {
  const a = THREE.MathUtils.degToRad(derajat)
  return new THREE.Vector3(Math.sin(a) * r, 0, Math.cos(a) * r)
}

function lapisan(profil, warna, kasar) {
  const geo = new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 48)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i)
    const a = Math.atan2(x, z)
    const g = kasar * (Math.sin(a * 9 + y * 3) + Math.sin(a * 14 - y * 5)) * 0.5
    const k = (tepi(a) / JARI) * (1 + g)
    p.setXYZ(i, x * k, y + g * 1.5, z * k)
  }
  geo.computeVertexNormals()
  return jala(geo, warna)
}

export function pulau() {
  const g = grup(
    lapisan([[16.15, -0.8], [16.4, -0.45], [16.3, -0.08], [16.1, 0], [0, 0]], '#7dbb5e', 0),
    lapisan([[0, -12], [1.4, -10.5], [4.1, -8.1], [8, -5.7], [11.9, -3.2], [15.1, -1.4], [15.8, -0.5]], '#8a6650', 0.09),
  )
  const datar = (geo, warna, y) => {
    const m = jala(geo.rotateX(-Math.PI / 2), warna, 0, y, 0)
    m.castShadow = false
    return m
  }
  g.add(datar(new THREE.RingGeometry(8.2, 9.5, 84), '#e6d2a6', 0.025))
  // bukit sawah berundak di tengah
  const undak = [[6.9, '#8fc65f'], [5.6, '#a8cf5c'], [4.3, '#8fc65f'], [3, '#6fae5a']]
  undak.forEach(([jari, hijau], i) => {
    const y = i * 0.32
    g.add(tabung(jari, jari + 0.12, 0.32, '#a57c52', 0, y, 0, 18))
    g.add(tabung(jari - 0.08, jari - 0.08, 0.05, i === 1 ? air : hijau, 0, y + 0.31, 0, 18))
    const n = Math.round(jari * 9)
    if (i < 3) for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2
      g.add(jala(new THREE.ConeGeometry(0.07, 0.24, 4), k % 3 ? '#5c9e46' : '#d9c24f', Math.sin(a) * (jari - 0.5), y + 0.46, Math.cos(a) * (jari - 0.5)))
    }
  })
  // pohon kamboja besar di puncak bukit
  const besar = grup(tabung(0.22, 0.4, 1.5, '#8d6a50', 0, 0, 0, 7))
  for (const [x, y, z, r] of [[0, 2.5, 0, 1.05], [0.9, 2.05, 0.3, 0.75], [-0.85, 2.1, 0.35, 0.8], [0.1, 2.05, -0.9, 0.75], [0.1, 3.2, 0.1, 0.65]]) {
    besar.add(jala(new THREE.IcosahedronGeometry(r, 1), '#4f9650', x, y, z))
  }
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, t = 1.75 + (i % 9) * 0.2, r = 1.55 - Math.abs(t - 2.3) * 0.65
    besar.add(jala(new THREE.IcosahedronGeometry(0.11, 0), i % 3 ? '#fff6e6' : '#ff9d8a', Math.sin(a) * r, t, Math.cos(a) * r))
  }
  besar.userData.id = 'pohon'
  besar.position.y = 1.28
  besar.scale.setScalar(1.35)
  g.add(besar)
  gabung(besar)
  return gabung(g, [besar])
}

// Kolam dengan air terjun yang jatuh dari tepi pulau.
export function airTerjun(derajat) {
  const g = new THREE.Group()
  const a = THREE.MathUtils.degToRad(derajat)
  const r = tepi(a)
  const kolam = jala(new THREE.CircleGeometry(1.7, 16).rotateX(-Math.PI / 2), air, 0, 0.04, r - 3)
  const pinggir = jala(new THREE.CircleGeometry(1.95, 16).rotateX(-Math.PI / 2), '#e6d2a6', 0, 0.02, r - 3)
  const aliran = jala(new THREE.PlaneGeometry(1.2, 1.9).rotateX(-Math.PI / 2), air, 0, 0.035, r - 0.8)
  const k = document.createElement('canvas')
  k.width = 64; k.height = 128
  const c = k.getContext('2d')
  c.fillStyle = '#6fd0e0'; c.fillRect(0, 0, 64, 128)
  c.fillStyle = '#e8fbff'
  for (let i = 0; i < 16; i++) c.fillRect((i * 23) % 62, (i * 37) % 100, 3, 28)
  const tekstur = new THREE.CanvasTexture(k)
  tekstur.wrapS = tekstur.wrapT = THREE.RepeatWrapping
  tekstur.colorSpace = THREE.SRGBColorSpace
  const jatuh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 9, 1, 10),
    new THREE.MeshStandardMaterial({ map: tekstur, transparent: true, vertexColors: true, side: THREE.DoubleSide, roughness: 0.4 }),
  )
  const p = jatuh.geometry.attributes.position
  const pudar = new Float32Array(p.count * 4).fill(1)
  for (let i = 0; i < p.count; i++) {
    const turun = (4.5 - p.getY(i)) / 9
    p.setZ(i, Math.sqrt(turun) * 0.9)
    pudar[i * 4 + 3] = 0.92 * (1 - turun ** 2) // memudar menjadi kabut di bawah
  }
  jatuh.geometry.setAttribute('color', new THREE.BufferAttribute(pudar, 4))
  jatuh.geometry.computeVertexNormals()
  jatuh.position.set(0, -4.46, r + 0.12)
  g.add(pinggir, kolam, aliran, jatuh)
  for (const [x, z, s] of [[-1.75, r - 3.5, 0.34], [1.8, r - 2.8, 0.42], [-0.9, r - 0.8, 0.3], [0.9, r - 0.9, 0.36], [-1.4, r - 1.8, 0.24]]) {
    g.add(jala(new THREE.IcosahedronGeometry(s, 0), '#9aa7a5', x, 0.08, z))
  }
  g.rotation.y = a
  g.userData.tekstur = tekstur
  return g
}

// ---- Isi langit ----
const tanpaBayang = (g) => { g.traverse((o) => { o.castShadow = o.receiveShadow = false }); return g }

export function balon(warna1, warna2) {
  const g = new THREE.Group()
  const n = 10
  for (let i = 0; i < n; i++) {
    g.add(jala(new THREE.SphereGeometry(1, 1, 9, (i / n) * Math.PI * 2, (Math.PI * 2) / n, 0, 2.35).scale(1, 1.08, 1), i % 2 ? warna1 : warna2, 0, 0, 0))
  }
  g.add(tabung(0.72, 0.3, 0.55, warna1, 0, -1.3, 0, 10))
  g.add(jala(new THREE.ConeGeometry(0.1, 0.24, 6), lampu, 0, -1.42, 0))
  g.add(kotak(0.42, 0.32, 0.42, '#9a6a42', 0, -2.05, 0), kotak(0.48, 0.06, 0.48, '#6f4a2e', 0, -1.75, 0))
  for (const x of [-0.19, 0.19]) for (const z of [-0.19, 0.19]) g.add(kotak(0.02, 0.5, 0.02, '#6f4a2e', x, -1.75, z))
  return gabung(tanpaBayang(g))
}

function gapura() {
  const g = new THREE.Group()
  for (const s of [-1, 1]) {
    for (const [w, h, y] of [[0.5, 0.45, 0], [0.4, 0.4, 0.45], [0.28, 0.35, 0.85], [0.15, 0.3, 1.2]]) {
      g.add(kotak(w, h, 0.4 - y * 0.12, y ? '#c9764f' : '#a9a39a', s * (0.22 + w / 2), y, 0))
    }
  }
  return g
}

export function pulauKecil(jenis) {
  const g = grup(
    tabung(1.6, 1.5, 0.3, '#7dbb5e', 0, -0.3, 0, 11),
    jala(new THREE.ConeGeometry(1.45, 2.1, 9).rotateX(Math.PI), '#8a6650', 0, -1.33, 0),
  )
  const taruh = (o, x, z) => { o.position.set(x, 0, z); g.add(o) }
  if (jenis === 'gapura') {
    taruh(gapura(), 0, 0)
    taruh(pohon(0.8), -1.05, -0.4)
    taruh(pohon(0.6, '#649f45'), 1.1, -0.3)
  } else if (jenis === 'palem') {
    taruh(palem(1), -0.4, 0.1)
    taruh(palem(0.7), 0.6, -0.4)
    g.add(kotak(0.7, 0.35, 0.5, '#fff6e6', 0.5, 0, 0.6), atapPelana(0.9, 0.4, 0.7, '#d0573a', 0.5, 0.35, 0.6))
  } else {
    taruh(pohon(1.2), 0, 0)
    taruh(pohon(0.8, '#649f45'), 0.8, 0.4)
    taruh(pohon(0.7), -0.8, 0.3)
  }
  return gabung(tanpaBayang(g))
}

export function burung() {
  const g = grup(jala(new THREE.ConeGeometry(0.07, 0.42, 5).rotateX(Math.PI / 2), '#ffffff', 0, 0, 0))
  g.userData.sayap = [-1, 1].map((s) => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.12, 0, 0, -0.1, s * 0.6, 0, -0.12], 3))
    geo.computeVertexNormals()
    const m = new THREE.Mesh(geo, bahanSayap)
    g.add(m)
    return m
  })
  return tanpaBayang(g)
}
// Untuk HP: satu kawanan menjadi satu jala. Ujung sayap digerakkan dengan memindahkan titiknya.
export function kawananRingan(burungnya) {
  const posisi = [], warna = [], sayap = []
  const badan = new THREE.ConeGeometry(0.07, 0.42, 5).rotateX(Math.PI / 2).toNonIndexed().attributes.position
  burungnya.forEach(({ x, y, z }, i) => {
    for (let k = 0; k < badan.count; k++) posisi.push(badan.getX(k) + x, badan.getY(k) + y, badan.getZ(k) + z)
    for (const s of [-1, 1]) {
      posisi.push(x, y, z + 0.12, x, y, z - 0.1)
      sayap.push({ titik: posisi.length / 3, x, y, s, fase: i * 0.7 })
      posisi.push(x + s * 0.6, y, z - 0.12)
    }
  })
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posisi, 3))
  geo.computeVertexNormals()
  geo.setAttribute('color', new THREE.Float32BufferAttribute(posisi.map(() => 1), 3))
  const m = new THREE.Mesh(geo, berwarna.get(THREE.DoubleSide))
  m.userData.kepak = (waktu) => {
    const p = geo.attributes.position
    for (const { titik, x, y, s, fase } of sayap) {
      const sudut = Math.sin(waktu * 7 + fase) * 0.55
      p.setXY(titik, x + s * 0.6 * Math.cos(sudut), y + 0.6 * Math.sin(sudut))
    }
    p.needsUpdate = true
  }
  return m
}
const bahanSayap = new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide })

// Layang-layang dengan ekor pita. Titik ekor digerakkan di dunia.js.
export function layangan(warna1, warna2) {
  const bidang = (titik, warna) => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(titik.flat(), 3))
    geo.computeVertexNormals()
    return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: warna, side: THREE.DoubleSide }))
  }
  const A = [0, 0.9, 0], B = [0.7, 0.2, -0.12], C = [0, -0.9, 0], D = [-0.7, 0.2, -0.12], O = [0, 0.2, 0.08]
  const g = grup(bidang([A, O, B], warna1), bidang([B, O, C], warna2), bidang([C, O, D], warna1), bidang([D, O, A], warna2))
  const ekor = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 3.2, 1, 16).translate(0, -2.5, 0), new THREE.MeshStandardMaterial({ color: warna2, side: THREE.DoubleSide }))
  ekor.frustumCulled = false
  g.add(ekor)
  g.userData.ekor = ekor
  return g
}
