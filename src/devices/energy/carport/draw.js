// 光伏车棚
export default function draw({ cube, dark, steel, white, control, t, ink, solarPanel }) {
  cube(-56, -33, 0, 112, 66, 3, dark)
  for (const x of [-42, 40]) cube(x, -15, 3, 5, 6, 54, steel)
  cube(-11, -6, 4, 22, 13, 30, white)
  control(-6, 7, 32)
  for (const x of [-46, 13]) {
    cube(x, -4, 5, 32, 35, 10, steel)
    cube(x + 2, -2, 15, 28, 19, 8, t)
    cube(x + 2, 17, 15, 28, 1, 7, ink)
    for (const dx of [5, 26]) cube(x + dx, 31, 10, 4, 1, 3, '#ffbc68')
  }
  solarPanel(56)
}
