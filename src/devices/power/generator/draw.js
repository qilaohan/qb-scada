// 发电机组
export default function draw({ cube, dark, barrel, steel, t, cyl, plane, rotor, vents, control }) {
  cube(-60, -26, 0, 120, 52, 9, dark)
  barrel(-49, 0, 29, 42, 19, steel)
  cube(-13, -20, 9, 62, 40, 44, t)
  for (let i = 0; i < 5; i++) cube(-10 + i * 11, -16, 53, 8, 32, 8, steel)
  barrel(-10, 0, 70, 48, 6, dark)
  cyl(33, 0, 55, 4, 20, dark)
  plane(49, 0, 30, 'right', () => rotor(18))
  vents(-6, 20, 46, 29, 28)
  control(29, 20, 47)
}
