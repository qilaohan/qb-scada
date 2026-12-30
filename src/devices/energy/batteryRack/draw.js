// 储能电池簇
export default function draw({ cube, ink, t, device, v, steel, dark }) {
  cube(-30, -18, 0, 60, 36, 86, ink)
  cube(-31, -19, 86, 62, 38, 4, t)
  const n = Math.round((device.charge ?? v ?? 0) * 0.07)
  for (let i = 0; i < 7; i++) {
    const z = 5 + i * 11
    cube(-26, 18, z, 52, 4, 9, steel)
    cube(-22, 22, z + 2, 32, 1, 4, i < n ? t : '#70859b')
    cube(17, 22, z + 2, 5, 1, 4, i < n ? '#5cf2b8' : dark)
  }
}
