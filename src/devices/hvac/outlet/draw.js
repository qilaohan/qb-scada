// 送风口
export default function draw({ cube, dark, t, steel, vents, plane, box }) {
  const w = 106,
    d = 54,
    h = 19
  for (const x of [-w / 2, w / 2 - 7])
    for (const y of [-d / 2, d / 2 - 7]) cube(x, y, 0, 7, 7, 10, dark)
  cube(-w / 2, -d / 2, 8, w, d, 5, t)
  cube(-w / 2, -d / 2, 13, w, d, h, steel)
  cube(-w / 2 - 1, -d / 2 - 1, 13 + h, w + 2, d + 2, 3, t)

  vents(-w / 2 + 3, d / 2, h + 11, w - 6, h - 4, 4)
  plane(0, 0, h + 16, 'top', () => {
    for (let j = 0; j < 6; j++)
      box(-46 + j * 3, -22 + j * 3, 92 - j * 6, 44 - j * 6, 1, null, dark, 1.5)
  })
}
