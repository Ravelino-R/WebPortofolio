// Pulau punya 15 petak, tiap 24 derajat. Petak di 96 derajat dipakai air terjun.
export const PETAK = 15
export const LEBAR = 360 / PETAK
export const AIR_TERJUN = 96
export const JARAK_MIN = LEBAR - 2
const URUTAN = [-24, 24, -48, 48, -72, -96, 120, -120, 144, -144, -168, 168, 72, 0] // 72 hampir terakhir: labelnya tertutup label petak 48

export const selisih = (a, b) => Math.abs(((((a - b + 180) % 360) + 360) % 360) - 180)

// Tempat tanpa `sudut` mendapat petak kosong berikutnya, dari yang paling terlihat.
export function tataLetak(tempat) {
  const terpakai = tempat.filter((t) => t.sudut !== undefined).map((t) => t.sudut)
  const kosong = URUTAN.filter((s) => terpakai.every((u) => selisih(s, u) >= JARAK_MIN))
  return tempat.flatMap((t) => {
    if (t.sudut !== undefined) return [t]
    if (kosong.length) return [{ ...t, sudut: kosong.shift() }]
    if (t.jenis === 'pintasan') return [] // lahan kosong mengalah kalau pulau penuh
    throw new Error(`Pulau penuh, tidak ada petak untuk "${t.id}"`)
  })
}
