// 蓄电池
export default function draw({ cube, t, dark, cyl, steel, plane, box, ink, device, pct }) {
  cube(-38, -24, 4, 76, 48, 42, t)
  cube(-40, -26, 46, 80, 52, 5, dark)
  for (const x of [-25, 22]) cyl(x, 0, 51, 7, 11, steel)
  plane(-30, 24, 35, 'front', () => {
    box(0, 0, 60, 16, 2, ink)
    box(2, 2, 56 * (device.charge != null ? device.charge / 100 : pct), 12, 2, '#76ecc1')
  })
}
