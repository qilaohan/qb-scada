// 消防泵
export default function draw({
  cube,
  dark,
  steel,
  barrel,
  t,
  shade,
  cyl,
  plane,
  rotor,
  oval,
  P,
  white,
  path
}) {
  cube(-53, -21, 0, 106, 42, 6, dark)
  cube(-39, -14, 6, 74, 28, 12, steel)
  barrel(-46, 0, 32, 56, 18, t)
  for (let i = -40; i < 0; i += 6) barrel(i, 0, 32, 2, 19, shade(t, -0.2))
  cube(-35, -10, 49, 21, 20, 8, dark)
  barrel(4, 0, 32, 28, 25, t)
  cyl(21, 0, 50, 8, 16, t)
  cyl(21, 0, 66, 13, 4, steel)
  barrel(31, 0, 32, 20, 10, steel)
  barrel(48, 0, 32, 5, 14, t)
  plane(17, 22, 34, 'front', () => rotor(12))

  cyl(-19, 0, 55, 3, 15, steel)
  oval(...P(-19, 0, 73), 10, 10, white, dark, 2)
  path([P(-19, 0, 73), P(-14, 0, 80)], null, t, 2)
}
