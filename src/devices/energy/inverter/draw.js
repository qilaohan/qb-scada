// 光伏逆变器
export default function draw({ cube, steel, cyl, dark, t, white, control, plane, text, ink }) {
  cube(-36, -13, 14, 72, 26, 55, steel)
  for (let x = -29; x < 32; x += 10) {
    cyl(x, 0, 2, 3, 14, dark)
    cyl(x, 0, 9, 4, 4, t)
  }

  for (let z = 18; z < 66; z += 5) cube(36, -12, z, 4, 24, 2, dark)
  cube(-36, 13, 15, 72, 6, 53, white)
  cube(-36, 19, 26, 72, 1, 15, t)
  control(-7, 20, 43)
  plane(0, 19, 56, 'front', () => text('DC / AC', 0, 0, 10, ink))
}
