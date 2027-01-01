import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { pembuat, pulau, airTerjun, pohon, palem, tiangLampu, mobil, awan, balon, pulauKecil, burung, layangan, letak, jala, gabung, satukan, bahanRingan, kawananRingan, kaca, lampu } from './bangunan.js'
import { AIR_TERJUN, PETAK, LEBAR, selisih } from './tata-letak.js'

const JARAK_BANGUNAN = 12.5
const JARI_JALAN = 8.85
const rad = THREE.MathUtils.degToRad
const halus = (t) => t * t * (3 - 2 * t)

// Lingkaran yang memudar ke tepi, dipakai untuk pendar lampu dan bercak bayangan.
function gradasi() {
  const k = Object.assign(document.createElement('canvas'), { width: 64, height: 64 })
  const c = k.getContext('2d')
  const w = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  w.addColorStop(0, '#fff')
  w.addColorStop(0.5, '#ffffff70')
  w.addColorStop(1, '#fff0')
  c.fillStyle = w
  c.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(k)
}

function buatPendar(titik) {
  const bahan = new THREE.MeshBasicMaterial({ map: gradasi(), color: '#ffa640', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), bahan, titik.length)
  titik.forEach((p, i) => m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, 0.16, p.z)))
  m.frustumCulled = false
  return m
}

export function buatDunia({ kanvas, wadahLabel, tempat, geserPandang, pilih, gerak }) {
  const penggambar = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true })
  penggambar.setPixelRatio(Math.min(devicePixelRatio, 2))
  penggambar.shadowMap.enabled = true
  // Di HP dan tablet, potongan yang warnanya polos disatukan (satukan), bayangan digambar sekali saja dan lampu malam berupa pendar di tanah.
  // PointLight dihitung untuk setiap titik di layar walau kekuatannya nol, jadi terlalu berat untuk HP.
  const ringan = matchMedia('(pointer: coarse)').matches
  if (ringan) Object.assign(penggambar.shadowMap, { autoUpdate: false, needsUpdate: true })
  const adegan = new THREE.Scene()
  const kamera = new THREE.PerspectiveCamera(35, 1, 0.5, 300)

  // Cahaya
  const langit = new THREE.HemisphereLight('#e6f6ff', '#9aa86a', 1.5)
  const matahari = new THREE.DirectionalLight('#fff0d2', 2.8)
  matahari.position.set(13, 23, 13)
  matahari.castShadow = true
  matahari.shadow.mapSize.setScalar(innerWidth <= 760 ? 1024 : 2048)
  Object.assign(matahari.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 64 })
  matahari.shadow.normalBias = 0.04
  adegan.add(langit, matahari)

  // Pulau dan isinya
  const ringkas = ringan ? satukan : (g) => g
  const daratan = pulau()
  adegan.add(daratan)
  const pohonBesar = daratan.children.find((o) => o.userData.id === 'pohon')
  ringkas(daratan, [ringkas(pohonBesar)])
  const terjun = ringkas(airTerjun(AIR_TERJUN))
  adegan.add(terjun)

  const lampuMalam = []
  const titikPendar = new Map()
  const bangunan = new Map()
  const sasaran = [pohonBesar]
  const jalanJalan = new THREE.Group()
  for (const t of tempat) {
    const g = pembuat[t.bangunan](t.warna)
    const bergerak = [g.userData.apung, ...(g.userData.bagian ?? [])].filter(Boolean)
    gabung(g, bergerak)
    ringkas(g, bergerak.map((o) => ringkas(o)))
    g.userData.gerak?.(5) // pose diam untuk pengunjung yang mengurangi gerakan
    g.position.copy(letak(t.sudut, JARAK_BANGUNAN))
    const hadap = t.hadap ?? t.sudut
    g.rotation.y = rad(hadap)
    g.userData.id = t.id
    bangunan.set(t.id, g)
    sasaran.push(g)
    const jalan = jala(new THREE.PlaneGeometry(0.8, 1.6).rotateX(-Math.PI / 2), '#e6d2a6')
    jalan.castShadow = false
    jalan.position.copy(letak(t.sudut, 10.2)).setY(0.02)
    jalan.rotation.y = rad(t.sudut)
    jalanJalan.add(jalan)
    adegan.add(g)
    const diLampu = letak(t.sudut, JARAK_BANGUNAN).add(letak(hadap, 0.9))
    if (ringan) { titikPendar.set(t.id, diLampu); continue }
    const cahaya = new THREE.PointLight('#ffb347', 0, 7, 1.6)
    cahaya.position.copy(diLampu).setY(1.7)
    lampuMalam.push(cahaya)
    adegan.add(cahaya)
  }
  adegan.add(ringkas(jalanJalan))
  const pendar = ringan ? buatPendar([...titikPendar.values()]) : null
  // Satu lampu sungguhan yang pindah ke bangunan yang sedang dibuka.
  const lampuFokus = ringan ? new THREE.PointLight('#ffb347', 0, 7, 1.6) : null
  if (ringan) adegan.add(pendar, lampuFokus)

  const hiasan = new THREE.Group()
  const taruh = (o, sudut, r, putar = sudut) => {
    o.position.copy(letak(sudut, r))
    o.rotation.y = rad(putar)
    hiasan.add(o)
  }
  // Tanaman mengisi celah antarpetak, dan petak yang belum dipakai menjadi kebun kecil.
  const tanam = (sudut, r, k, i) => taruh(i % 3 === 1 ? palem(k) : pohon(k, i % 2 ? '#4f9650' : '#649f45'), sudut, r, sudut * 7)
  for (let i = 0; i < PETAK; i++) {
    const celah = (i + 0.5) * LEBAR
    tanam(celah, 14.4, 1 + (i % 3) * 0.12, i)
    if (i % 2) taruh(tiangLampu(), celah, 9.95)
    else tanam(celah, 10.8, 0.7, i + 2)
    const petak = i * LEBAR
    if (selisih(petak, AIR_TERJUN) < LEBAR / 2 || tempat.some((t) => selisih(t.sudut, petak) < LEBAR / 2)) continue
    tanam(petak - 5, 13.4, 1.25, i)
    tanam(petak + 5, 12, 0.95, i + 3)
    tanam(petak - 4, 10.8, 0.6, 0)
  }
  adegan.add(ringkas(gabung(hiasan)))

  const mobilnya = ringkas(mobil())
  mobilnya.userData.id = 'mobil'
  sasaran.push(mobilnya)
  if (ringan) { // bayangannya tidak ikut berjalan, jadi diganti bercak gelap di bawah mobil
    mobilnya.traverse((o) => { o.castShadow = false })
    const bercak = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.25).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: gradasi(), color: '#1d2a1c', transparent: true, opacity: 0.75, depthWrite: false }))
    bercak.position.y = 0.015
    mobilnya.add(bercak)
  }
  adegan.add(mobilnya)

  // Benda langit mengorbit pulau: [benda, jari-jari, tinggi, sudut, ukuran, kecepatan, ayunan]
  const balonBalon = [balon('#e4483b', '#fff6e6'), balon('#ffbe3d', '#2f6f86'), balon('#5aa8b8', '#fff6e6')]
  for (const b of balonBalon) { b.userData.id = 'balon'; sasaran.push(b) }
  const melayang = [
    [balonBalon[0], 24, 3.5, 3.75, 1.7, 0.012, 0.5],
    [balonBalon[1], 31, 4.5, 2.55, 1.5, 0.012, 0.6],
    [balonBalon[2], 26, 1, 5.3, 1.35, 0.012, 0.5],
    [pulauKecil('gapura'), 26, 1.8, 4.35, 1.4, 0.004, 0.25],
    [pulauKecil('palem'), 27, 2, 1.95, 1.4, 0.004, 0.3],
    [pulauKecil('pohon'), 33, -1, 3.2, 1.5, 0.004, 0.25],
    [pulauKecil('pohon'), 25, 3, 0.95, 1.1, 0.004, 0.3],
    [pulauKecil('palem'), 26, 2.5, 5.9, 1.2, 0.004, 0.3],
    ...[[34, 4, 3.45, 2.2], [36, 1, 2.9, 2.6], [30, 6, 4.2, 1.7], [32, -6, 3.85, 2.3], [28, 5, 1.7, 1.6], [30, -3, 1.3, 2], [27, -8, 0.3, 1.8], [31, -7, 5.1, 2.2], [35, 5.5, 5.6, 1.8], [37, -9, 2.4, 2.6]]
      .map(([r, y, a, s]) => [awan(), r, y, a, s, 0.015, 0]),
  ].map(([o, r, y, a, s, laju, ayun]) => { adegan.add(ringkas(o)); return { o, r: r + 3, y, a, s, laju, ayun } })

  const kawanan = [[22, 6.5, 0.13, 1, 7], [28, 4.5, -0.1, 3.6, 5]].map(([r, y, laju, a, n]) => {
    const tempatnya = Array.from({ length: n }, (_, i) => {
      const sisi = i % 2 ? 1 : -1, baris = Math.ceil(i / 2)
      return new THREE.Vector3(sisi * baris * 0.85, baris * 0.12, -baris * 0.75)
    })
    const g = ringan ? kawananRingan(tempatnya) : new THREE.Group()
    if (!ringan) tempatnya.forEach((p, i) => {
      const b = burung()
      b.position.copy(p)
      b.userData.fase = i * 0.7
      g.add(b)
    })
    adegan.add(g)
    return { g, r, y, laju, a }
  })

  // Layang-layang terikat di tepi pulau
  const layang = [[-75, '#e4483b', '#ffbe3d', 7.5], [105, '#2f6f86', '#ff9d8a', 8.5], [-135, '#ffbe3d', '#2c5d49', 7]].map(([s, w1, w2, y], i) => {
    const o = layangan(w1, w2)
    ringkas(o, [o.userData.ekor])
    const pangkal = letak(s, 15)
    const tali = new THREE.Line(new THREE.BufferGeometry().setFromPoints([pangkal, pangkal]), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }))
    tali.frustumCulled = false
    adegan.add(o, tali)
    return { o, tali, pusat: letak(s, 19).setY(y), fase: i * 2.1 }
  })
  const tampak = (sudut, arahKamera) => 1 - THREE.MathUtils.smoothstep(Math.cos(sudut - arahKamera), 0.1, 0.5)
  function gerakkanLayang(t, arahKamera) {
    for (const { o, tali, pusat, fase } of layang) {
      const besar = tampak(Math.atan2(pusat.x, pusat.z), arahKamera)
      o.visible = tali.visible = besar > 0.01
      o.scale.setScalar(besar)
      o.position.set(pusat.x + Math.sin(t * 0.6 + fase) * 0.8, pusat.y + Math.sin(t * 0.9 + fase) * 0.45, pusat.z + Math.cos(t * 0.5 + fase) * 0.8)
      o.rotation.set(-0.25, arahKamera, Math.sin(t * 0.8 + fase) * 0.22)
      const ekor = o.userData.ekor.geometry.attributes.position
      for (let i = 0; i < ekor.count; i++) {
        const jauh = -ekor.getY(i) - 0.9
        ekor.setX(i, (i % 2 ? 0.08 : -0.08) + Math.sin(t * 3 - jauh * 2 + fase) * 0.16 * jauh)
      }
      ekor.needsUpdate = true
      tali.geometry.attributes.position.setXYZ(1, o.position.x, o.position.y, o.position.z)
      tali.geometry.attributes.position.needsUpdate = true
    }
  }

  // Bintang dan kunang-kunang
  const titik = (n, ukuran, warna, isi) => {
    const p = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) p.set(isi(), i * 3)
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3))
    const o = new THREE.Points(geo, new THREE.PointsMaterial({ color: warna, size: ukuran, transparent: true, opacity: 0, depthWrite: false }))
    adegan.add(o)
    return o
  }
  const acak = THREE.MathUtils.randFloatSpread
  const bintang = titik(500, 0.5, '#ffffff', () => new THREE.Vector3().randomDirection().multiplyScalar(130).toArray())
  const kunang = titik(80, 0.11, '#ffe27a', () => [acak(25), 0.6 + Math.random() * 2.6, acak(25)])

  // Klik pohon: kelopak berguguran (siang) atau lentera terbang (malam)
  const JUMLAH = 36
  const kelopak = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.1).scale(1, 0.35, 1), new THREE.MeshStandardMaterial({ color: '#ffb3a3' }), JUMLAH)
  const lentera = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.1, 0.26, 6), new THREE.MeshBasicMaterial({ color: '#ffb347' }), JUMLAH)
  for (const m of [kelopak, lentera]) { m.visible = false; m.frustumCulled = false; adegan.add(m) }
  const benih = Array.from({ length: JUMLAH }, () => ({ a: Math.random() * 6.28, r: 0.5 + Math.random() * 1.5, v: 0.6 + Math.random() * 0.8, f: Math.random() * 6 }))
  const boneka = new THREE.Object3D()
  let pesta = null
  function gerakkanPesta(t) {
    if (!pesta) return
    const u = t - pesta.mulai
    const { m } = pesta
    benih.forEach((b, i) => {
      const naik = m === lentera
      const y = naik ? 4 + u * b.v * 1.3 : 4.8 + Math.sin(b.f) * 0.5 + u * 1.4 - u * u * 0.75 * b.v
      const r = b.r + u * (naik ? 0.45 : 0.9)
      boneka.position.set(Math.sin(b.a + u * 0.2) * r, naik ? y : Math.max(y, 1.36), Math.cos(b.a + u * 0.2) * r)
      boneka.rotation.set(naik ? 0 : u * b.f, b.f, 0)
      boneka.scale.setScalar(Math.min(1, u * 4) * THREE.MathUtils.clamp((8 - u) / 1.5, 0, 1))
      boneka.updateMatrix()
      m.setMatrixAt(i, boneka.matrix)
    })
    m.instanceMatrix.needsUpdate = true
    if (u > 8) { m.visible = false; pesta = null }
  }

  // Label berupa tombol HTML, jadi bisa dipakai lewat papan ketik.
  const label = tempat.map((t) => {
    const b = document.createElement('button')
    b.type = 'button'
    const teks = Object.assign(document.createElement('span'), { textContent: t.label })
    b.append(teks)
    b.onclick = () => pilih(t)
    b.onpointerenter = () => { sorot = t.id }
    b.onpointerleave = () => { sorot = null }
    wadahLabel.append(b)
    const tinggi = new THREE.Box3().setFromObject(bangunan.get(t.id)).max.y
    return { b, teks, id: t.id, titik: letak(t.sudut, JARAK_BANGUNAN).setY(tinggi + 0.35) }
  })

  const kendali = new OrbitControls(kamera, kanvas)
  Object.assign(kendali, { enablePan: false, enableDamping: true, dampingFactor: 0.07, rotateSpeed: 0.6, minPolarAngle: 0.55, maxPolarAngle: 1.45, autoRotateSpeed: 0.35 })

  // Kamera disimpan sebagai sasaran + koordinat bola, sehingga terbang mengitari pulau, bukan menembusnya.
  const PUSAT = new THREE.Vector3(0, -0.6, 0)
  let terbang = null
  let fokusId = null
  const geser = { x: 0, y: 0 }
  function pandangan(id) {
    const t = tempat.find((x) => x.id === id)
    if (!t) return { titik: PUSAT.clone(), bola: new THREE.Spherical(Math.max(49, 42 / kamera.aspect), kamera.aspect < 0.8 ? 0.95 : 1.14, 0.12) }
    const kecil = t.bangunan === 'kotakpos'
    const jarak = (kecil ? 7 : 9.5) * Math.max(1, 0.78 / kamera.aspect)
    return { titik: letak(t.sudut, JARAK_BANGUNAN).setY(kecil ? 1.1 : 1), bola: new THREE.Spherical(jarak, 1.12, rad(t.hadap ?? t.sudut) + 0.35) }
  }
  function pasang(titik, bola) {
    kendali.target.copy(titik)
    kamera.position.setFromSpherical(bola).add(titik)
    kamera.lookAt(titik)
  }
  function fokus(id, langsung = false) {
    fokusId = id
    if (ringan && titikPendar.has(id)) lampuFokus.position.copy(titikPendar.get(id)).setY(1.7)
    const ke = pandangan(id)
    kendali.minDistance = id ? 5 : 23
    kendali.maxDistance = id ? ke.bola.radius * 1.5 : ke.bola.radius * 1.35
    kendali.autoRotate = false
    if (!gerak()) { terbang = null; pasang(ke.titik, ke.bola); kendali.update(); return }
    const dari = { titik: kendali.target.clone(), bola: new THREE.Spherical().setFromVector3(kamera.position.clone().sub(kendali.target)) }
    if (langsung) {
      dari.titik.copy(PUSAT)
      dari.bola.set(ke.bola.radius * 1.7, 0.8, ke.bola.theta - 1.2)
    }
    ke.bola.theta = dari.bola.theta + Math.atan2(Math.sin(ke.bola.theta - dari.bola.theta), Math.cos(ke.bola.theta - dari.bola.theta))
    terbang = { dari, ke, t: 0, lama: langsung ? 2.2 : 1.5 }
    kendali.enabled = false
  }

  // Penunjuk
  const sinar = new THREE.Raycaster()
  const arah = new THREE.Vector2()
  let sorot = null
  let tekan = null
  let tikus = null
  function kena(x, y) {
    const k = kanvas.getBoundingClientRect()
    arah.set(((x - k.left) / k.width) * 2 - 1, -((y - k.top) / k.height) * 2 + 1)
    sinar.setFromCamera(arah, kamera)
    let o = sinar.intersectObjects([...sasaran, daratan], true)[0]?.object
    while (o && !o.userData.id) o = o.parent
    return o?.userData.id ?? null
  }
  kanvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !e.buttons) tikus = e })
  kanvas.addEventListener('pointerleave', () => { tikus = null; sorot = null })
  kanvas.addEventListener('pointerdown', (e) => { tekan = e.isPrimary ? { x: e.clientX, y: e.clientY } : null; kendali.autoRotate = false })
  kanvas.addEventListener('pointerup', (e) => {
    if (!tekan || Math.hypot(e.clientX - tekan.x, e.clientY - tekan.y) > 7) return
    const id = kena(e.clientX, e.clientY)
    if (id === 'mobil') lompat = waktu
    else if (id === 'balon') lompatBalon = waktu
    else if (id === 'pohon') {
      if (!gerak()) return
      if (pesta) pesta.m.visible = false
      const m = malamTuju ? lentera : kelopak
      pesta = { m, mulai: waktu }
      gerakkanPesta(waktu)
      m.visible = true
    } else if (id) pilih(tempat.find((t) => t.id === id))
  })

  // Siang dan malam
  let malamTuju = 0
  let malamKini = -1
  const warna = { siang: new THREE.Color('#fff0d2'), malam: new THREE.Color('#8fb4ff') }
  function aturCahaya(m) {
    malamKini = m
    matahari.color.lerpColors(warna.siang, warna.malam, m)
    matahari.intensity = 2.8 - 2.1 * m
    langit.intensity = 1.5 - 1.0 * m
    for (const [b, kuat] of [[kaca, 1.1], [lampu, 2]]) b.emissiveIntensity = bahanRingan(b).emissiveIntensity = kuat * m
    for (const l of lampuMalam) l.intensity = 10 * m
    if (pendar) { pendar.visible = m > 0; pendar.material.opacity = 0.6 * m }
    bintang.material.opacity = m
    kunang.material.opacity = m
  }

  let lebar = 0, tinggi = 0
  function ukur() {
    lebar = kanvas.parentElement.clientWidth
    tinggi = kanvas.parentElement.clientHeight
    if (!lebar || !tinggi) return
    const lama = kamera.aspect
    kamera.aspect = lebar / tinggi
    penggambar.setSize(lebar, tinggi, false)
    // Jarak ideal bergantung pada bentuk layar, jadi sesuaikan bila layar diputar.
    if (Math.abs(lama - kamera.aspect) > 0.25 && nyala) fokus(fokusId)
  }

  let waktu = 0, lalu = 0, lompat = -9, lompatBalon = -9, sudutMobil = 0.4, nyala = false
  const v = new THREE.Vector3()
  function bingkai(ms) {
    const asli = (ms - lalu) / 1000
    const dt = Math.min(asli, 0.05)
    lalu = ms
    waktu += dt
    const g = gerak()

    if (terbang) {
      terbang.t = Math.min(1, terbang.t + Math.min(asli, 0.25) / terbang.lama)
      const k = halus(terbang.t), { dari, ke } = terbang
      const antara = (a, b) => a + (b - a) * k
      pasang(v.lerpVectors(dari.titik, ke.titik, k), new THREE.Spherical(antara(dari.bola.radius, ke.bola.radius), antara(dari.bola.phi, ke.bola.phi), antara(dari.bola.theta, ke.bola.theta)))
      if (terbang.t === 1) {
        terbang = null
        kendali.enabled = true
        kendali.autoRotate = !fokusId
      }
    } else kendali.update(dt)

    const tuju = geserPandang()
    const k = g ? 1 - Math.exp(-dt * 5) : 1
    geser.x += (tuju.x - geser.x) * k
    geser.y += (tuju.y - geser.y) * k
    kamera.setViewOffset(lebar, tinggi, geser.x, geser.y, lebar, tinggi)
    kamera.updateMatrixWorld()

    if (malamKini !== malamTuju) {
      const m = malamKini + Math.sign(malamTuju - malamKini) * dt * 1.2
      aturCahaya(g && Math.abs(malamTuju - malamKini) > dt * 1.2 ? m : malamTuju)
    }

    if (ringan) lampuFokus.intensity += ((fokusId ? 10 * malamKini : 0) - lampuFokus.intensity) * k

    if (g) {
      sudutMobil += dt * 0.17
      terjun.userData.tekstur.offset.y += dt * 0.7
      for (const m of melayang) m.a += dt * m.laju
      for (const k of kawanan) {
        k.a += dt * k.laju
        k.g.userData.kepak?.(waktu)
        for (const b of k.g.children) {
          const kepak = Math.sin(waktu * 7 + b.userData.fase) * 0.55
          b.userData.sayap[0].rotation.z = -kepak
          b.userData.sayap[1].rotation.z = kepak
        }
      }
      kunang.position.y = Math.sin(waktu * 0.8) * 0.25
      kunang.rotation.y = waktu * 0.04
      gerakkanPesta(waktu)
    }
    // Benda langit mengecil lalu hilang saat berada di antara kamera dan pulau, supaya tidak menutupi bangunan.
    const arahKamera = Math.atan2(kamera.position.x, kamera.position.z)
    const naikBalon = g ? Math.sin(Math.min(1, (waktu - lompatBalon) / 3) * Math.PI) * 2.5 : 0
    for (const { o, r, y, a, s, ayun } of melayang) {
      const besar = s * tampak(a, arahKamera)
      o.visible = besar > 0.01
      o.scale.setScalar(besar)
      o.position.set(Math.sin(a) * r, y + (g ? Math.sin(waktu * 0.6 + a * 3) * ayun : 0) + (o.userData.id === 'balon' ? naikBalon : 0), Math.cos(a) * r)
    }
    for (const k of kawanan) {
      k.g.position.set(Math.sin(k.a) * k.r, k.y + Math.sin(k.a * 5) * 0.8, Math.cos(k.a) * k.r)
      k.g.rotation.y = k.a + (Math.PI / 2) * Math.sign(k.laju)
    }
    gerakkanLayang(g ? waktu : 0, arahKamera)
    const u = waktu - lompat
    mobilnya.position.set(Math.sin(sudutMobil) * JARI_JALAN, 0.03 + (g && u < 0.6 ? Math.sin((u / 0.6) * Math.PI) * 0.9 : 0), Math.cos(sudutMobil) * JARI_JALAN)
    mobilnya.rotation.set(g && u < 0.6 ? -(u / 0.6) * Math.PI * 2 : 0, sudutMobil + Math.PI / 2, 0, 'YXZ')

    if (tikus && !terbang) { sorot = kena(tikus.clientX, tikus.clientY); tikus = null }
    kanvas.classList.toggle('tunjuk', !!sorot)
    for (const [id, o] of bangunan) {
      const s = sorot === id ? 1.06 : 1
      o.scale.setScalar(g ? o.scale.x + (s - o.scale.x) * Math.min(1, dt * 12) : s)
      if (g) o.userData.gerak?.(waktu)
      if (o.userData.apung && g) { o.userData.apung.position.y = 2 + Math.sin(waktu * 2) * 0.1; o.userData.apung.rotation.y = waktu * 0.8 }
    }
    for (const l of label) {
      if (!l.lebar) { l.lebar = l.b.offsetWidth; l.tinggi = l.teks.offsetHeight }
      const batas = l.lebar / 2 + 8
      v.copy(l.titik).project(kamera)
      l.x = THREE.MathUtils.clamp(((v.x + 1) / 2) * lebar, batas, lebar - batas)
      l.y = ((1 - v.y) / 2) * tinggi
      l.z = v.z
      l.b.classList.toggle('sorot', sorot === l.id)
    }
    // Kalau dua label bertumpuk, yang lebih dekat ke kamera tetap di tempat dan yang lain naik sedikit.
    // Yang harus naik terlalu jauh disembunyikan, tetapi tetap muncul saat difokus.
    const tampil = []
    for (const l of [...label].sort((a, b) => a.z - b.z)) {
      const asal = l.y
      const penghalang = () => tampil.find((o) => Math.abs(o.x - l.x) < (o.lebar + l.lebar) / 2 + 4 && Math.abs(o.y - l.y) < (o.tinggi + l.tinggi) / 2 + 3.5)
      let o
      while ((o = penghalang()) && asal - l.y <= 48) l.y = o.y - (o.tinggi + l.tinggi) / 2 - 4
      const kalah = asal - l.y > 48
      if (kalah) l.y = asal
      else tampil.push(l)
      l.b.classList.toggle('kalah', kalah && sorot !== l.id)
      l.b.style.transform = `translate(-50%, -50%) translate(${l.x}px, ${l.y}px)`
    }
    penggambar.render(adegan, kamera)
  }

  new ResizeObserver(ukur).observe(kanvas.parentElement)
  ukur()
  return {
    fokus,
    tulisLabel(baru) {
      for (const l of label) {
        l.teks.textContent = baru.find((t) => t.id === l.id).label
        l.lebar = 0 // ukur ulang
      }
    },
    malam(n, langsung = false) { malamTuju = n ? 1 : 0; if (langsung) aturCahaya(malamTuju) },
    aktif(n) {
      nyala = n
      if (n) { ukur(); lalu = performance.now() }
      penggambar.setAnimationLoop(n ? bingkai : null)
    },
  }
}
