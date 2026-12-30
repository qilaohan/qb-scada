// 风冷机组
export default function draw({ cube, dark, t, steel, cyl, plane, rotor, vents, box }) {
  const w = 106,
    d = 54,
    h = 51
  for (const x of [-w / 2, w / 2 - 7])
    for (const y of [-d / 2, d / 2 - 7]) cube(x, y, 0, 7, 7, 10, dark)
  cube(-w / 2, -d / 2, 8, w, d, 5, t)
  cube(-w / 2, -d / 2, 13, w, d, h, steel)
  cube(-w / 2 - 1, -d / 2 - 1, 13 + h, w + 2, d + 2, 3, t)

  for (const x of [-26, 26]) {
    cyl(x, 0, h + 16, 21, 7, dark)
    plane(x, 0, h + 24, 'top', () => rotor(19))
  }
  vents(-w / 2 + 4, d / 2, h + 5, w - 8, h - 18)
  plane(w / 2, d / 2, h + 7, 'right', () => {
    for (let i = 0; i < 10; i++) box(5, 5 * i, d - 10, 2, 0, dark)
  })
}
