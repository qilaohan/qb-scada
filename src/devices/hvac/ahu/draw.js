// 组合空调
export default function draw({ cube, dark, t, steel, vents, control, plane, rotor }) {
  const w = 106,
    d = 54,
    h = 51
  for (const x of [-w / 2, w / 2 - 7])
    for (const y of [-d / 2, d / 2 - 7]) cube(x, y, 0, 7, 7, 10, dark)
  cube(-w / 2, -d / 2, 8, w, d, 5, t)
  cube(-w / 2, -d / 2, 13, w, d, h, steel)
  cube(-w / 2 - 1, -d / 2 - 1, 13 + h, w + 2, d + 2, 3, t)

  vents(-49, d / 2, 58, 28, 40)
  for (let i = -18; i < 51; i += 23) cube(i, d / 2, 14, 2, 1, 49, dark)
  control(-12, d / 2, 52)
  plane(29, d / 2, 39, 'front', () => rotor(18))
}
